"""Copia corretores, anúncios e fotos do Supabase para o banco do Django.

    python manage.py importar_supabase --usuarios usuarios.csv

- Mantém os mesmos IDs, então os links já compartilhados (#imovel-1, #corretor-<id>) continuam valendo.
- Baixa as fotos públicas e guarda em media/.
- --usuarios: CSV (ou JSON) exportado do Supabase com as colunas id, email, encrypted_password
  (veja o README). Com ele cada corretor entra com o mesmo e-mail e a mesma senha de antes.
  Sem ele, a conta é criada sem login e pode ser ligada depois rodando o comando de novo com o arquivo.
- Pode rodar quantas vezes quiser: atualiza o que já existe e não baixa fotos repetidas.
"""
import csv
import io
import json
import re
import urllib.parse
import urllib.request
from pathlib import Path

from django.contrib.auth.models import User
from django.core.files.uploadedfile import SimpleUploadedFile
from django.core.management.base import BaseCommand, CommandError
from django.core.management.color import no_style
from django.db import connection, transaction
from django.utils.dateparse import parse_datetime

from imoveis import validacao as v
from imoveis.models import MAX_FOTOS, UFS, Corretor, Foto, Imovel

# Os mesmos valores que estavam no app.js antigo (a chave é a pública, já exposta no site).
SUPABASE_URL = "https://fibvfckxvhbnotxxnlog.supabase.co"
SUPABASE_KEY = "sb_publishable_EnCCjUctAaha3hmCpQFXeQ_y8c__On_"

TIPOS = {t for t, _ in Imovel.TIPOS}


def ler_creci(texto, uf_coluna=None):
    """'Creci-to 9921' -> ('9921', 'TO'); '11541 PA' -> ('11541', 'PA')."""
    texto = str(texto or "")
    numero = v.so_digitos(texto).lstrip("0")[:20]
    uf = (uf_coluna or "").upper()
    if uf not in UFS:
        achadas = [p.upper() for p in re.findall(r"[A-Za-z]{2,}", texto) if p.upper() in UFS]
        uf = achadas[-1] if achadas else "PA"
    return numero, uf


def ler_usuarios(caminho):
    p = Path(caminho)
    if not p.exists():
        raise CommandError(f"Arquivo não encontrado: {caminho}")
    texto = p.read_text(encoding="utf-8-sig")
    if p.suffix.lower() == ".json":
        linhas = json.loads(texto)
    else:
        linhas = list(csv.DictReader(io.StringIO(texto)))
    usuarios = {}
    for l in linhas:
        uid, email = str(l.get("id") or "").strip(), str(l.get("email") or "").strip().lower()
        if uid and email:
            usuarios[uid] = {"email": email, "hash": str(l.get("encrypted_password") or "").strip()}
    return usuarios


class Command(BaseCommand):
    help = "Importa corretores, anúncios e fotos do Supabase."

    def add_arguments(self, parser):
        parser.add_argument("--usuarios", help="CSV/JSON com id, email, encrypted_password exportado do Supabase")
        parser.add_argument("--url", default=SUPABASE_URL)
        parser.add_argument("--key", default=SUPABASE_KEY)
        parser.add_argument("--sem-fotos", action="store_true", help="Não baixa as fotos")
        parser.add_argument("--simular", action="store_true", help="Só mostra o que faria, sem gravar nada")

    # ---------- Supabase ----------

    def rest(self, tabela):
        linhas, offset = [], 0
        while True:
            q = urllib.parse.urlencode({"select": "*", "order": "created_at", "limit": 1000, "offset": offset})
            linhas_pagina = self.get_json(f"{self.url}/rest/v1/{tabela}?{q}")
            linhas += linhas_pagina
            if len(linhas_pagina) < 1000:
                return linhas
            offset += 1000

    def get(self, url, headers=True):
        h = {"apikey": self.key, "Authorization": f"Bearer {self.key}"} if headers else {}
        req = urllib.request.Request(url, headers={**h, "User-Agent": "corretor-facil-importador"})
        with urllib.request.urlopen(req, timeout=60) as r:
            return r.read()

    def get_json(self, url):
        try:
            return json.loads(self.get(url))
        except Exception as e:
            raise CommandError(f"Não consegui ler {url}: {e}")

    # ---------- importação ----------

    def handle(self, *args, **o):
        self.url, self.key = o["url"].rstrip("/"), o["key"]
        usuarios = ler_usuarios(o["usuarios"]) if o["usuarios"] else {}
        corretores = self.rest("corretores")
        imoveis = self.rest("imoveis")
        self.stdout.write(f"Supabase: {len(corretores)} corretores, {len(imoveis)} anúncios.")
        if usuarios:
            self.stdout.write(f"Arquivo de usuários: {len(usuarios)} contas.")
        else:
            self.stdout.write(self.style.WARNING(
                "Sem --usuarios: os corretores ficam sem login até você rodar de novo com o arquivo."))

        if o["simular"]:
            for c in corretores:
                numero, uf = ler_creci(c.get("creci"), c.get("creci_uf"))
                tem = "com login" if c["id"] in usuarios else "SEM login"
                self.stdout.write(f"  corretor {c.get('nome')!r}: CRECI-{uf} {numero} ({tem})")
            for i in imoveis:
                self.stdout.write(f"  anúncio #{i['id']} {i.get('titulo')!r}: {len(i.get('fotos') or [])} fotos")
            return

        with transaction.atomic():
            mapa = {c["id"]: self.importar_corretor(c, usuarios.get(c["id"])) for c in corretores}
            # Contas que existiam no Supabase mas nunca completaram o perfil de corretor
            for uid, u in usuarios.items():
                if uid not in mapa:
                    self.importar_usuario(u, uid)
            novos = [self.importar_imovel(i, mapa) for i in imoveis]
            self.acertar_sequencia()

        fotos = 0
        if not o["sem_fotos"]:
            for im, dados in zip(novos, imoveis):
                if im is not None:
                    fotos += self.importar_fotos(im, dados.get("fotos") or [])
        ok = sum(1 for i in novos if i is not None)
        self.stdout.write(self.style.SUCCESS(
            f"Pronto: {len(mapa)} corretores, {ok} anúncios e {fotos} fotos novas importados."))

    def importar_usuario(self, u, uid):
        """Cria/atualiza o login. A senha do Supabase (bcrypt) é aproveitada como está."""
        if u:
            user = User.objects.filter(username=u["email"]).first() or User(username=u["email"])
            user.email = u["email"]
            if u["hash"].startswith("$2"):
                user.password = "bcrypt$" + u["hash"]
            elif not user.has_usable_password():
                user.set_unusable_password()
        else:
            nome = f"supabase-{uid}@pendente.invalid"
            user = User.objects.filter(username=nome).first() or User(username=nome, email="")
            user.set_unusable_password()
        user.save()
        return user

    def importar_corretor(self, c, u):
        numero, uf = ler_creci(c.get("creci"), c.get("creci_uf"))
        existente = Corretor.objects.filter(pk=c["id"]).select_related("user").first()
        user = self.importar_usuario(u, c["id"]) if (u or not existente) else existente.user
        if existente and existente.user_id != user.id:
            antigo = existente.user
            existente.user = user
            existente.save(update_fields=["user"])
            if antigo.username.endswith("@pendente.invalid"):
                antigo.delete()
        verificado = bool(c.get("verificado"))
        if verificado and Corretor.objects.filter(verificado=True, creci_uf=uf, creci=numero).exclude(pk=c["id"]).exists():
            self.stdout.write(self.style.WARNING(f"  CRECI-{uf} {numero} repetido: {c.get('nome')} fica sem conferido."))
            verificado = False
        corretor, _ = Corretor.objects.update_or_create(
            pk=c["id"],
            defaults=dict(
                user=user,
                nome=v.limpa_texto(c.get("nome"), 120) or "Corretor",
                creci=numero,
                creci_uf=uf,
                fone=str(c.get("fone") or "")[:30],
                verificado=verificado,
            ),
        )
        if c.get("created_at"):
            Corretor.objects.filter(pk=corretor.pk).update(created_at=parse_datetime(c["created_at"]))
        return corretor

    def importar_imovel(self, i, mapa):
        corretor = mapa.get(i.get("corretor_id"))
        if not corretor or i.get("tipo") not in TIPOS:
            self.stdout.write(self.style.WARNING(f"  anúncio #{i.get('id')} pulado (corretor ou tipo desconhecido)."))
            return None
        fin = i.get("finalidade") if i.get("finalidade") in ("venda", "aluguel") else "venda"
        cond = i.get("condicao") if i.get("condicao") in ("novo", "usado") else None
        im, _ = Imovel.objects.update_or_create(
            pk=i["id"],
            defaults=dict(
                corretor=corretor,
                finalidade=fin,
                condicao=None if fin == "aluguel" or i["tipo"] == "lote" else cond,
                tipo=i["tipo"],
                bairro=str(i.get("bairro") or "")[:80],
                preco=i.get("preco") or 0,
                quartos=i.get("quartos") or 0,
                suites=i.get("suites") or 0,
                banheiros=i.get("banheiros") or 0,
                vagas=i.get("vagas") or 0,
                area=i.get("area") or 0,
                frente=i.get("frente"),
                fundo=i.get("fundo"),
                esquina=bool(i.get("esquina")),
                doc=i.get("doc") or None,
                mob=i.get("mob") if i.get("mob") in ("sim", "semi", "nao") else None,
                extras=[e for e in (i.get("extras") or []) if e in v.EXTRAS],
                titulo=str(i.get("titulo") or "Imóvel")[:160],
                descricao=str(i.get("descricao") or ""),
                video=i.get("video") or None,
            ),
        )
        # O contador de denúncias não é editável pelo modelo; copia direto.
        campos = {"denuncias": int(i.get("denuncias") or 0)}
        if i.get("created_at"):
            campos["created_at"] = parse_datetime(i["created_at"])
        Imovel.objects.filter(pk=im.pk).update(**campos)
        return im

    def importar_fotos(self, im, urls):
        if im.fotos.exists():
            return 0  # já importadas numa rodada anterior
        n = 0
        for ordem, url in enumerate(urls[:MAX_FOTOS]):
            try:
                arq = v.imagem(SimpleUploadedFile("foto.jpg", self.get(url, headers=False)))
            except Exception as e:
                self.stdout.write(self.style.WARNING(f"  foto {ordem + 1} do anúncio #{im.pk} falhou: {e}"))
                continue
            Foto.objects.create(imovel=im, imagem=arq, ordem=ordem)
            n += 1
        return n

    def acertar_sequencia(self):
        """Depois de gravar IDs fixos, o próximo anúncio novo continua a numeração (Postgres)."""
        sql = connection.ops.sequence_reset_sql(no_style(), [Imovel, Foto])
        if sql:
            with connection.cursor() as cur:
                for s in sql:
                    cur.execute(s)

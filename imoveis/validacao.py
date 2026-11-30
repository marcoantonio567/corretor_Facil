"""Regras que antes ficavam só no navegador ou no Postgres do Supabase."""
import re
import unicodedata
from decimal import Decimal, InvalidOperation

from django.conf import settings
from PIL import Image, UnidentifiedImageError

from .models import MAX_FOTOS, UFS, Imovel

EXTRAS = [
    "Aceita financiamento", "Condomínio fechado", "Piscina", "Quintal", "Área gourmet",
    "Portaria 24h", "Energia solar", "Ar-condicionado", "Aceita permuta",
]
DOCS = ["Escritura", "Contrato de compra e venda", "Em regularização"]
_FORMATOS = {"JPEG": ".jpg", "PNG": ".png", "WEBP": ".webp"}


class Invalido(ValueError):
    pass


def so_digitos(v):
    return re.sub(r"\D", "", str(v or ""))


def limpa_texto(v, maximo):
    v = re.sub(r"[<>&\"'`]", "", str(v or ""))
    return re.sub(r"\s+", " ", v).strip()[:maximo]


_NUM_PALAVRAS = {
    "zero": "0", "um": "1", "uma": "1", "dois": "2", "duas": "2", "tres": "3", "quatro": "4", "cinco": "5",
    "seis": "6", "meia": "6", "sete": "7", "oito": "8", "nove": "9",
}


def normaliza_numeros(texto):
    """Desfaz truques para esconder telefone: emojis 9️⃣, dígitos de outras fontes (９, 𝟗),
    números por extenso (nove um nove...), O no lugar de 0 e l no lugar de 1."""
    t = unicodedata.normalize("NFKC", str(texto or ""))
    t = re.sub("[\ufe0f\u20e3]", "", t)  # pedaços invisíveis dos emojis de número
    t = "".join("0" if ch.isdecimal() and not ch.isascii() else ch for ch in t)  # só importa contar os dígitos
    sem_acento = "".join(c for c in unicodedata.normalize("NFKD", t) if not unicodedata.combining(c))
    palavras = []
    for w in re.split(r"(\s+)", sem_acento):
        k = re.sub(r"[^a-z]", "", w.lower())
        if k in _NUM_PALAVRAS and not re.search(r"\d", w):
            w = _NUM_PALAVRAS[k]
        else:
            d = len(re.findall(r"\d", w))
            if d and d * 2 >= len(w):
                w = re.sub(r"[Il|!]", "1", re.sub(r"[oO]", "0", w))
        palavras.append(w)
    return "".join(palavras)


def tem_telefone(texto):
    """Acha números de 8 a 13 dígitos, mesmo separados por espaço, ponto, traço, _ ou *,
    escritos por extenso ou com emoji. A mesma regra fica no app.js."""
    x = normaliza_numeros(texto)
    return any(8 <= len(so_digitos(r)) <= 13 for r in re.findall(r"[\d(+][\d\s().\-_*•·+]{6,}\d", x))


def _dec(v, nome, obrigatorio=False, minimo=Decimal("0")):
    if v in (None, ""):
        if obrigatorio:
            raise Invalido(f"Falta {nome}.")
        return None
    try:
        n = Decimal(str(v))
    except InvalidOperation:
        raise Invalido(f"{nome} inválido.")
    if not n.is_finite() or n < minimo or n > Decimal("999999999999"):
        raise Invalido(f"{nome} inválido.")
    return n.quantize(Decimal("0.01"))


def _int(v, nome):
    try:
        n = int(v or 0)
    except (TypeError, ValueError):
        raise Invalido(f"{nome} inválido.")
    if not 0 <= n <= 99:
        raise Invalido(f"{nome} inválido.")
    return n


def dados_imovel(d):
    """Valida o JSON enviado pelo cadastro passo a passo e devolve os campos do modelo."""
    if not isinstance(d, dict):
        raise Invalido("Dados inválidos.")
    tipos = dict(Imovel.TIPOS)
    fin = d.get("finalidade") or "venda"
    if fin not in ("venda", "aluguel"):
        raise Invalido("Finalidade inválida.")
    tipo = d.get("tipo")
    if tipo not in tipos:
        raise Invalido("Tipo de imóvel inválido.")
    cond = d.get("condicao") or None
    if fin == "aluguel" or tipo == "lote":
        cond = None
    elif cond not in (None, "novo", "usado"):
        raise Invalido("Condição inválida.")
    bairro = limpa_texto(d.get("bairro"), 80)
    if len(bairro) < 2:
        raise Invalido("Escreva o bairro.")
    preco = _dec(d.get("preco"), "valor", obrigatorio=True)
    if preco <= 0:
        raise Invalido("Escreva o valor.")
    frente = _dec(d.get("frente"), "frente")
    fundo = _dec(d.get("fundo"), "fundo")
    if tipo == "lote":
        if not frente or not fundo:
            raise Invalido("Escreva as medidas do terreno.")
        area = (frente * fundo).quantize(Decimal("0.01"))
    else:
        area = _dec(d.get("area"), "área", obrigatorio=True)
        if area <= 0:
            raise Invalido("Escreva o tamanho do imóvel.")
    # Área do terreno: no lote é a própria área; apartamento e kitnet não têm terreno próprio.
    if tipo == "lote":
        area_terreno = area
    elif tipo in ("apto", "kitnet"):
        area_terreno = None
    else:
        area_terreno = _dec(d.get("area_terreno"), "área do terreno") or None
    mob = d.get("mob") or None
    if tipo == "lote":
        mob = None
    elif mob not in (None, "sim", "semi", "nao"):
        raise Invalido("Mobília inválida.")
    doc = d.get("doc") or None
    if doc is not None and doc not in DOCS:
        raise Invalido("Documentação inválida.")
    extras = d.get("extras") or []
    if not isinstance(extras, list) or any(e not in EXTRAS for e in extras):
        raise Invalido("Itens inválidos.")
    titulo = limpa_texto(d.get("titulo"), 160)
    if not titulo:
        raise Invalido("Falta o título.")
    descricao = str(d.get("descricao") or "").strip()[:4000]
    if tem_telefone(descricao) or tem_telefone(titulo) or tem_telefone(bairro):
        raise Invalido("Tire o número de telefone do texto. Não é permitido.")
    return {
        "finalidade": fin,
        "condicao": cond,
        "tipo": tipo,
        "bairro": bairro,
        "preco": preco,
        "quartos": _int(d.get("quartos"), "quartos"),
        "suites": _int(d.get("suites"), "suítes"),
        "banheiros": _int(d.get("banheiros"), "banheiros"),
        "vagas": _int(d.get("vagas"), "vagas"),
        "area": area,
        "area_terreno": area_terreno,
        "frente": frente,
        "fundo": fundo,
        "esquina": bool(d.get("esquina")),
        "doc": doc,
        "mob": mob,
        "extras": list(dict.fromkeys(extras)),
        "titulo": titulo,
        "descricao": descricao,
    }


def imagem(arquivo):
    """Confere se o arquivo é mesmo uma foto JPG/PNG/WEBP de até 10 MB e acerta o nome."""
    if arquivo.size > settings.MAX_UPLOAD_BYTES:
        raise Invalido("Foto grande demais (máximo 10 MB).")
    try:
        with Image.open(arquivo) as im:
            formato = im.format
            im.verify()
    except (UnidentifiedImageError, OSError, SyntaxError):
        raise Invalido("Esse arquivo não é uma foto.")
    if formato not in _FORMATOS:
        raise Invalido("Use fotos JPG, PNG ou WEBP.")
    arquivo.seek(0)
    arquivo.name = "foto" + _FORMATOS[formato]
    return arquivo


def fotos(lista):
    if len(lista) > MAX_FOTOS:
        raise Invalido(f"O limite é de {MAX_FOTOS} fotos por imóvel.")
    return [imagem(f) for f in lista]


def ordem_fotos(ordem, ids_existentes, novas):
    """Na edição, diz a ordem final das fotos: o id de uma foto que já existe ou "n0", "n1"...
    para as fotos novas enviadas. Fotos antigas fora da lista são apagadas."""
    if ordem is None:
        ordem = list(ids_existentes) + [f"n{i}" for i in range(novas)]
    if not isinstance(ordem, list):
        raise Invalido("Fotos inválidas.")
    final, vistos = [], set()
    for item in ordem:
        if isinstance(item, int) and not isinstance(item, bool) and item in ids_existentes:
            chave = ("id", item)
        elif isinstance(item, str) and re.fullmatch(r"n\d{1,2}", item) and int(item[1:]) < novas:
            chave = ("novo", int(item[1:]))
        else:
            raise Invalido("Fotos inválidas.")
        if chave in vistos:
            raise Invalido("Fotos inválidas.")
        vistos.add(chave)
        final.append(chave)
    for i in range(novas):  # foto nova que ficou fora da lista vai para o fim
        if ("novo", i) not in vistos:
            final.append(("novo", i))
    if len(final) > MAX_FOTOS:
        raise Invalido(f"O limite é de {MAX_FOTOS} fotos por imóvel.")
    return final


def perfil(post):
    nome = limpa_texto(post.get("nome"), 120)
    creci = so_digitos(post.get("creci")).lstrip("0")[:20]
    uf = (post.get("uf") or "PA").upper()
    if len(nome) < 3:
        raise Invalido("Escreva seu nome.")
    if len(creci) < 3:
        raise Invalido("Escreva o número do seu CRECI, só os números.")
    if uf not in UFS:
        raise Invalido("Estado inválido.")
    return {"nome": nome, "creci": creci, "creci_uf": uf}

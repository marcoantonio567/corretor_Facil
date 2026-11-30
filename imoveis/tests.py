import io
import json
import shutil
import tempfile
from datetime import timedelta

from django.contrib.auth.models import User
from django.core import mail
from django.core.files.uploadedfile import SimpleUploadedFile
from django.test import TestCase, override_settings
from django.utils import timezone
from PIL import Image

from .models import Corretor, Denuncia, Imovel
from .validacao import tem_telefone

TMP = tempfile.mkdtemp()


def jpg(nome="f.jpg"):
    b = io.BytesIO()
    Image.new("RGB", (20, 20), "red").save(b, "JPEG")
    return SimpleUploadedFile(nome, b.getvalue(), content_type="image/jpeg")


DADOS = {
    "finalidade": "venda", "condicao": "usado", "tipo": "casa", "bairro": "Centro", "preco": 250000,
    "quartos": 3, "banheiros": 2, "vagas": 1, "area": 120, "mob": "nao", "extras": ["Piscina"],
    "titulo": "Casa com 3 quartos em Centro", "descricao": "Casa arejada.",
}


@override_settings(MEDIA_ROOT=TMP + "/media", PRIVATE_MEDIA_ROOT=TMP + "/privado")
class ApiTests(TestCase):
    @classmethod
    def tearDownClass(cls):
        super().tearDownClass()
        shutil.rmtree(TMP, ignore_errors=True)

    def criar(self, email="ana@x.com", creci="12345", client=None):
        c = client or self.client
        return c.post("/api/auth/criar/", {
            "email": email, "senha": "segredo1", "nome": "Ana Souza", "creci": creci, "uf": "PA", "doc": jpg(),
        })

    def publicar(self, dados=None, fotos=1):
        return self.client.post("/api/imoveis/", {
            "dados": json.dumps(dados or DADOS), "fotos": [jpg() for _ in range(fotos)],
        })

    def test_index_tem_csrf(self):
        r = self.client.get("/")
        self.assertEqual(r.status_code, 200)
        self.assertIn("csrftoken", r.cookies)

    def test_criar_conta_e_publicar(self):
        r = self.criar()
        self.assertEqual(r.status_code, 201)
        self.assertTrue(r.json()["corretor"]["verificado"])
        r = self.publicar(fotos=2)
        self.assertEqual(r.status_code, 201, r.content)
        im = r.json()["imovel"]
        self.assertEqual(len(im["fotos"]), 2)
        self.assertEqual(im["denuncias"], 0)
        lista = self.client.get("/api/imoveis/").json()["imoveis"]
        self.assertEqual([i["id"] for i in lista], [im["id"]])

    def test_sem_login_nao_publica(self):
        self.assertEqual(self.publicar().status_code, 401)

    def test_creci_duplicado_nao_cria_conta(self):
        self.criar()
        self.client.post("/api/auth/sair/")
        r = self.criar(email="outro@x.com")
        self.assertEqual(r.status_code, 409)
        self.assertEqual(r.json()["erro"], "creci_duplicado")
        self.assertFalse(User.objects.filter(username="outro@x.com").exists())

    def test_email_repetido(self):
        self.criar()
        self.client.post("/api/auth/sair/")
        r = self.criar(creci="999")
        self.assertEqual(r.json()["erro"], "email_existe")

    def test_entrar_e_sair(self):
        self.criar()
        self.client.post("/api/auth/sair/")
        self.assertIsNone(self.client.get("/api/auth/me/").json()["user"])
        r = self.client.post("/api/auth/entrar/", {"email": "ANA@x.com", "senha": "segredo1"}, content_type="application/json")
        self.assertEqual(r.status_code, 200)
        self.assertEqual(r.json()["corretor"]["nome"], "Ana Souza")
        r = self.client.post("/api/auth/entrar/", {"email": "ana@x.com", "senha": "errada"}, content_type="application/json")
        self.assertEqual(r.status_code, 400)

    def test_telefone_na_descricao_recusado(self):
        self.criar()
        r = self.publicar({**DADOS, "descricao": "Ligue (91) 9 8888-7777"})
        self.assertEqual(r.status_code, 400)

    def test_limite_de_fotos(self):
        self.criar()
        self.assertEqual(self.publicar(fotos=9).status_code, 400)
        self.assertEqual(self.publicar(fotos=8).status_code, 201)

    def test_arquivo_que_nao_e_foto(self):
        self.criar()
        r = self.client.post("/api/imoveis/", {
            "dados": json.dumps(DADOS), "fotos": [SimpleUploadedFile("x.jpg", b"nada", content_type="image/jpeg")],
        })
        self.assertEqual(r.status_code, 400)

    def test_so_dono_exclui(self):
        self.criar()
        pk = self.publicar().json()["imovel"]["id"]
        self.client.post("/api/auth/sair/")
        self.criar(email="b@x.com", creci="222")
        self.assertEqual(self.client.delete(f"/api/imoveis/{pk}/").status_code, 403)
        self.client.post("/api/auth/sair/")
        self.client.post("/api/auth/entrar/", {"email": "ana@x.com", "senha": "segredo1"}, content_type="application/json")
        self.assertEqual(self.client.delete(f"/api/imoveis/{pk}/").status_code, 200)
        self.assertFalse(Imovel.objects.exists())

    def test_tres_denuncias_tiram_do_ar(self):
        self.criar()
        pk = self.publicar().json()["imovel"]["id"]
        dono = self.client
        for n in range(3):
            c = self.client_class()
            self.criar(email=f"d{n}@x.com", creci=f"90{n}", client=c)
            r = c.post(f"/api/imoveis/{pk}/denunciar/", {"motivo": "Outro motivo"}, content_type="application/json")
            self.assertEqual(r.status_code, 200)
            r = c.post(f"/api/imoveis/{pk}/denunciar/", {"motivo": "Outro motivo"}, content_type="application/json")
            self.assertEqual(r.status_code, 409)
        self.assertEqual(Imovel.objects.get(pk=pk).denuncias, 3)
        self.assertEqual(Denuncia.objects.count(), 3)
        # Some para o público, mas o dono continua vendo
        self.assertEqual(self.client_class().get("/api/imoveis/").json()["imoveis"], [])
        self.assertEqual(len(dono.get("/api/imoveis/").json()["imoveis"]), 1)

    def test_anuncio_vence_em_30_dias_e_dono_renova(self):
        self.criar()
        pk = self.publicar().json()["imovel"]["id"]
        Imovel.objects.filter(pk=pk).update(renovado_em=timezone.now() - timedelta(days=31))
        self.assertEqual(self.client_class().get("/api/imoveis/").json()["imoveis"], [])
        meus = self.client.get("/api/imoveis/").json()["imoveis"]
        self.assertTrue(meus[0]["expirado"])
        # outro corretor não renova
        outro = self.client_class()
        self.criar(email="o@x.com", creci="777", client=outro)
        self.assertEqual(outro.post(f"/api/imoveis/{pk}/renovar/").status_code, 403)
        r = self.client.post(f"/api/imoveis/{pk}/renovar/")
        self.assertFalse(r.json()["imoveis"][0]["expirado"])
        self.assertEqual(len(self.client_class().get("/api/imoveis/").json()["imoveis"]), 1)

    def test_renovar_todos(self):
        self.criar()
        self.publicar()
        self.publicar()
        Imovel.objects.update(renovado_em=timezone.now() - timedelta(days=40))
        self.assertEqual(len(self.client.post("/api/imoveis/renovar/").json()["imoveis"]), 2)
        self.assertEqual(len(self.client_class().get("/api/imoveis/").json()["imoveis"]), 2)

    def test_contador_de_denuncias_nao_vem_do_site(self):
        self.criar()
        r = self.publicar({**DADOS, "denuncias": 99})
        self.assertEqual(r.json()["imovel"]["denuncias"], 0)

    def test_carteirinha_nao_e_publica(self):
        self.criar()
        c = Corretor.objects.get()
        self.assertTrue(c.doc.name)
        self.assertEqual(self.client.get(f"/api/admin/doc/{c.pk}/").status_code, 404)
        self.assertEqual(self.client.get("/media/" + c.doc.name).status_code, 404)

    def test_esqueci_senha_envia_email(self):
        self.criar()
        self.client.post("/api/auth/esqueci/", {"email": "ana@x.com"}, content_type="application/json")
        self.assertEqual(len(mail.outbox), 1)
        self.assertIn("/conta/senha/", mail.outbox[0].body)
        # E-mail sem conta responde igual, sem enviar nada
        r = self.client.post("/api/auth/esqueci/", {"email": "ninguem@x.com"}, content_type="application/json")
        self.assertEqual(r.status_code, 200)
        self.assertEqual(len(mail.outbox), 1)

    def test_csrf_obrigatorio(self):
        from django.test import Client
        c = Client(enforce_csrf_checks=True)
        r = c.post("/api/auth/entrar/", {"email": "a", "senha": "b"}, content_type="application/json")
        self.assertEqual(r.status_code, 403)

    def test_area_do_terreno(self):
        self.criar()
        r = self.publicar({**DADOS, "area_terreno": "300"})
        self.assertEqual(r.json()["imovel"]["area_terreno"], 300.0)
        r = self.publicar({**DADOS, "tipo": "apto", "area_terreno": "300"})
        self.assertIsNone(r.json()["imovel"]["area_terreno"])
        lote = {**DADOS, "tipo": "lote", "frente": 12, "fundo": 30}
        self.assertEqual(self.publicar(lote).json()["imovel"]["area_terreno"], 360.0)
        self.assertEqual(self.publicar({**DADOS, "area_terreno": "abc"}).status_code, 400)

    def test_dono_edita_anuncio_e_fotos(self):
        self.criar()
        im = self.publicar(fotos=3).json()["imovel"]
        a, b, c = im["foto_ids"]
        r = self.client.post(f"/api/imoveis/{im['id']}/", {
            "dados": json.dumps({**DADOS, "preco": 199000, "area_terreno": 250, "fotos_ordem": ["n0", c, a]}),
            "fotos": [jpg()],
        })
        self.assertEqual(r.status_code, 200, r.content)
        novo = r.json()["imovel"]
        self.assertEqual(novo["preco"], 199000.0)
        self.assertEqual(novo["area_terreno"], 250.0)
        self.assertEqual(len(novo["foto_ids"]), 3)
        self.assertEqual(novo["foto_ids"][1:], [c, a])
        self.assertNotIn(b, novo["foto_ids"])
        # foto de outro anúncio não pode ser roubada
        outro = self.publicar().json()["imovel"]
        r = self.client.post(f"/api/imoveis/{im['id']}/", {
            "dados": json.dumps({**DADOS, "fotos_ordem": [outro["foto_ids"][0]]}),
        })
        self.assertEqual(r.status_code, 400)
        # sem fotos_ordem, mantém as fotos
        r = self.client.post(f"/api/imoveis/{im['id']}/", {"dados": json.dumps(DADOS)})
        self.assertEqual(len(r.json()["imovel"]["foto_ids"]), 3)

    def test_so_dono_edita(self):
        self.criar()
        pk = self.publicar().json()["imovel"]["id"]
        self.client.post("/api/auth/sair/")
        self.assertEqual(self.client.post(f"/api/imoveis/{pk}/", {"dados": json.dumps(DADOS)}).status_code, 401)
        self.criar(email="b@x.com", creci="222")
        r = self.client.post(f"/api/imoveis/{pk}/", {"dados": json.dumps({**DADOS, "preco": 1})})
        self.assertEqual(r.status_code, 403)
        self.assertEqual(Imovel.objects.get(pk=pk).preco, 250000)

    def test_edicao_respeita_limite_e_telefone(self):
        self.criar()
        pk = self.publicar(fotos=8).json()["imovel"]["id"]
        r = self.client.post(f"/api/imoveis/{pk}/", {"dados": json.dumps(DADOS), "fotos": [jpg()]})
        self.assertEqual(r.status_code, 400)
        r = self.client.post(f"/api/imoveis/{pk}/", {"dados": json.dumps({**DADOS, "descricao": "zap 91 98888-7777"})})
        self.assertEqual(r.status_code, 400)


class ImportacaoTests(TestCase):
    def test_creci_em_texto_livre(self):
        from .management.commands.importar_supabase import ler_creci
        self.assertEqual(ler_creci("Creci-to 9921"), ("9921", "TO"))
        self.assertEqual(ler_creci("11541 PA"), ("11541", "PA"))
        self.assertEqual(ler_creci("CRECI 0123"), ("123", "PA"))
        self.assertEqual(ler_creci("555", "sp"), ("555", "SP"))

    def test_senha_bcrypt_do_supabase_funciona(self):
        import bcrypt
        from django.contrib.auth import authenticate
        u = User.objects.create(username="a@x.com", email="a@x.com")
        u.password = "bcrypt$" + bcrypt.hashpw(b"senha123", bcrypt.gensalt(4)).decode()
        u.save()
        self.assertIsNotNone(authenticate(username="a@x.com", password="senha123"))
        u.refresh_from_db()
        self.assertTrue(u.password.startswith("pbkdf2_sha256$"))  # atualizada no primeiro login


class TelefoneTests(TestCase):
    def test_regra_igual_ao_site(self):
        self.assertTrue(tem_telefone("ligue 91 98888-7777"))
        self.assertTrue(tem_telefone("zap 9I 9888O-7777"))
        self.assertFalse(tem_telefone("Casa de 120 m², R$ 250.000"))
        self.assertFalse(tem_telefone(""))

    def test_truques_para_esconder_telefone(self):
        for t in ["nove um nove oito sete seis cinco quatro tres dois", "9️⃣1️⃣9️⃣8️⃣"
                  "7️⃣6️⃣5️⃣4️⃣", "９１９８７６５４",
                  "91_98765*4321", "+55 91 98765 4321"]:
            self.assertTrue(tem_telefone(t), t)
        for t in ["um quarto, dois banheiros e tres vagas", "Disponível desde 12/03/2025", "R$ 250.000,00"]:
            self.assertFalse(tem_telefone(t), t)

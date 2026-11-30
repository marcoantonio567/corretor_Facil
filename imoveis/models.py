import os
import uuid

from django.conf import settings
from django.core.files.storage import FileSystemStorage
from django.db import models
from django.db.models import Q
from django.db.models.signals import post_delete
from django.utils import timezone
from django.dispatch import receiver

MAX_FOTOS = 8
DIAS_VALIDADE = 30  # o corretor renova o anúncio a cada 30 dias; senão ele sai do ar
DENUNCIAS_PARA_SAIR = 3

UFS = "AC AL AP AM BA CE DF ES GO MA MT MS MG PA PB PR PE PI RJ RN RS RO RR SC SP SE TO".split()


def armazenamento_privado():
    """Fora de /media/: a carteirinha do CRECI nunca fica pública.
    Com Supabase configurado vai para o bucket privado; senão, para uma pasta local."""
    if "privado" in settings.STORAGES:
        from django.core.files.storage import storages
        return storages["privado"]
    return FileSystemStorage(location=settings.PRIVATE_MEDIA_ROOT, base_url=None)


def _ext(filename):
    ext = os.path.splitext(filename)[1].lower()
    return ext if ext in (".jpg", ".png", ".webp") else ".jpg"


def caminho_doc(instance, filename):
    return f"documentos/{instance.id}/{uuid.uuid4().hex}{_ext(filename)}"


def caminho_foto(instance, filename):
    return f"fotos/{instance.imovel.corretor_id}/{uuid.uuid4().hex}{_ext(filename)}"


class Corretor(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    user = models.OneToOneField(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="corretor")
    nome = models.CharField(max_length=120)
    creci = models.CharField("CRECI (só números)", max_length=20)
    creci_uf = models.CharField("Estado do CRECI", max_length=2, choices=[(u, u) for u in UFS], default="PA")
    fone = models.CharField(max_length=30, blank=True, default="")
    verificado = models.BooleanField("CRECI conferido", default=False)
    doc = models.ImageField("Foto da carteirinha", storage=armazenamento_privado, upload_to=caminho_doc, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        verbose_name_plural = "corretores"
        ordering = ["nome"]
        constraints = [
            models.UniqueConstraint(
                fields=["creci_uf", "creci"], condition=Q(verificado=True), name="corretores_creci_unico"
            ),
        ]

    def __str__(self):
        return f"{self.nome} (CRECI-{self.creci_uf} {self.creci})"

    def as_json(self):
        return {
            "id": str(self.id),
            "nome": self.nome,
            "creci": self.creci,
            "creci_uf": self.creci_uf,
            "verificado": self.verificado,
        }


class Imovel(models.Model):
    FINALIDADES = [("venda", "Venda"), ("aluguel", "Aluguel")]
    CONDICOES = [("novo", "Novo"), ("usado", "Usado")]
    TIPOS = [
        ("casa", "Casa"),
        ("apto", "Apartamento"),
        ("kitnet", "Kitnet"),
        ("lote", "Lote"),
        ("galpao", "Galpão"),
        ("comercial", "Ponto comercial"),
    ]
    MOBILIAS = [("sim", "Mobiliado"), ("semi", "Semimobiliado"), ("nao", "Sem mobília")]

    corretor = models.ForeignKey(Corretor, on_delete=models.CASCADE, related_name="imoveis")
    finalidade = models.CharField(max_length=10, choices=FINALIDADES, default="venda")
    condicao = models.CharField(max_length=10, choices=CONDICOES, blank=True, null=True)
    tipo = models.CharField(max_length=12, choices=TIPOS)
    bairro = models.CharField(max_length=80)
    preco = models.DecimalField(max_digits=14, decimal_places=2)
    quartos = models.PositiveSmallIntegerField(default=0)
    suites = models.PositiveSmallIntegerField(default=0)
    banheiros = models.PositiveSmallIntegerField(default=0)
    vagas = models.PositiveSmallIntegerField(default=0)
    area = models.DecimalField(max_digits=12, decimal_places=2, default=0)
    area_terreno = models.DecimalField("Área do terreno", max_digits=12, decimal_places=2, null=True, blank=True)
    frente = models.DecimalField(max_digits=10, decimal_places=2, null=True, blank=True)
    fundo = models.DecimalField(max_digits=10, decimal_places=2, null=True, blank=True)
    esquina = models.BooleanField(default=False)
    doc = models.CharField("Documentação", max_length=60, blank=True, null=True)
    mob = models.CharField("Mobília", max_length=5, choices=MOBILIAS, blank=True, null=True)
    extras = models.JSONField(default=list, blank=True)
    titulo = models.CharField(max_length=160)
    descricao = models.TextField(blank=True, default="")
    video = models.URLField(blank=True, null=True)
    # Só o servidor mexe nesse contador (ao registrar uma denúncia).
    denuncias = models.PositiveIntegerField(default=0, editable=False)
    created_at = models.DateTimeField(auto_now_add=True, db_index=True)
    renovado_em = models.DateTimeField("Renovado em", default=timezone.now, db_index=True)

    class Meta:
        verbose_name = "imóvel"
        verbose_name_plural = "imóveis"
        ordering = ["-created_at"]
        constraints = [
            models.CheckConstraint(condition=Q(finalidade__in=["venda", "aluguel"]), name="imoveis_finalidade_check"),
            models.CheckConstraint(
                condition=Q(condicao__isnull=True) | Q(condicao__in=["novo", "usado"]), name="imoveis_condicao_check"
            ),
            models.CheckConstraint(
                condition=Q(tipo__in=["casa", "apto", "kitnet", "lote", "galpao", "comercial"]),
                name="imoveis_tipo_check",
            ),
        ]

    def __str__(self):
        return self.titulo

    @property
    def vence_em(self):
        return self.renovado_em + timezone.timedelta(days=DIAS_VALIDADE)

    @property
    def expirado(self):
        return timezone.now() >= self.vence_em

    @staticmethod
    def limite_ativos():
        """Anúncios renovados depois deste momento ainda estão no ar."""
        return timezone.now() - timezone.timedelta(days=DIAS_VALIDADE)

    def as_json(self):
        num = lambda v: float(v) if v is not None else None  # noqa: E731
        fotos = list(self.fotos.all())
        return {
            "id": self.id,
            "corretor_id": str(self.corretor_id),
            "finalidade": self.finalidade,
            "condicao": self.condicao,
            "tipo": self.tipo,
            "bairro": self.bairro,
            "preco": num(self.preco),
            "quartos": self.quartos,
            "suites": self.suites,
            "banheiros": self.banheiros,
            "vagas": self.vagas,
            "area": num(self.area),
            "area_terreno": num(self.area_terreno),
            "frente": num(self.frente),
            "fundo": num(self.fundo),
            "esquina": self.esquina,
            "doc": self.doc,
            "mob": self.mob,
            "extras": self.extras or [],
            "titulo": self.titulo,
            "descricao": self.descricao,
            "fotos": [f.imagem.url for f in fotos],
            "foto_ids": [f.id for f in fotos],
            "video": self.video,
            "denuncias": self.denuncias,
            "created_at": self.created_at.isoformat(),
            "vence_em": self.vence_em.isoformat(),
            "expirado": self.expirado,
        }


class Foto(models.Model):
    imovel = models.ForeignKey(Imovel, on_delete=models.CASCADE, related_name="fotos")
    imagem = models.ImageField(upload_to=caminho_foto)
    ordem = models.PositiveSmallIntegerField(default=0)

    class Meta:
        ordering = ["ordem", "id"]

    def __str__(self):
        return f"Foto {self.ordem + 1} de {self.imovel}"


class Denuncia(models.Model):
    MOTIVOS = [
        "Tem telefone ou contato na foto",
        "Foto ou informação falsa",
        "Imóvel já vendido ou alugado",
        "Outro motivo",
    ]
    imovel = models.ForeignKey(Imovel, on_delete=models.CASCADE, related_name="lista_denuncias")
    corretor = models.ForeignKey(Corretor, on_delete=models.CASCADE, related_name="denuncias_feitas")
    motivo = models.CharField(max_length=120, blank=True, default="")
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        verbose_name = "denúncia"
        constraints = [
            models.UniqueConstraint(fields=["imovel", "corretor"], name="denuncia_uma_por_corretor"),
        ]

    def __str__(self):
        return f"{self.motivo or 'Denúncia'} — {self.imovel}"


# Apaga o arquivo do disco quando a foto ou o corretor sai do banco.
@receiver(post_delete, sender=Foto)
def _apaga_foto(sender, instance, **kwargs):
    if instance.imagem:
        instance.imagem.delete(save=False)


@receiver(post_delete, sender=Corretor)
def _apaga_doc(sender, instance, **kwargs):
    if instance.doc:
        instance.doc.delete(save=False)

import json
from functools import wraps

from django.contrib.auth import authenticate, get_user_model, login, logout
from django.contrib.auth.forms import PasswordResetForm
from django.db import IntegrityError, transaction
from django.db.models import F, Q
from django.http import FileResponse, Http404, JsonResponse
from django.shortcuts import get_object_or_404, render
from django.utils import timezone
from django.views.decorators.csrf import ensure_csrf_cookie
from django.views.decorators.http import require_GET, require_http_methods, require_POST

from . import validacao as v
from .models import DENUNCIAS_PARA_SAIR, Corretor, Denuncia, Foto, Imovel

User = get_user_model()


@ensure_csrf_cookie
def index(request):
    return render(request, "index.html")


# ---------- utilidades ----------

def erro(status, codigo, msg=""):
    return JsonResponse({"erro": codigo, "msg": msg}, status=status)


def corpo(request):
    try:
        return json.loads(request.body or b"{}")
    except ValueError:
        return {}


def corretor_de(user):
    if not user.is_authenticated:
        return None
    return Corretor.objects.filter(user=user).first()


def precisa_login(fn):
    @wraps(fn)
    def w(request, *a, **kw):
        if not request.user.is_authenticated:
            return erro(401, "nao_logado", "Entre na sua conta.")
        return fn(request, *a, **kw)
    return w


def precisa_verificado(fn):
    @wraps(fn)
    @precisa_login
    def w(request, *a, **kw):
        c = corretor_de(request.user)
        if not c or not c.verificado:
            return erro(403, "nao_verificado", "Confirme seu CRECI antes.")
        request.corretor = c
        return fn(request, *a, **kw)
    return w


def sessao(request):
    c = corretor_de(request.user)
    return {
        "user": {"email": request.user.email} if request.user.is_authenticated else None,
        "corretor": c.as_json() if c else None,
    }


# ---------- imóveis ----------

@require_http_methods(["GET", "POST"])
def imoveis(request):
    if request.method == "POST":
        return publicar(request)
    c = corretor_de(request.user)
    visivel = Q(denuncias__lt=DENUNCIAS_PARA_SAIR, renovado_em__gt=Imovel.limite_ativos())
    if c:
        visivel |= Q(corretor=c)
    qs = Imovel.objects.filter(visivel).prefetch_related("fotos")[:1000]
    return JsonResponse({"imoveis": [i.as_json() for i in qs]})


@precisa_verificado
def publicar(request):
    try:
        dados = v.dados_imovel(json.loads(request.POST.get("dados") or "{}"))
        fotos = v.fotos(request.FILES.getlist("fotos"))
    except ValueError as e:  # inclui v.Invalido e JSON quebrado
        return erro(400, "invalido", str(e) if isinstance(e, v.Invalido) else "Dados inválidos.")
    with transaction.atomic():
        im = Imovel.objects.create(corretor=request.corretor, **dados)
        for i, f in enumerate(fotos):
            Foto.objects.create(imovel=im, imagem=f, ordem=i)
    return JsonResponse({"imovel": im.as_json()}, status=201)


@require_http_methods(["POST", "DELETE"])
def imovel(request, pk):
    if request.method == "POST":
        return editar(request, pk)
    return excluir(request, pk)


@precisa_verificado
def editar(request, pk):
    """Quem anunciou pode mudar qualquer informação e as fotos do anúncio."""
    im = get_object_or_404(Imovel, pk=pk)
    if im.corretor_id != request.corretor.id:
        return erro(403, "proibido", "Só quem anunciou pode editar.")
    existentes = {f.id: f for f in im.fotos.all()}
    try:
        bruto = json.loads(request.POST.get("dados") or "{}")
        dados = v.dados_imovel(bruto)
        novas = v.fotos(request.FILES.getlist("fotos"))
        ordem = v.ordem_fotos(bruto.get("fotos_ordem"), existentes, len(novas))
    except ValueError as e:  # inclui v.Invalido e JSON quebrado
        return erro(400, "invalido", str(e) if isinstance(e, v.Invalido) else "Dados inválidos.")
    mantidas = {x for tipo, x in ordem if tipo == "id"}
    with transaction.atomic():
        for k, val in dados.items():
            setattr(im, k, val)
        im.save()
        for pos, (tipo, x) in enumerate(ordem):
            if tipo == "id":
                Foto.objects.filter(pk=x).update(ordem=pos)
            else:
                Foto.objects.create(imovel=im, imagem=novas[x], ordem=pos)
        for fid, f in existentes.items():
            if fid not in mantidas:
                f.delete()  # apaga o arquivo também
    return JsonResponse({"imovel": im.as_json()})


@precisa_login
def excluir(request, pk):
    im = get_object_or_404(Imovel, pk=pk)
    c = corretor_de(request.user)
    if not c or im.corretor_id != c.id:
        return erro(403, "proibido", "Só quem anunciou pode excluir.")
    for f in list(im.fotos.all()):
        f.delete()  # apaga o arquivo também
    im.delete()
    return JsonResponse({"ok": True})


@require_POST
@precisa_login
def renovar(request, pk=None):
    """Renova por mais 30 dias um anúncio (ou, sem pk, todos) de quem está logado."""
    c = corretor_de(request.user)
    if not c:
        return erro(403, "proibido", "Só quem anunciou pode renovar.")
    qs = Imovel.objects.filter(corretor=c)
    if pk is not None:
        qs = qs.filter(pk=pk)
        if not qs.exists():
            return erro(403, "proibido", "Só quem anunciou pode renovar.")
    qs.update(renovado_em=timezone.now())
    return JsonResponse({"imoveis": [i.as_json() for i in qs.prefetch_related("fotos")]})


@require_POST
@precisa_verificado
def denunciar(request, pk):
    im = get_object_or_404(Imovel, pk=pk)
    motivo = str(corpo(request).get("motivo") or "")
    if motivo not in Denuncia.MOTIVOS:
        motivo = "Outro motivo"
    try:
        with transaction.atomic():
            Denuncia.objects.create(imovel=im, corretor=request.corretor, motivo=motivo)
            Imovel.objects.filter(pk=im.pk).update(denuncias=F("denuncias") + 1)
    except IntegrityError:
        return erro(409, "ja_denunciou", "Você já denunciou esse anúncio.")
    return JsonResponse({"ok": True})


@require_GET
def corretores(request):
    return JsonResponse({"corretores": [c.as_json() for c in Corretor.objects.all()]})


# ---------- conta ----------

@require_GET
def me(request):
    return JsonResponse(sessao(request))


@require_POST
def entrar(request):
    d = corpo(request)
    email = str(d.get("email") or "").strip().lower()
    user = authenticate(request, username=email, password=str(d.get("senha") or ""))
    if not user:
        return erro(400, "credenciais", "E-mail ou senha errados.")
    login(request, user)
    return JsonResponse(sessao(request))


@require_POST
def sair(request):
    logout(request)
    return JsonResponse({"ok": True})


def _creci_em_uso(p, user=None):
    qs = Corretor.objects.filter(verificado=True, creci_uf=p["creci_uf"], creci=p["creci"])
    if user is not None:
        qs = qs.exclude(user=user)
    return qs.exists()


MSG_CRECI = "Esse CRECI já está cadastrado em outra conta. Se for o seu, entre com a conta onde ele foi cadastrado."


@require_POST
def criar_conta(request):
    """Cria a conta e o perfil de corretor de uma vez só (nada fica pela metade)."""
    email = str(request.POST.get("email") or "").strip().lower()
    senha = str(request.POST.get("senha") or "")
    if "@" not in email or "." not in email.split("@")[-1] or len(email) > 150:
        return erro(400, "email_invalido", "Escreva um e-mail válido.")
    if len(senha) < 6:
        return erro(400, "senha_curta", "A senha precisa ter pelo menos 6 letras ou números.")
    try:
        p = v.perfil(request.POST)
        doc = request.FILES.get("doc")
        if not doc:
            raise v.Invalido("Tire a foto da carteirinha do CRECI.")
        doc = v.imagem(doc)
    except v.Invalido as e:
        return erro(400, "invalido", str(e))
    if User.objects.filter(username=email).exists():
        return erro(409, "email_existe", 'Esse e-mail já tem conta. Toque em "Já tenho conta".')
    if _creci_em_uso(p):
        return erro(409, "creci_duplicado", MSG_CRECI)
    try:
        with transaction.atomic():
            user = User.objects.create_user(username=email, email=email, password=senha)
            Corretor.objects.create(user=user, verificado=True, doc=doc, **p)
    except IntegrityError:
        return erro(409, "creci_duplicado", MSG_CRECI)
    login(request, user, backend="django.contrib.auth.backends.ModelBackend")
    return JsonResponse(sessao(request), status=201)


@require_POST
@precisa_login
def perfil(request):
    """Confirma (ou atualiza) o CRECI de quem já tem conta."""
    try:
        p = v.perfil(request.POST)
        doc = request.FILES.get("doc")
        if not doc:
            raise v.Invalido("Tire a foto da carteirinha do CRECI.")
        doc = v.imagem(doc)
    except v.Invalido as e:
        return erro(400, "invalido", str(e))
    if _creci_em_uso(p, request.user):
        return erro(409, "creci_duplicado", MSG_CRECI)
    try:
        with transaction.atomic():
            c = corretor_de(request.user) or Corretor(user=request.user)
            antigo = c.doc.name if c.doc else None
            for k, val in p.items():
                setattr(c, k, val)
            c.verificado = True
            c.doc = doc
            c.save()
    except IntegrityError:
        return erro(409, "creci_duplicado", MSG_CRECI)
    if antigo:
        c.doc.storage.delete(antigo)
    return JsonResponse(sessao(request))


@require_POST
def esqueci_senha(request):
    form = PasswordResetForm({"email": str(corpo(request).get("email") or "").strip().lower()})
    if form.is_valid():
        form.save(
            request=request,
            use_https=request.is_secure(),
            subject_template_name="registration/senha_assunto.txt",
            email_template_name="registration/senha_email.txt",
        )
    # Sempre responde igual, pra não revelar quais e-mails têm conta.
    return JsonResponse({"ok": True})


# ---------- administração ----------

def doc_corretor(request, pk):
    """Mostra a carteirinha só para a equipe (admin)."""
    if not request.user.is_staff:
        raise Http404
    c = get_object_or_404(Corretor, pk=pk)
    if not c.doc:
        raise Http404
    return FileResponse(c.doc.open("rb"))

"""Cria (ou renova a senha de) uma conta de corretor para testar o site.

    python manage.py criar_conta_teste
    python manage.py criar_conta_teste --email outro@exemplo.com

A senha é gerada na hora e salva em conta_teste.txt (fora do git). Para apagar a conta,
entre no /admin/ e exclua o usuário.
"""
import secrets

from django.conf import settings
from django.contrib.auth.models import User
from django.core.management.base import BaseCommand

from imoveis.models import Corretor

ARQUIVO = settings.BASE_DIR / "conta_teste.txt"


class Command(BaseCommand):
    help = "Cria uma conta de corretor de teste, já com o CRECI conferido."

    def add_arguments(self, parser):
        parser.add_argument("--email", default="teste@corretorfacil.test")

    def handle(self, *args, email, **opts):
        senha = secrets.token_urlsafe(9)
        user, _ = User.objects.get_or_create(username=email, defaults={"email": email})
        user.set_password(senha)
        user.save()
        c, _ = Corretor.objects.get_or_create(
            user=user, defaults=dict(nome="Conta de Teste", creci="99999", creci_uf="PA", verificado=True)
        )
        ARQUIVO.write_text(f"E-mail: {email}\nSenha: {senha}\n", encoding="utf-8")
        self.stdout.write(self.style.SUCCESS(f"Conta pronta ({c.nome}). E-mail e senha salvos em {ARQUIVO.name}."))

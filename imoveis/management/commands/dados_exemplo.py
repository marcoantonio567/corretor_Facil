"""Cria um corretor e alguns anúncios de exemplo para testar no computador.

    python manage.py dados_exemplo

Conta criada (só para desenvolvimento): demo@corretorfacil.test / demo1234
"""
from django.conf import settings
from django.contrib.auth.models import User
from django.core.management.base import BaseCommand, CommandError

from imoveis.models import Corretor, Imovel

EMAIL, SENHA = "demo@corretorfacil.test", "demo1234"

EXEMPLOS = [
    dict(finalidade="venda", condicao="usado", tipo="casa", bairro="Centro", preco=280000, quartos=3, suites=1,
         banheiros=2, vagas=2, area=140, mob="semi", extras=["Aceita financiamento", "Quintal"],
         titulo="Casa com 3 quartos em Centro",
         descricao="Casa com 140 m², 3 quartos (1 suíte), 2 banheiros e 2 vagas de garagem, no bairro Centro, em Castanhal."),
    dict(finalidade="aluguel", tipo="apto", bairro="Ianetama", preco=1400, quartos=2, banheiros=1, vagas=1,
         area=62, mob="sim", extras=["Portaria 24h"], titulo="Apartamento com 2 quartos para alugar em Ianetama",
         descricao="Disponível para aluguel. Apartamento mobiliado, pronto para morar."),
    dict(finalidade="venda", tipo="lote", bairro="Jaderlândia", preco=95000, area=360, frente=12, fundo=30,
         esquina=True, doc="Escritura", titulo="Lote de 360 m² em Jaderlândia",
         descricao="Lote de 12 x 30 metros, de esquina, com escritura."),
]


class Command(BaseCommand):
    help = "Cria dados de exemplo (só em desenvolvimento)."

    def handle(self, *args, **opts):
        if not settings.DEBUG:
            raise CommandError("Só rode isso em desenvolvimento (DJANGO_DEBUG=1).")
        user, novo = User.objects.get_or_create(username=EMAIL, defaults={"email": EMAIL})
        if novo:
            user.set_password(SENHA)
            user.save()
        c, _ = Corretor.objects.get_or_create(
            user=user, defaults=dict(nome="Corretora Demonstração", creci="10001", creci_uf="PA", verificado=True)
        )
        if not c.imoveis.exists():
            for d in EXEMPLOS:
                Imovel.objects.create(corretor=c, **d)
        self.stdout.write(self.style.SUCCESS(f"Pronto: {c.imoveis.count()} anúncios de {c.nome} ({EMAIL})."))

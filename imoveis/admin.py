from django.contrib import admin
from django.urls import reverse
from django.utils.html import format_html

from .models import Corretor, Denuncia, Foto, Imovel


@admin.register(Corretor)
class CorretorAdmin(admin.ModelAdmin):
    list_display = ("nome", "creci_uf", "creci", "verificado", "email", "created_at")
    list_filter = ("verificado", "creci_uf")
    search_fields = ("nome", "creci", "user__email")
    readonly_fields = ("id", "carteirinha", "created_at")
    exclude = ("doc",)
    actions = ["marcar_conferido", "desmarcar_conferido"]

    @admin.display(description="E-mail")
    def email(self, obj):
        return obj.user.email

    @admin.display(description="Carteirinha do CRECI")
    def carteirinha(self, obj):
        if not obj.doc:
            return "—"
        url = reverse("doc_corretor", args=[obj.pk])
        return format_html('<a href="{0}" target="_blank"><img src="{0}" style="max-width:320px;border-radius:8px"></a>', url)

    @admin.action(description="Marcar CRECI como conferido")
    def marcar_conferido(self, request, qs):
        qs.update(verificado=True)

    @admin.action(description="Tirar o conferido do CRECI")
    def desmarcar_conferido(self, request, qs):
        qs.update(verificado=False)


class FotoInline(admin.TabularInline):
    model = Foto
    extra = 0
    max_num = 5


class DenunciaInline(admin.TabularInline):
    model = Denuncia
    extra = 0
    readonly_fields = ("corretor", "motivo", "created_at")
    can_delete = True


@admin.register(Imovel)
class ImovelAdmin(admin.ModelAdmin):
    list_display = ("titulo", "tipo", "finalidade", "bairro", "preco", "corretor", "denuncias", "created_at")
    list_filter = ("finalidade", "tipo", "condicao", "bairro")
    search_fields = ("titulo", "bairro", "corretor__nome")
    readonly_fields = ("denuncias", "created_at")
    inlines = [FotoInline, DenunciaInline]


@admin.register(Denuncia)
class DenunciaAdmin(admin.ModelAdmin):
    list_display = ("imovel", "corretor", "motivo", "created_at")
    list_filter = ("motivo",)

    def delete_queryset(self, request, qs):
        imoveis = {d.imovel for d in qs}
        super().delete_queryset(request, qs)
        for im in imoveis:
            im.denuncias = im.lista_denuncias.count()
            im.save(update_fields=["denuncias"])

    def delete_model(self, request, obj):
        im = obj.imovel
        super().delete_model(request, obj)
        im.denuncias = im.lista_denuncias.count()
        im.save(update_fields=["denuncias"])

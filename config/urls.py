from django.conf import settings
from django.contrib import admin
from django.contrib.auth import views as auth_views
from django.urls import include, path, re_path, reverse_lazy
from django.views.static import serve

from imoveis import views

admin.site.site_header = "Corretor Fácil — administração"
admin.site.site_title = "Corretor Fácil"

urlpatterns = [
    path("", views.index, name="index"),
    path("api/", include("imoveis.urls")),
    path("admin/", admin.site.urls),
    # Link do e-mail de "Esqueci minha senha"
    path(
        "conta/senha/<uidb64>/<token>/",
        auth_views.PasswordResetConfirmView.as_view(
            template_name="registration/senha_nova.html",
            success_url=reverse_lazy("senha_ok"),
        ),
        name="password_reset_confirm",
    ),
    path(
        "conta/senha/pronto/",
        auth_views.PasswordResetCompleteView.as_view(template_name="registration/senha_ok.html"),
        name="senha_ok",
    ),
]

if settings.SERVE_MEDIA:
    urlpatterns += [
        re_path(r"^media/(?P<path>.*)$", serve, {"document_root": settings.MEDIA_ROOT}),
    ]

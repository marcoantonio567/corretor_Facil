from django.urls import path

from . import views

urlpatterns = [
    path("imoveis/", views.imoveis, name="api_imoveis"),
    path("imoveis/<int:pk>/", views.imovel, name="api_imovel"),
    path("imoveis/<int:pk>/denunciar/", views.denunciar, name="api_denunciar"),
    path("imoveis/<int:pk>/renovar/", views.renovar, name="api_renovar"),
    path("imoveis/renovar/", views.renovar, name="api_renovar_todos"),
    path("corretores/", views.corretores, name="api_corretores"),
    path("auth/me/", views.me, name="api_me"),
    path("auth/entrar/", views.entrar, name="api_entrar"),
    path("auth/sair/", views.sair, name="api_sair"),
    path("auth/criar/", views.criar_conta, name="api_criar"),
    path("auth/esqueci/", views.esqueci_senha, name="api_esqueci"),
    path("perfil/", views.perfil, name="api_perfil"),
    path("admin/doc/<uuid:pk>/", views.doc_corretor, name="doc_corretor"),
]

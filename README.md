# Corretor Fácil — Django

O site continua com a mesma cara e o mesmo funcionamento (um app de página única em `static/app.js`),
mas agora o backend é **Django** em vez do Supabase: banco, contas, fotos, denúncias e regras ficam no seu servidor.

## Rodar no computador (Windows)

```powershell
python -m venv .venv
.venv\Scripts\pip install -r requirements.txt
.venv\Scripts\python manage.py migrate
.venv\Scripts\python manage.py dados_exemplo      # opcional: corretor e anúncios de teste
.venv\Scripts\python manage.py createsuperuser    # para entrar em /admin/
.venv\Scripts\python manage.py runserver
```

Abra http://localhost:8000. A administração fica em http://localhost:8000/admin/.

## Organização

| Pasta / arquivo | O que tem |
|---|---|
| `config/` | Configurações do Django (`settings.py`, `urls.py`) |
| `imoveis/models.py` | Corretor, Imovel, Foto, Denuncia (com as mesmas regras do SQL antigo) |
| `imoveis/views.py` | API JSON usada pelo `app.js` |
| `imoveis/validacao.py` | Validação no servidor (tipos, valores, até 5 fotos, telefone no texto) |
| `imoveis/admin.py` | Painel: conferir CRECI, ver a carteirinha, tratar denúncias |
| `templates/index.html` | A página do site |
| `static/app.js`, `static/style.css` | Front-end (só as chamadas ao Supabase foram trocadas) |
| `legado_supabase/` | Cópia dos arquivos originais, intocada |

## API

| Método | Caminho | Para quê |
|---|---|---|
| GET | `/api/imoveis/` | Lista anúncios (some com 3 denúncias; o dono continua vendo) |
| POST | `/api/imoveis/` | Publica (`dados` em JSON + até 5 arquivos `fotos`). Só CRECI conferido |
| DELETE | `/api/imoveis/<id>/` | Exclui (só o dono), apaga as fotos do disco |
| POST | `/api/imoveis/<id>/denunciar/` | Denúncia (uma por corretor) |
| GET | `/api/corretores/` | Lista corretores |
| GET | `/api/auth/me/` | Quem está logado |
| POST | `/api/auth/entrar/` · `/api/auth/sair/` | Login / logout (sessão + CSRF) |
| POST | `/api/auth/criar/` | Cria conta + perfil + carteirinha numa só vez |
| POST | `/api/perfil/` | Confirma o CRECI de quem já tem conta |
| POST | `/api/auth/esqueci/` | Envia o e-mail de senha nova |

## Arquivos

- Fotos dos imóveis: `media/` (públicas, em `/media/...`).
- Carteirinhas do CRECI: `privado/` — **nunca** ficam públicas; só a equipe vê pelo admin.

## Produção (Docker + Postgres)

```powershell
$env:DJANGO_SECRET_KEY = "uma-chave-longa-e-aleatoria"
$env:DJANGO_ALLOWED_HOSTS = "seudominio.com.br"
$env:DJANGO_CSRF_TRUSTED_ORIGINS = "https://seudominio.com.br"
docker compose up -d --build
```

Coloque HTTPS na frente (nginx, Caddy ou o proxy da hospedagem). Configure `EMAIL_HOST` etc. (veja `.env.example`)
para o "Esqueci minha senha" mandar e-mail de verdade; sem isso, o e-mail aparece no terminal.

## Trazer os dados do Supabase

O comando `importar_supabase` copia corretores, anúncios e fotos, **mantendo os mesmos IDs**
(os links já compartilhados, como `#imovel-1`, continuam funcionando). Pode rodar quantas vezes quiser.

1. **Exporte os logins.** No painel do Supabase, abra *SQL Editor*, rode a consulta abaixo e clique em
   *Export → CSV*. Salve como `usuarios.csv` fora da pasta do projeto ou apague depois: o arquivo tem os
   e-mails e as senhas criptografadas.

   ```sql
   select id, email, encrypted_password from auth.users;
   ```

2. **Confira antes** (não grava nada):

   ```powershell
   .venv\Scripts\python manage.py importar_supabase --simular
   ```

3. **Importe** (no servidor, aponte `DATABASE_URL` para o banco de produção):

   ```powershell
   .venv\Scripts\python manage.py importar_supabase --usuarios C:\caminho\usuarios.csv
   ```

O que acontece:
- Cada corretor entra com **o mesmo e-mail e a mesma senha** de antes (a senha do Supabase é aproveitada
  e trocada para o formato do Django no primeiro login).
- O CRECI que estava escrito livre ("11541 PA") vira número + estado.
- Os corretores chegam **sem o CRECI conferido**, porque no Supabase a carteirinha nunca foi conferida.
  Os anúncios deles continuam no ar; para anunciar de novo, o corretor entra e manda a foto da carteirinha.
  Se preferir, marque como conferido no `/admin/`.
- Sem `--usuarios`, o corretor fica sem login. Rode de novo com o arquivo depois, e as contas são ligadas.

## Testes

```powershell
.venv\Scripts\python manage.py test imoveis
```

## O que mudou em relação ao Supabase

- Não há mais confirmação de e-mail ao criar conta: a pessoa já entra logada.
- "Esqueci minha senha" agora abre uma página do próprio site (`/conta/senha/...`) para criar a senha nova.
- As regras que estavam no Postgres (só corretor conferido publica, contador de denúncias protegido,
  CRECI único, máximo de 5 fotos) agora são conferidas pelo Django, e o texto com telefone também é barrado no servidor.
- A leitura da carteirinha e das fotos (OCR) continua acontecendo no navegador, como antes.
- Os dados que já estão no Supabase **não** foram copiados para cá.

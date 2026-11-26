-- Corretor Fácil — atualização 2: aluguel, novo/usado, kitnet/galpão, 5 fotos, CRECI conferido, denúncias

-- Imóveis: comprar ou alugar, novo ou usado, novos tipos, limite de fotos, contador de denúncias
alter table public.imoveis add column if not exists finalidade text not null default 'venda';
alter table public.imoveis drop constraint if exists imoveis_finalidade_check;
alter table public.imoveis add constraint imoveis_finalidade_check check (finalidade in ('venda','aluguel'));
alter table public.imoveis add column if not exists condicao text;
alter table public.imoveis drop constraint if exists imoveis_condicao_check;
alter table public.imoveis add constraint imoveis_condicao_check check (condicao is null or condicao in ('novo','usado'));
alter table public.imoveis drop constraint if exists imoveis_tipo_check;
alter table public.imoveis add constraint imoveis_tipo_check check (tipo in ('casa','apto','kitnet','lote','galpao','comercial'));
alter table public.imoveis drop constraint if exists imoveis_fotos_max;
alter table public.imoveis add constraint imoveis_fotos_max check (coalesce(array_length(fotos,1),0) <= 5);
alter table public.imoveis add column if not exists denuncias int not null default 0;

-- Corretores: estado do CRECI, conferido pela carteirinha, foto guardada
alter table public.corretores add column if not exists creci_uf text;
alter table public.corretores add column if not exists verificado boolean not null default false;
alter table public.corretores add column if not exists doc_path text;
create unique index if not exists corretores_creci_unico
  on public.corretores (creci_uf, regexp_replace(creci, '\D', '', 'g')) where verificado;

-- Só corretor conferido publica; anúncio com 3 denúncias some (o dono continua vendo)
drop policy if exists "corretor anuncia" on public.imoveis;
create policy "corretor anuncia" on public.imoveis for insert to authenticated
  with check (corretor_id = auth.uid() and exists (select 1 from public.corretores c where c.id = auth.uid() and c.verificado));
drop policy if exists "todos veem imoveis" on public.imoveis;
create policy "todos veem imoveis" on public.imoveis for select
  using (denuncias < 3 or corretor_id = auth.uid());

-- Ninguém mexe no contador de denúncias pelo site
create or replace function public.protege_denuncias() returns trigger language plpgsql as $$
begin
  if current_user in ('authenticated','anon') then
    if tg_op = 'INSERT' then new.denuncias := 0; else new.denuncias := old.denuncias; end if;
  end if;
  return new;
end $$;
drop trigger if exists trg_protege_denuncias on public.imoveis;
create trigger trg_protege_denuncias before insert or update on public.imoveis
  for each row execute function public.protege_denuncias();

-- Denúncias: cada corretor denuncia um anúncio uma vez só
create table if not exists public.denuncias (
  imovel_id bigint not null references public.imoveis(id) on delete cascade,
  corretor_id uuid not null default auth.uid() references public.corretores(id) on delete cascade,
  motivo text,
  created_at timestamptz not null default now(),
  primary key (imovel_id, corretor_id)
);
alter table public.denuncias enable row level security;
drop policy if exists "corretor denuncia" on public.denuncias;
create policy "corretor denuncia" on public.denuncias for insert to authenticated
  with check (corretor_id = auth.uid() and exists (select 1 from public.corretores c where c.id = auth.uid() and c.verificado));
drop policy if exists "corretor ve as suas" on public.denuncias;
create policy "corretor ve as suas" on public.denuncias for select to authenticated using (corretor_id = auth.uid());
grant select, insert on public.denuncias to authenticated;

create or replace function public.conta_denuncia() returns trigger language plpgsql security definer set search_path = public as $$
begin
  update public.imoveis set denuncias = (select count(*) from public.denuncias where imovel_id = new.imovel_id) where id = new.imovel_id;
  return new;
end $$;
drop trigger if exists trg_conta_denuncia on public.denuncias;
create trigger trg_conta_denuncia after insert on public.denuncias
  for each row execute function public.conta_denuncia();

-- Pasta privada para a foto da carteirinha do CRECI
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('documentos', 'documentos', false, 10485760, array['image/jpeg','image/png','image/webp'])
on conflict (id) do nothing;
drop policy if exists "corretor envia documento" on storage.objects;
create policy "corretor envia documento" on storage.objects for insert to authenticated
  with check (bucket_id = 'documentos' and (storage.foldername(name))[1] = auth.uid()::text);
drop policy if exists "corretor ve documento" on storage.objects;
create policy "corretor ve documento" on storage.objects for select to authenticated
  using (bucket_id = 'documentos' and (storage.foldername(name))[1] = auth.uid()::text);

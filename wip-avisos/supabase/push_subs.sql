create table if not exists public.push_subs(
  endpoint text primary key,
  rep text not null,
  sub jsonb not null,
  pg text, disp text, v text,
  t bigint not null default 0,
  falhas int not null default 0
);
create index if not exists push_subs_rep on public.push_subs(rep);
alter table public.push_subs enable row level security;
revoke all on public.push_subs from anon, authenticated;

create or replace function public.sb_push(p_k text, p_rep text default null, p_acao text default 'salvar', p_dados jsonb default '{}'::jsonb)
returns jsonb language plpgsql security definer set search_path to 'public','extensions' as $$
declare papel_ text; agora bigint := (extract(epoch from now())*1000)::bigint; ep text; o jsonb;
begin
  papel_ := sb_papel(p_k, p_rep);
  if papel_ is null then return jsonb_build_object('ok',false,'erro','chave'); end if;
  if p_acao = 'salvar' then
    if papel_ <> 'rep' then return jsonb_build_object('ok',false,'erro','chave'); end if;
    ep := p_dados->'sub'->>'endpoint';
    if ep is null or ep !~ '^https://' or length(ep) > 1000
       or coalesce(p_dados->'sub'->'keys'->>'p256dh','') = '' or coalesce(p_dados->'sub'->'keys'->>'auth','') = ''
      then return jsonb_build_object('ok',false,'erro','inscricao'); end if;
    insert into push_subs(endpoint, rep, sub, pg, disp, v, t, falhas)
      values (ep, p_rep, p_dados->'sub', left(coalesce(p_dados->>'pg',''),200), left(coalesce(p_dados->>'disp',''),20), left(coalesce(p_dados->>'v',''),12), agora, 0)
      on conflict (endpoint) do update set rep=excluded.rep, sub=excluded.sub, pg=excluded.pg, disp=excluded.disp, v=excluded.v, t=excluded.t, falhas=0;
    -- no máximo 5 aparelhos por representante (mantém os mais recentes)
    delete from push_subs where rep = p_rep and endpoint in (select endpoint from push_subs where rep = p_rep order by t desc offset 5);
    return jsonb_build_object('ok',true,'ts',agora);
  elsif p_acao = 'lista' then
    if papel_ <> 'gestor' then return jsonb_build_object('ok',false,'erro','chave'); end if;
    select coalesce(jsonb_object_agg(x.rep, x.n), '{}'::jsonb) into o from (select rep, count(*) n from push_subs group by rep) x;
    return jsonb_build_object('ok',true,'ativos',o);
  end if;
  return jsonb_build_object('ok',false,'erro','acao');
end $$;
revoke all on function public.sb_push(text,text,text,jsonb) from public;
grant execute on function public.sb_push(text,text,text,jsonb) to anon, authenticated;

-- concedido depois (a Edge Function usa service_role):
grant execute on function public.sb_papel(text,text) to service_role;
grant select,insert,update,delete on public.push_subs to service_role;

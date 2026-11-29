-- v303 · aparelhos da equipe (gestor, diretoras, retaguarda) para o aviso de pedido novo
-- guardados em push_subs com rep = 'eq:<nome>'
create or replace function public.sb_push_eq(p_k text, p_quem text, p_acao text default 'salvar', p_dados jsonb default '{}'::jsonb)
returns jsonb language plpgsql security definer set search_path to 'public','extensions' as $$
declare agora bigint := (extract(epoch from now())*1000)::bigint; ep text; q text;
begin
  if not (coalesce(sb_papel(p_k, null),'') = 'gestor' or exists (select 1 from sb_chaves where papel='retag' and hash = encode(digest(coalesce(p_k,''),'sha256'),'hex'))) then
    return jsonb_build_object('ok',false,'erro','chave'); end if;
  q := 'eq:' || left(regexp_replace(coalesce(p_quem,''), '[^[:alnum:]À-ÿ ]', '', 'g'), 20);
  if q = 'eq:' then return jsonb_build_object('ok',false,'erro','quem'); end if;
  if p_acao = 'salvar' then
    ep := p_dados->'sub'->>'endpoint';
    if ep is null or ep !~ '^https://' or length(ep) > 1000
       or coalesce(p_dados->'sub'->'keys'->>'p256dh','') = '' or coalesce(p_dados->'sub'->'keys'->>'auth','') = ''
      then return jsonb_build_object('ok',false,'erro','inscricao'); end if;
    insert into push_subs(endpoint, rep, sub, pg, disp, v, t, falhas)
      values (ep, q, p_dados->'sub', left(coalesce(p_dados->>'pg',''),200), left(coalesce(p_dados->>'disp',''),20), left(coalesce(p_dados->>'v',''),12), agora, 0)
      on conflict (endpoint) do update set rep=excluded.rep, sub=excluded.sub, pg=excluded.pg, disp=excluded.disp, v=excluded.v, t=excluded.t, falhas=0;
    delete from push_subs where rep = q and endpoint in (select endpoint from push_subs where rep = q order by t desc offset 5);
    return jsonb_build_object('ok',true,'ts',agora);
  elsif p_acao = 'sair' then
    delete from push_subs where rep = q and endpoint = p_dados->>'endpoint';
    return jsonb_build_object('ok',true);
  elsif p_acao = 'quantos' then
    return jsonb_build_object('ok',true,'aparelhos',(select count(*) from push_subs where rep = q));
  end if;
  return jsonb_build_object('ok',false,'erro','acao');
end $$;
revoke all on function public.sb_push_eq(text,text,text,jsonb) from public;
grant execute on function public.sb_push_eq(text,text,text,jsonb) to anon, authenticated;

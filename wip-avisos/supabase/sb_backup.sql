-- v302 · backup e restauração dos dados da nuvem (só a chave do gestor/diretoras)
-- exportar: devolve as tabelas de dados (recados, visto, aparelhos com aviso)
-- restaurar: junta a cópia com o que existe (nunca apaga; fica o registro mais novo)
create or replace function public.sb_backup(p_k text, p_acao text default 'exportar', p_dados jsonb default null)
returns jsonb language plpgsql security definer set search_path to 'public','extensions' as $$
declare agora bigint := (extract(epoch from now())*1000)::bigint; tb jsonb; n1 int:=0; n2 int:=0; n3 int:=0;
begin
  if sb_papel(p_k, null) is distinct from 'gestor' then return jsonb_build_object('ok',false,'erro','chave'); end if;
  if p_acao = 'exportar' then
    return jsonb_build_object('ok',true,'formato',1,'t',agora,'tabelas',jsonb_build_object(
      'sb_recados',(select coalesce(jsonb_agg(to_jsonb(x) order by x.id),'[]'::jsonb) from sb_recados x),
      'sb_visto',(select coalesce(jsonb_agg(to_jsonb(x) order by x.rep),'[]'::jsonb) from sb_visto x),
      'push_subs',(select coalesce(jsonb_agg(to_jsonb(x) order by x.endpoint),'[]'::jsonb) from push_subs x)));
  elsif p_acao = 'restaurar' then
    tb := p_dados->'tabelas';
    if tb is null or coalesce((p_dados->>'formato')::int,0) <> 1 then return jsonb_build_object('ok',false,'erro','arquivo'); end if;
    insert into sb_recados(id,rep,de,texto,t,li) overriding system value
      select id,rep,de,texto,t,coalesce(li,0) from jsonb_populate_recordset(null::sb_recados, coalesce(tb->'sb_recados','[]'))
      on conflict (id) do update set li = greatest(sb_recados.li, excluded.li);
    get diagnostics n1 = row_count;
    insert into sb_visto(rep,t,v,fila,sync,disp)
      select rep,t,v,fila,sync,disp from jsonb_populate_recordset(null::sb_visto, coalesce(tb->'sb_visto','[]'))
      on conflict (rep) do update set t=excluded.t, v=excluded.v, fila=excluded.fila, sync=excluded.sync, disp=excluded.disp where excluded.t > sb_visto.t;
    get diagnostics n2 = row_count;
    insert into push_subs(endpoint,rep,sub,pg,disp,v,t,falhas)
      select endpoint,rep,sub,pg,disp,v,t,coalesce(falhas,0) from jsonb_populate_recordset(null::push_subs, coalesce(tb->'push_subs','[]'))
      where endpoint ~ '^https://'
      on conflict (endpoint) do update set rep=excluded.rep, sub=excluded.sub, pg=excluded.pg, disp=excluded.disp, v=excluded.v, t=excluded.t where excluded.t > push_subs.t;
    get diagnostics n3 = row_count;
    perform setval(pg_get_serial_sequence('public.sb_recados','id'), greatest((select coalesce(max(id),1) from sb_recados),1));
    return jsonb_build_object('ok',true,'recados',n1,'visto',n2,'aparelhos',n3);
  end if;
  return jsonb_build_object('ok',false,'erro','acao');
end $$;
revoke all on function public.sb_backup(text,text,jsonb) from public;
grant execute on function public.sb_backup(text,text,jsonb) to anon, authenticated;

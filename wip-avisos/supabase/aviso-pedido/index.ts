// aviso-pedido (v300): avisos fixos de pedido, sem cliente e sem valor.
//  tipo "recebido": o próprio representante (chave dele) avisa os aparelhos dele -> "Seu pedido foi recebido"
//  tipo "digitado": gestor/diretoras (chave de gestor) ou retaguarda (papel retag) avisam o representante -> "Seu pedido foi digitado no sistema"
import webpush from "npm:web-push@3.6.7";
import { createClient } from "npm:@supabase/supabase-js@2.45.4";

const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, apikey, content-type, x-client-info",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const resp = (o: unknown, s = 200) =>
  new Response(JSON.stringify(o), { status: s, headers: { ...CORS, "Content-Type": "application/json" } });

webpush.setVapidDetails(
  Deno.env.get("VAPID_SUBJECT") ?? "https://romulometalmig-hash.github.io/painel-metalmig/",
  Deno.env.get("VAPID_PUBLIC")!,
  Deno.env.get("VAPID_PRIVATE")!,
);
const db = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, {
  auth: { persistSession: false },
});
const TXT: Record<string, string> = {
  recebido: "Seu pedido foi recebido",
  digitado: "Seu pedido foi digitado no sistema",
};
async function sha(s: string) {
  const b = new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s)));
  return [...b].map((x) => x.toString(16).padStart(2, "0")).join("");
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: CORS });
  if (req.method !== "POST") return resp({ ok: false, erro: "metodo" }, 405);
  let b: Record<string, unknown>;
  try { b = await req.json(); } catch { return resp({ ok: false, erro: "json" }, 400); }
  const rep = String(b.rep ?? "").slice(0, 12), tipo = String(b.tipo ?? ""), k = String(b.k ?? "").slice(0, 200);
  if (!/^\d{1,8}$/.test(rep)) return resp({ ok: false, erro: "rep" }, 400);
  if (!TXT[tipo]) return resp({ ok: false, erro: "tipo" }, 400);

  const { data: papel, error: e1 } = await db.rpc("sb_papel", { k, r: rep });
  if (e1) return resp({ ok: false, erro: "banco" }, 500);
  let ok = false;
  if (tipo === "recebido") ok = papel === "rep";
  else if (papel === "gestor") ok = true;
  else {
    const { count } = await db.from("sb_chaves").select("hash", { count: "exact", head: true })
      .eq("papel", "retag").eq("hash", await sha(k));
    ok = (count ?? 0) > 0;
  }
  if (!ok) return resp({ ok: false, erro: "chave" }, 403);

  const { data: subs, error: e2 } = await db.from("push_subs").select("endpoint,sub,pg,falhas").eq("rep", rep);
  if (e2) return resp({ ok: false, erro: "banco" }, 500);
  let enviados = 0, removidos = 0;
  await Promise.all((subs ?? []).map(async (s) => {
    const payload = JSON.stringify({ t: "Metalmig", b: TXT[tipo], a: "ped", tag: "ped-" + tipo, u: s.pg || "./" });
    try {
      await webpush.sendNotification(s.sub, payload, { TTL: 86400, urgency: "high" });
      enviados++;
      if (s.falhas) await db.from("push_subs").update({ falhas: 0 }).eq("endpoint", s.endpoint);
    } catch (e) {
      const st = (e as { statusCode?: number }).statusCode ?? 0;
      if (st === 404 || st === 410 || (s.falhas ?? 0) >= 4) {
        await db.from("push_subs").delete().eq("endpoint", s.endpoint); removidos++;
      } else await db.from("push_subs").update({ falhas: (s.falhas ?? 0) + 1 }).eq("endpoint", s.endpoint);
    }
  }));
  return resp({ ok: true, enviados, aparelhos: (subs ?? []).length, removidos });
});

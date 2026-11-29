// enviar-aviso: o gestor (chave de gestor) manda um aviso push para os aparelhos de um representante.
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
const txt = (v: unknown, n: number) => String(v ?? "").slice(0, n);

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: CORS });
  if (req.method !== "POST") return resp({ ok: false, erro: "metodo" }, 405);
  let b: Record<string, unknown>;
  try { b = await req.json(); } catch { return resp({ ok: false, erro: "json" }, 400); }
  const rep = txt(b.rep, 12);
  if (!/^\d{1,8}$/.test(rep)) return resp({ ok: false, erro: "rep" }, 400);

  const { data: papel, error: e1 } = await db.rpc("sb_papel", { k: txt(b.k, 200), r: rep });
  if (e1) return resp({ ok: false, erro: "banco" }, 500);
  if (papel !== "gestor") return resp({ ok: false, erro: "chave" }, 403);

  const { data: subs, error: e2 } = await db.from("push_subs").select("endpoint,sub,pg,falhas").eq("rep", rep);
  if (e2) return resp({ ok: false, erro: "banco" }, 500);

  let enviados = 0, removidos = 0;
  const erros: string[] = [];
  await Promise.all((subs ?? []).map(async (s) => {
    const payload = JSON.stringify({
      t: txt(b.titulo, 60) || "Metalmig",
      b: txt(b.corpo, 200),
      a: txt(b.a, 20),
      tag: txt(b.tag, 40) || "metalmig",
      u: s.pg || "./",
    });
    try {
      await webpush.sendNotification(s.sub, payload, { TTL: 86400, urgency: "high" });
      enviados++;
      if (s.falhas) await db.from("push_subs").update({ falhas: 0 }).eq("endpoint", s.endpoint);
    } catch (e) {
      const st = (e as { statusCode?: number }).statusCode ?? 0;
      erros.push(String(st || (e as Error).message).slice(0, 80));
      if (st === 404 || st === 410 || (s.falhas ?? 0) >= 4) {
        await db.from("push_subs").delete().eq("endpoint", s.endpoint); removidos++;
      } else {
        await db.from("push_subs").update({ falhas: (s.falhas ?? 0) + 1 }).eq("endpoint", s.endpoint);
      }
    }
  }));
  return resp({ ok: true, enviados, aparelhos: (subs ?? []).length, removidos, erros });
});

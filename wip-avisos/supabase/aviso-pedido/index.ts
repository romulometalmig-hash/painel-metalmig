// aviso-pedido (v300): avisos fixos de pedido, sem cliente e sem valor.
//  tipo "recebido": o próprio representante (chave dele) avisa os aparelhos dele -> "Seu pedido foi recebido"
//  tipo "digitado": gestor/diretoras (chave de gestor) ou retaguarda (papel retag) avisam o representante -> "Seu pedido foi digitado no sistema"
//  tipo "novo" (v303): o representante (chave dele) avisa a equipe (gestor, diretoras, retaguarda) -> "Chegou um pedido novo" (sem cliente, valor ou nome)
//  tipo "teste_eq" (v303): gestor/diretoras/retaguarda mandam um aviso de teste para os próprios aparelhos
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
  novo: "Chegou um pedido novo",
  teste_eq: "Teste: os avisos de pedido novo estão funcionando neste aparelho",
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
  if (!TXT[tipo]) return resp({ ok: false, erro: "tipo" }, 400);
  if (tipo !== "teste_eq" && !/^\d{1,8}$/.test(rep)) return resp({ ok: false, erro: "rep" }, 400);

  const { data: papel, error: e1 } = await db.rpc("sb_papel", { k, r: tipo === "teste_eq" ? null : rep });
  if (e1) return resp({ ok: false, erro: "banco" }, 500);
  const retag = async () => {
    const { count } = await db.from("sb_chaves").select("hash", { count: "exact", head: true })
      .eq("papel", "retag").eq("hash", await sha(k));
    return (count ?? 0) > 0;
  };
  let ok = false;
  if (tipo === "recebido" || tipo === "novo") ok = papel === "rep";
  else ok = papel === "gestor" || await retag();
  if (!ok) return resp({ ok: false, erro: "chave" }, 403);

  // para quem vai: representante (recebido/digitado), equipe toda (novo) ou só quem pediu o teste
  let q = db.from("push_subs").select("endpoint,sub,pg,falhas");
  if (tipo === "novo") q = q.like("rep", "eq:%");
  else if (tipo === "teste_eq") {
    const quem = "eq:" + String(b.quem ?? "").replace(/[^\p{L}\p{N} ]/gu, "").slice(0, 20);
    if (quem === "eq:") return resp({ ok: false, erro: "quem" }, 400);
    q = q.eq("rep", quem);
  } else q = q.eq("rep", rep);
  const { data: subs, error: e2 } = await q;
  if (e2) return resp({ ok: false, erro: "banco" }, 500);
  const acao = tipo === "novo" || tipo === "teste_eq" ? "pedrec" : "ped";
  const tag = tipo === "novo" ? "pedido-novo" : tipo === "teste_eq" ? "teste" : "ped-" + tipo;
  let enviados = 0, removidos = 0;
  await Promise.all((subs ?? []).map(async (s) => {
    const payload = JSON.stringify({ t: "Metalmig", b: TXT[tipo], a: acao, tag, u: s.pg || "./" });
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

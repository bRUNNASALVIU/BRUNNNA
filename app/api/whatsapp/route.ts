import { NextRequest, NextResponse } from "next/server";

export const runtime = "nodejs";
const instance = process.env.EVOLUTION_INSTANCE || "amigo-brunna";

function config() {
  const base = process.env.EVOLUTION_API_URL?.replace(/\/$/, "");
  const key = process.env.EVOLUTION_API_KEY;
  if (!base || !key) throw new Error("Evolution API ainda não foi configurada no servidor.");
  return { base, key };
}
async function evolution(path: string, init?: RequestInit) {
  const { base, key } = config();
  const response = await fetch(base + path, {
    ...init,
    headers: { "Content-Type": "application/json", apikey: key, ...(init?.headers || {}) },
    cache: "no-store",
  });
  const raw = await response.text();
  let data: any = {};
  try { data = raw ? JSON.parse(raw) : {}; } catch { data = { message: raw }; }
  if (!response.ok) throw new Error(data?.message || data?.error || `Evolution respondeu ${response.status}`);
  return data;
}
function fail(error: unknown) {
  const message = error instanceof Error ? error.message : "Falha ao comunicar com Evolution.";
  const status = message.includes("ainda não foi configurada") ? 503 : 502;
  return NextResponse.json({ ok: false, error: message }, { status });
}

export async function GET() {
  try {
    const data = await evolution(`/instance/connectionState/${encodeURIComponent(instance)}`);
    return NextResponse.json({ ok: true, instance, state: data?.instance?.state || data?.state || "unknown" });
  } catch (error) { return fail(error); }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json().catch(() => ({}));
    const action = body?.action;
    if (action === "connect") {
      try {
        await evolution("/instance/create", { method: "POST", body: JSON.stringify({ instanceName: instance, integration: "WHATSAPP-BAILEYS", qrcode: true, rejectCall: true, groupsIgnore: false, alwaysOnline: false, readMessages: false, readStatus: false }) });
      } catch (error) {
        // An existing instance is expected when reconnecting; proceed to request its QR.
        const message = error instanceof Error ? error.message.toLowerCase() : "";
        // Evolution v2.3.x may return HTTP 403 "Forbidden" when the instance
        // already exists. In that case, continue and request its current QR.
        if (!message.includes("already") && !message.includes("exist") && !message.includes("409") && !message.includes("forbidden")) throw error;
      }
      const data = await evolution(`/instance/connect/${encodeURIComponent(instance)}`);
      let webhookConfigured = false;
      const domain = process.env.RAILWAY_PUBLIC_DOMAIN;
      const webhookToken = process.env.EVOLUTION_WEBHOOK_TOKEN;
      if (domain && webhookToken) {
        try {
          await evolution(`/webhook/set/${encodeURIComponent(instance)}`, {
            method: "POST",
            body: JSON.stringify({
              webhook: {
                enabled: true,
                url: `https://${domain}/api/whatsapp/webhook/${webhookToken}`,
                webhookByEvents: false,
                webhookBase64: false,
                events: ["MESSAGES_UPSERT"]
              }
            })
          });
          webhookConfigured = true;
        } catch (webhookError) {
          console.error("Evolution webhook configuration failed:", webhookError);
        }
      }
      return NextResponse.json({ ok: true, instance, data, webhookConfigured });
    }
    if (action === "disconnect") {
      const data = await evolution(`/instance/logout/${encodeURIComponent(instance)}`, { method: "DELETE" });
      return NextResponse.json({ ok: true, data });
    }
    return NextResponse.json({ ok: false, error: "Ação inválida." }, { status: 400 });
  } catch (error) { return fail(error); }
}

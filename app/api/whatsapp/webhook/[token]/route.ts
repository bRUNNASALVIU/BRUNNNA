import { NextRequest, NextResponse } from "next/server";
import postgres from "postgres";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type EvolutionMessage = {
  event?: string;
  instance?: string;
  data?: {
    key?: { id?: string; remoteJid?: string; fromMe?: boolean };
    message?: {
      conversation?: string;
      extendedTextMessage?: { text?: string };
      imageMessage?: { caption?: string };
      videoMessage?: { caption?: string };
    };
    messageType?: string;
    pushName?: string;
  };
};

function extractText(message: NonNullable<EvolutionMessage["data"]>["message"]) {
  if (!message) return "";
  return message.conversation
    || message.extendedTextMessage?.text
    || message.imageMessage?.caption
    || message.videoMessage?.caption
    || "";
}

export async function POST(
  request: NextRequest,
  context: { params: Promise<{ token: string }> }
) {
  const { token } = await context.params;
  const expected = process.env.EVOLUTION_WEBHOOK_TOKEN;
  if (!expected || token.length !== expected.length || token !== expected) {
    return NextResponse.json({ ok: false }, { status: 404 });
  }

  let event: EvolutionMessage;
  try {
    event = await request.json();
  } catch {
    return NextResponse.json({ ok: false, error: "JSON inválido." }, { status: 400 });
  }

  const eventName = String(event.event || "").toUpperCase();
  if (eventName !== "MESSAGES_UPSERT" && eventName !== "MESSAGES.UPSERT") {
    return NextResponse.json({ ok: true, ignored: "event_not_supported" });
  }

  const data = event.data;
  const key = data?.key;
  const remoteJid = key?.remoteJid || "";
  const messageId = key?.id || "";
  if (!key || key.fromMe || !remoteJid || remoteJid.endsWith("@g.us")) {
    return NextResponse.json({ ok: true, ignored: "not_an_incoming_private_message" });
  }
  if (!messageId) {
    return NextResponse.json({ ok: true, ignored: "missing_message_id" });
  }

  const text = extractText(data.message);
  const messageType = data.messageType || (text ? "text" : "other");
  const databaseUrl = process.env.DATABASE_URL;
  if (!databaseUrl) {
    return NextResponse.json({ ok: false, error: "Banco de dados não configurado." }, { status: 503 });
  }

  try {
    const sql = postgres(databaseUrl, { max: 1, connect_timeout: 8 });
    try {
      await sql`
        CREATE TABLE IF NOT EXISTS whatsapp_inbox (
          message_id TEXT PRIMARY KEY,
          instance_name TEXT NOT NULL,
          remote_jid TEXT NOT NULL,
          sender_name TEXT,
          message_text TEXT NOT NULL DEFAULT '',
          message_type TEXT NOT NULL DEFAULT 'other',
          raw_payload JSONB NOT NULL,
          processing_status TEXT NOT NULL DEFAULT 'received',
          received_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        )
      `;
      const inserted = await sql`
        INSERT INTO whatsapp_inbox
          (message_id, instance_name, remote_jid, sender_name, message_text, message_type, raw_payload)
        VALUES
          (${messageId}, ${event.instance || process.env.EVOLUTION_INSTANCE || "amigo-brunna"},
           ${remoteJid}, ${data.pushName || null}, ${text}, ${messageType}, ${sql.json(event)})
        ON CONFLICT (message_id) DO NOTHING
        RETURNING message_id
      `;
      return NextResponse.json({ ok: true, received: inserted.length === 1, duplicate: inserted.length === 0 });
    } finally {
      await sql.end({ timeout: 2 });
    }
  } catch (error) {
    console.error("WhatsApp webhook persistence failed:", error);
    return NextResponse.json({ ok: false, error: "Não foi possível salvar a mensagem." }, { status: 500 });
  }
}

"use client";

import { useState } from "react";
import { ArrowLeft, CheckCircle2, LoaderCircle, MessageCircle, QrCode, Unplug } from "lucide-react";
import Link from "next/link";

type Status = "unknown" | "connecting" | "open" | "close";

export default function AccountSettings() {
  const [status, setStatus] = useState<Status>("unknown");
  const [qr, setQr] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("Conecte sua conta do WhatsApp Business para começar.");
  async function connect() {
    setBusy(true); setQr(null); setMessage("Preparando a conexão com o WhatsApp..."); setStatus("connecting");
    try {
      const response = await fetch("/api/whatsapp", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ action: "connect" }) });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Não foi possível iniciar a conexão.");
      const data = result.data || {};
      const encoded = data.base64 || data.qrcode?.base64 || data.code;
      if (typeof encoded === "string" && encoded.length > 80) setQr(encoded.startsWith("data:") ? encoded : `data:image/png;base64,${encoded}`);
      setMessage("Abra o WhatsApp Business no celular, acesse Aparelhos conectados e leia o QR Code.");
      const check = await fetch("/api/whatsapp", { cache: "no-store" });
      if (check.ok) { const state = await check.json(); setStatus(state.state === "open" ? "open" : "connecting"); if (state.state === "open") { setQr(null); setMessage("WhatsApp conectado com sucesso."); } }
    } catch (error) { setStatus("unknown"); setMessage(error instanceof Error ? error.message : "Erro de conexão."); }
    finally { setBusy(false); }
  }
  async function disconnect() {
    setBusy(true);
    try {
      const response = await fetch("/api/whatsapp", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ action: "disconnect" }) });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Falha ao desconectar.");
      setStatus("close"); setQr(null); setMessage("Sessão do WhatsApp desconectada.");
    } catch (error) { setMessage(error instanceof Error ? error.message : "Erro ao desconectar."); }
    finally { setBusy(false); }
  }
  async function refresh() {
    try { const response = await fetch("/api/whatsapp", { cache: "no-store" }); const result = await response.json(); if (response.ok) { const connected = result.state === "open"; setStatus(connected ? "open" : "close"); setMessage(connected ? "WhatsApp conectado com sucesso." : "Nenhuma sessão conectada no momento."); } else setMessage(result.error || "Não foi possível consultar o status."); } catch { setMessage("Não foi possível consultar o status."); }
  }
  return <main className="account-settings">
    <Link href="/" className="back-link"><ArrowLeft size={16}/> Voltar ao painel</Link>
    <header className="settings-header"><span className="eyebrow">CONFIGURAÇÕES DA CONTA</span><h1>Conexões e privacidade</h1><p>Gerencie os serviços conectados ao Amigo.</p></header>
    <section className="connection-card">
      <div className="connection-heading"><div className="whatsapp-mark"><MessageCircle size={24}/></div><div><h2>WhatsApp Business</h2><p>Conecte seu número para enviar lançamentos e receber lembretes pelo Amigo.</p></div><span className={status === "open" ? "status-pill connected" : "status-pill"}>{status === "open" ? "Conectado" : status === "connecting" ? "Aguardando QR" : "Não conectado"}</span></div>
      <div className="connection-body">
        <div className="qr-area">{qr ? <img src={qr} alt="QR Code para conectar o WhatsApp Business"/> : <div className="qr-placeholder"><QrCode size={46}/><span>O QR Code aparecerá aqui</span></div>}</div>
        <div className="connection-instructions"><h3>Conectar sua conta</h3><ol><li>Toque em <strong>Conectar WhatsApp</strong>.</li><li>No celular, abra o WhatsApp Business.</li><li>Entre em <strong>Aparelhos conectados</strong> e toque em <strong>Conectar aparelho</strong>.</li><li>Aponte a câmera para o QR Code exibido nesta tela.</li></ol><p className="connection-message">{message}</p><div className="connection-actions"><button className="primary-button" onClick={connect} disabled={busy}><MessageCircle size={16}/>{busy ? "Aguarde..." : "Conectar WhatsApp"}</button><button className="secondary-button" onClick={refresh} disabled={busy}>Verificar conexão</button>{status === "open" && <button className="secondary-button danger" onClick={disconnect} disabled={busy}><Unplug size={15}/> Desconectar</button>}</div></div>
      </div>
      <div className="privacy-note"><CheckCircle2 size={17}/><span>A chave da Evolution API fica protegida no servidor e não é exibida nesta tela.</span></div>
    </section>
    <footer>AMIGO FINANCEIRO <span>•</span> CONEXÕES DA CONTA</footer>
  </main>;
}

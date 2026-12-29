"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowDownLeft, ArrowUpRight, CalendarDays, ChartNoAxesCombined, CircleDollarSign, CreditCard, LayoutDashboard, Menu, Plus, ReceiptText, Settings, WalletCards } from "lucide-react";

const sections = ["Visão geral", "Contas a pagar", "Movimentações", "Relatórios"] as const;
const filters = ["Geral", "Estúdio", "Caminhão", "Pessoal"] as const;

export default function Home() {
  const [section, setSection] = useState<(typeof sections)[number]>("Visão geral");
  const [filter, setFilter] = useState<(typeof filters)[number]>("Geral");
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <main className="shell">
      <aside className={`sidebar ${menuOpen ? "sidebar-open" : ""}`}>
        <div className="brand">
          <div className="brand-mark">M</div>
          <div><strong>meu assessor</strong><span>FINANCEIRO</span></div>
        </div>
        <div className="side-label">ESPAÇO FINANCEIRO</div>
        <nav>
          {sections.map((item, index) => {
            const Icon = [LayoutDashboard, CreditCard, ReceiptText, ChartNoAxesCombined][index];
            return <button key={item} className={section === item ? "nav-item active" : "nav-item"} onClick={() => { setSection(item); setMenuOpen(false); }}><Icon size={18}/>{item}</button>;
          })}
        </nav>
        <div className="sidebar-bottom"><Link href="/configuracoes/conta" className="nav-item"><Settings size={18}/>Configurações da conta</Link><form action="/api/auth/logout" method="post"><button type="submit" className="nav-item">Sair da conta</button></form><p>Organização com clareza,<br/>decisões com tranquilidade.</p></div>
      </aside>

      <section className="workspace">
        <header className="topbar">
          <button className="mobile-menu" onClick={() => setMenuOpen(!menuOpen)} aria-label="Abrir menu"><Menu/></button>
          <div><span className="eyebrow">SEU CONTROLE, NO SEU TEMPO</span><h1>{section}</h1></div>
          <div className="top-date"><CalendarDays size={16}/> Painel financeiro</div>
        </header>

        <div className="content">
          <div className="filter-row" role="group" aria-label="Filtrar atividade">
            {filters.map(item => <button key={item} onClick={() => setFilter(item)} className={filter === item ? "filter active-filter" : "filter"}>{item}</button>)}
          </div>

          {section === "Visão geral" && <>
            <div className="welcome"><div><span className="eyebrow">VISÃO CONSOLIDADA</span><h2>Bom ter tudo em seu lugar.</h2><p>Acompanhe suas contas e movimentações em um só espaço.</p></div><div className="welcome-stamp">CONTROLE<br/>COM CALMA</div></div>
            <div className="metric-grid">
              <article className="metric"><div className="metric-head"><span>Receitas</span><span className="metric-icon olive"><ArrowDownLeft size={18}/></span></div><strong>—</strong><small>Valores serão exibidos após conectar o banco.</small></article>
              <article className="metric"><div className="metric-head"><span>Despesas</span><span className="metric-icon terracotta"><ArrowUpRight size={18}/></span></div><strong>—</strong><small>Valores serão exibidos após cadastrar as contas.</small></article>
              <article className="metric"><div className="metric-head"><span>Resultado</span><span className="metric-icon wine"><CircleDollarSign size={18}/></span></div><strong>—</strong><small>Receitas menos despesas confirmadas.</small></article>
            </div>
            <div className="lower-grid">
              <article className="panel"><div className="panel-title"><div><span className="eyebrow">ACOMPANHAMENTO</span><h3>Contas a pagar</h3></div><WalletCards size={20}/></div><p className="empty-state">Suas contas cadastradas aparecerão aqui, organizadas por vencimento.</p><button className="text-button" onClick={() => setSection("Contas a pagar")}>Ver contas <span>→</span></button></article>
              <article className="panel note-panel"><span className="eyebrow">LEMBRETE</span><h3>Um passo de cada vez.</h3><p>Primeiro vamos estruturar seus registros com segurança. Nenhum valor demonstrativo será tratado como dado real.</p></article>
            </div>
          </>}

          {section === "Contas a pagar" && <article className="panel page-panel"><div className="panel-title"><div><span className="eyebrow">ORGANIZAÇÃO</span><h3>Central de contas</h3></div><button className="primary-button"><Plus size={16}/> Nova conta</button></div><p className="empty-state">A central reunirá contas vencidas, próximas e futuras. A origem do dinheiro será escolhida no momento da baixa.</p></article>}
          {section === "Movimentações" && <article className="panel page-panel"><div className="panel-title"><div><span className="eyebrow">ENTRADAS E SAÍDAS</span><h3>Movimentações</h3></div><button className="primary-button"><Plus size={16}/> Lançamento</button></div><p className="empty-state">Aqui ficarão receitas, despesas e pagamentos confirmados.</p></article>}
          {section === "Relatórios" && <article className="panel page-panel"><div className="panel-title"><div><span className="eyebrow">ANÁLISE</span><h3>Relatórios</h3></div><ChartNoAxesCombined size={20}/></div><p className="empty-state">Os relatórios vão comparar resultados por atividade e no consolidado geral.</p></article>}
          <footer>MEU ASSESSOR FINANCEIRO <span>•</span> Estrutura inicial do projeto</footer>
        </div>
      </section>
    </main>
  );
}

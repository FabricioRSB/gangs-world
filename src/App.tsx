import { useMemo, useState } from 'react'
import { Activity, ArrowUpRight, Building2, CalendarDays, ChevronRight, CircleDollarSign, Clock3, Crown, Globe2, Map, Menu, Shield, Users, X } from 'lucide-react'

type Tab = 'visao' | 'cidade' | 'organizacao' | 'historia'
const neighborhoods = [
  { name: 'Centro', area: 'Área urbana', note: 'Comércio, serviços e vida cultural', status: 'Disponível' },
  { name: 'Cidade Nova', area: 'Área urbana', note: 'Bairro residencial e vias de conexão', status: 'Disponível' },
  { name: 'Cassino', area: 'Distrito litorâneo', note: 'Área costeira e turismo', status: 'Em expansão' },
  { name: 'Junção', area: 'Área urbana', note: 'Zona de expansão do mapa de jogo', status: 'Em breve' },
]
const events = [
  { date: 'DIA 01', title: 'Uma nova história começa', text: 'Sua campanha foi criada em Rio Grande. Defina a identidade da sua organização fictícia.', type: 'Sistema' },
  { date: 'DIA 01', title: 'Cidade disponível', text: 'O primeiro cenário urbano está liberado para exploração narrativa.', type: 'Mapa' },
  { date: 'DIA 01', title: 'Arquivo histórico aberto', text: 'Consulte referências documentais sobre a história do crime organizado no Brasil.', type: 'Pesquisa' },
]
export default function App() {
  const [tab, setTab] = useState<Tab>('visao')
  const [name, setName] = useState('Nova União')
  const [sigla, setSigla] = useState('NU')
  const [created, setCreated] = useState(false)
  const [selected, setSelected] = useState('Centro')
  const [menuOpen, setMenuOpen] = useState(false)
  const [money, setMoney] = useState(12500)
  const [day, setDay] = useState(1)
  const current = useMemo(() => neighborhoods.find(n => n.name === selected)!, [selected])
  const nav = [{ id: 'visao' as const, label: 'Painel', icon: Activity }, { id: 'cidade' as const, label: 'Cidade', icon: Map }, { id: 'organizacao' as const, label: 'Organização', icon: Shield }, { id: 'historia' as const, label: 'Arquivo histórico', icon: Globe2 }]
  function advanceDay() { setDay(d => d + 1); setMoney(m => m + 250) }
  return <div className="app-shell">
    <aside className={menuOpen ? 'sidebar open' : 'sidebar'}>
      <div className="brand"><div className="brand-mark">GW</div><div><strong>GANGS<span> WORLD</span></strong><small>BRASIL · SIMULADOR</small></div><button className="close-menu" onClick={() => setMenuOpen(false)}><X size={18}/></button></div>
      <div className="season"><span className="pulse"/> CAMPANHA LOCAL <b>01</b></div>
      <nav>{nav.map(n => <button key={n.id} className={tab === n.id ? 'nav-item active' : 'nav-item'} onClick={() => {setTab(n.id);setMenuOpen(false)}}><n.icon size={18}/>{n.label}{tab === n.id && <ChevronRight size={15} className="nav-arrow"/>}</button>)}</nav>
      <div className="side-bottom"><div className="city-mini"><span className="mini-label">LOCALIZAÇÃO</span><strong>Rio Grande, RS</strong><small>Brasil · mapa inicial</small></div><div className="profile-mini"><div className="avatar">L</div><div><strong>Líder fundador</strong><small>Perfil local</small></div><span className="online"/></div></div>
    </aside>
    {menuOpen && <button className="scrim" onClick={() => setMenuOpen(false)} aria-label="Fechar menu"/>}
    <main className="main">
      <header className="topbar"><button className="mobile-menu" onClick={() => setMenuOpen(true)}><Menu/></button><div className="breadcrumb">BRASIL <span>/</span> RIO GRANDE DO SUL <span>/</span> <b>RIO GRANDE</b></div><div className="top-right"><span className="live"><i/> SIMULAÇÃO LOCAL</span><div className="top-avatar">L</div></div></header>
      <div className="content">
        <section className="welcome"><div><div className="eyebrow"><span/> SUA CAMPANHA, SEU UNIVERSO</div><h1>CONSTRUA SUA <em>HISTÓRIA.</em></h1><p>Um simulador estratégico fictício ambientado nas cidades brasileiras.</p></div><div className="date-card"><CalendarDays size={17}/><div><small>CALENDÁRIO DA CAMPANHA</small><strong>DIA {String(day).padStart(2,'0')}</strong></div></div></section>
        <section className="hero">
          <div className="hero-copy"><span className="tag">CENÁRIO INICIAL · RS</span><h2>RIO GRANDE</h2><p>Entre a lagoa e o oceano, uma cidade portuária abre o primeiro capítulo do seu universo.</p><div className="hero-meta"><span><Map size={15}/> MAPA URBANO FICTÍCIO</span><span><Clock3 size={15}/> CAMPANHA EM PAUSA</span></div><button className="primary-btn" onClick={() => setTab('cidade')}>Explorar cidade <ArrowUpRight size={16}/></button></div>
          <div className="hero-art"><div className="sun"/><div className="port-line"/><div className="tower t1"/><div className="tower t2"/><div className="tower t3"/><div className="water"/></div>
          <div className="hero-index">01 <span>/ 27 ESTADOS</span></div>
        </section>
        <section className="stats">
          <div className="stat"><div className="stat-icon"><CircleDollarSign/></div><div><small>CAIXA INICIAL</small><strong>R$ {money.toLocaleString('pt-BR')}</strong><span className="muted">Recursos fictícios</span></div></div>
          <div className="stat"><div className="stat-icon"><Users/></div><div><small>INTEGRANTES</small><strong>{created ? '3' : '0'}</strong><span className="muted">Personagens da campanha</span></div></div>
          <div className="stat"><div className="stat-icon"><Building2/></div><div><small>ÁREAS NO MAPA</small><strong>04</strong><span className="muted">Cenários cadastrados</span></div></div>
          <div className="stat"><div className="stat-icon"><Crown/></div><div><small>REPUTAÇÃO</small><strong>{created ? '05' : '00'}</strong><span className="muted">Indicador fictício</span></div></div>
        </section>
        <section className="workspace">
          <div className="section-head"><div><span className="eyebrow">CENTRAL DE COMANDO</span><h3>{tab === 'visao' ? 'Visão geral' : tab === 'cidade' ? 'Mapa da cidade' : tab === 'organizacao' ? 'Sua organização' : 'Arquivo histórico'}</h3></div><span className="section-caption">GANGS WORLD <b> / V0.1</b></span></div>
          {tab === 'visao' && <div className="dashboard-grid"><div className="panel"><div className="panel-title"><div><span className="eyebrow">ACOMPANHAMENTO</span><h4>Atividade recente</h4></div><Activity size={18}/></div>{events.map(e => <div className="event" key={e.title}><div className="event-date">{e.date}</div><div><strong>{e.title}</strong><p>{e.text}</p><small>{e.type}</small></div></div>)}</div><div className="panel org-panel"><div className="panel-title"><div><span className="eyebrow">IDENTIDADE</span><h4>{created ? name : 'Sua organização'}</h4></div><Shield size={18}/></div><div className="crest">{created ? sigla : '??'}</div><p>{created ? 'Identidade criada para esta campanha.' : 'Sua organização ainda não tem nome. Crie uma identidade para iniciar.'}</p><button className="outline-btn" onClick={() => setTab('organizacao')}>{created ? 'Editar identidade' : 'Criar organização'} <ChevronRight size={15}/></button></div></div>}
          {tab === 'cidade' && <div className="city-layout"><div className="panel city-map"><div className="map-heading"><div><span className="eyebrow">RIO GRANDE · RS</span><h4>Áreas do cenário</h4></div><span className="map-chip">MAPA CONCEITUAL</span></div><div className="map-canvas"><div className="map-grid-lines"/><div className="map-river"/><div className="map-road road-a"/><div className="map-road road-b"/>{neighborhoods.map((n,i)=><button key={n.name} className={'map-pin pin-'+i+(selected===n.name?' selected':'')} onClick={()=>setSelected(n.name)}><i/><span>{n.name}</span></button>)}<div className="map-label">RIO GRANDE · BRASIL</div></div><div className="neighborhood-list">{neighborhoods.map(n=><button key={n.name} className={selected===n.name?'selected':''} onClick={()=>setSelected(n.name)}><span><b>{n.name}</b><small>{n.area}</small></span><ChevronRight size={16}/></button>)}</div></div><div className="panel area-detail"><span className="eyebrow">ÁREA SELECIONADA</span><h4>{current.name}</h4><p>{current.note}</p><div className="detail-row"><span>Categoria</span><b>{current.area}</b></div><div className="detail-row"><span>Status</span><b>{current.status}</b></div><div className="note-box">Os setores deste mapa são elementos de jogo. Não representam controle territorial ou presença de organizações reais.</div></div></div>}
          {tab === 'organizacao' && <div className="panel creation-panel"><div className="panel-title"><div><span className="eyebrow">PERSONALIZAÇÃO</span><h4>Identidade da organização</h4></div><Shield size={18}/></div><p className="subtle">Crie uma organização inteiramente fictícia para sua campanha.</p><label>Nome da organização<input maxLength={28} value={name} onChange={e=>setName(e.target.value)} placeholder="Ex.: Nova União"/></label><label>Sigla (até 3 caracteres)<input maxLength={3} value={sigla} onChange={e=>setSigla(e.target.value.toUpperCase())} placeholder="NU"/></label><div className="preview"><div className="crest">{sigla || '??'}</div><div><small>PRÉVIA DA IDENTIDADE</small><strong>{name || 'Sua organização'}</strong><span>RIO GRANDE · CAMPANHA 01</span></div></div><button className="primary-btn" onClick={()=>setCreated(true)} disabled={!name.trim() || !sigla.trim()}>Salvar identidade <ArrowUpRight size={16}/></button></div>}
          {tab === 'historia' && <div className="panel history-panel"><div className="panel-title"><div><span className="eyebrow">PESQUISA E CONTEXTO</span><h4>Arquivo histórico brasileiro</h4></div><Globe2 size={18}/></div><p className="subtle">Referências históricas sobre organizações e fenômenos sociais. Conteúdo separado dos territórios fictícios do jogo.</p><div className="history-entry"><b>Crime organizado no Brasil</b><p>Contexto histórico, transformações institucionais e impactos sociais, com referências verificáveis.</p><a href="https://pt.wikipedia.org/wiki/Crime_organizado_no_Brasil" target="_blank" rel="noreferrer">Consultar referência <ArrowUpRight size={14}/></a></div><div className="history-entry"><b>Primeiro Comando da Capital</b><p>Verbete enciclopédico para pesquisa histórica. Nenhum dado operacional será usado no mapa de jogo.</p><a href="https://pt.wikipedia.org/wiki/Primeiro_Comando_da_Capital" target="_blank" rel="noreferrer">Consultar referência <ArrowUpRight size={14}/></a></div><div className="history-entry"><b>Comando Vermelho</b><p>Registro histórico e contextual, sujeito à conferência em fontes independentes.</p><a href="https://pt.wikipedia.org/wiki/Comando_Vermelho" target="_blank" rel="noreferrer">Consultar referência <ArrowUpRight size={14}/></a></div></div>}
        </section>
        <section className="bottom-actions"><div><span className="eyebrow">CONTROLE DO TEMPO</span><strong>Avance a simulação</strong><small>Protótipo local: cada avanço representa um dia fictício.</small></div><button className="primary-btn" onClick={advanceDay}>Avançar 1 dia <ChevronRight size={16}/></button></section>
        <footer>GANGS WORLD <span>·</span> PROJETO INDEPENDENTE <span>·</span> VERSÃO 0.1.0</footer>
      </div>
    </main>
  </div>
}

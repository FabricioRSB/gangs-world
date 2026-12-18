import { useEffect, useState } from 'react';
import type { ReactNode } from 'react';
import { Activity, CalendarDays, ChevronRight, CircleDollarSign, Map, Menu, Shield, Users, X } from 'lucide-react';
import CityViewport from './graphics/CityViewport';
import { useCampaignStore } from './stores/campaign';
import { deriveNeighborhoodMetrics } from './engine/urban';

type Screen = 'dashboard' | 'city' | 'organization';

export default function App() {
  const [screen, setScreen] = useState<Screen>('dashboard');
  const [menuOpen, setMenuOpen] = useState(false);
  const [organizationName, setOrganizationName] = useState('');
  const [acronym, setAcronym] = useState('');
  const campaign = useCampaignStore(state => state.campaign);
  const buildingCount = useCampaignStore(state => state.campaign.buildings.length);
  const hydrated = useCampaignStore(state => state.hydrated);
  const hydrate = useCampaignStore(state => state.hydrate);
  const advanceDay = useCampaignStore(state => state.advanceDay);
  const createOrganization = useCampaignStore(state => state.createOrganization);

  useEffect(() => { void hydrate(); }, [hydrate]);

  const playerOrganization = campaign.organizations.find(item => item.isPlayer);
  const neighborhoodMetrics = deriveNeighborhoodMetrics(campaign.buildings, campaign.populationByNeighborhood);
  const urbanTotals = neighborhoodMetrics.reduce((total, item) => ({ population: total.population + item.population, capacity: total.capacity + item.housingCapacity, homes: total.homes + item.residentialBuildings, commerce: total.commerce + item.commercialBuildings, vacant: total.vacant + item.vacantHousing, demand: total.demand + item.commercialGap, activity: total.activity + item.commercialActivity, health: total.health + item.healthCoverage, education: total.education + item.educationCoverage, quality: total.quality + item.qualityOfLife, clinics: total.clinics + item.clinics, schools: total.schools + item.schools }), { population: 0, capacity: 0, homes: 0, commerce: 0, vacant: 0, demand: 0, activity: 0, health: 0, education: 0, quality: 0, clinics: 0, schools: 0 });
  const navigation: { id: Screen; label: string; icon: typeof Activity }[] = [
    { id: 'dashboard', label: 'Painel', icon: Activity },
    { id: 'city', label: 'Cidade', icon: Map },
    { id: 'organization', label: 'Organização', icon: Shield },
  ];

  return <div className="app-shell">
    <aside className={menuOpen ? 'sidebar open' : 'sidebar'}>
      <div className="brand"><div className="brand-mark">GW</div><div><strong>GANGS <span>WORLD</span></strong><small>BRASIL · SIMULADOR</small></div><button className="close-menu" onClick={() => setMenuOpen(false)} aria-label="Fechar menu"><X size={18}/></button></div>
      <div className="season"><i/> CAMPANHA LOCAL <b>01</b></div>
      <nav>{navigation.map(item => <button key={item.id} className={screen === item.id ? 'nav-item active' : 'nav-item'} onClick={() => { setScreen(item.id); setMenuOpen(false); }}><item.icon size={18}/>{item.label}{screen === item.id && <ChevronRight size={15} className="nav-arrow"/>}</button>)}</nav>
      <div className="side-bottom"><div className="city-mini"><small>LOCALIZAÇÃO</small><strong>Rio Grande, RS</strong><small>Brasil · mapa inicial</small></div><div className="profile-mini"><div className="avatar">GW</div><div><strong>{playerOrganization?.name ?? 'Nova campanha'}</strong><small>Perfil local</small></div></div></div>
    </aside>
    {menuOpen && <button className="scrim" onClick={() => setMenuOpen(false)} aria-label="Fechar navegação"/>}
    <main className="main">
      <header className="topbar"><button className="mobile-menu" onClick={() => setMenuOpen(true)} aria-label="Abrir menu"><Menu/></button><div className="breadcrumb">BRASIL <span>/</span> RIO GRANDE DO SUL <span>/</span> <b>RIO GRANDE</b></div><div className="top-right"><span className="live"><i/> {hydrated ? 'SALVAMENTO LOCAL ATIVO' : 'CARREGANDO CAMPANHA'}</span></div></header>
      <div className="content">
        <section className="welcome"><div><div className="eyebrow"><i/> SUA CAMPANHA, SEU UNIVERSO</div><h1>CONSTRUA SUA <em>HISTÓRIA.</em></h1><p>Simulação estratégica fictícia ambientada nas cidades brasileiras.</p></div><div className="date-card"><CalendarDays size={17}/><div><small>DIA DA CAMPANHA</small><strong>DIA {String(campaign.day).padStart(2, '0')}</strong></div></div></section>
        <section className="stats">
          <Stat icon={<CircleDollarSign/>} label="CAIXA" value={campaign.cash.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL', maximumFractionDigits: 0 })}/>
          <Stat icon={<Users/>} label="INTEGRANTES" value={playerOrganization ? '1' : '0'}/>
          <Stat icon={<Map/>} label="CIDADE INICIAL" value="Rio Grande"/>
          <Stat icon={<Shield/>} label="REPUTAÇÃO" value={String(campaign.reputation).padStart(2, '0')}/>
        </section>
        <section className="workspace"><div className="section-head"><div><span className="eyebrow">CENTRAL DE COMANDO</span><h3>{screen === 'dashboard' ? 'Visão geral' : screen === 'city' ? 'Mapa urbano' : 'Sua organização'}</h3></div><span className="section-caption">GANGS WORLD / FOUNDATION</span></div>
          {screen === 'dashboard' && <div className="dashboard-grid"><div className="panel"><div className="panel-title"><div><span className="eyebrow">ACOMPANHAMENTO</span><h4>Histórico da campanha</h4></div><Activity size={18}/></div>{campaign.events.slice(0, 6).map(event => <div className="event" key={event.id}><div className="event-date">DIA {String(event.day).padStart(2, '0')}</div><div><strong>{event.title}</strong><p>{event.description}</p><small>{event.category.toUpperCase()}{event.neighborhood ? ' · ' + event.neighborhood : ''}{event.expiresDay ? ' · ATÉ DIA ' + event.expiresDay : ''}</small></div></div>)}</div>
          <div className="panel org-panel"><div className="panel-title"><div><span className="eyebrow">IDENTIDADE</span><h4>{playerOrganization?.name ?? 'Sua organização'}</h4></div><Shield size={18}/></div><div className="crest">{playerOrganization?.acronym ?? '??'}</div><p>{playerOrganization ? 'Identidade criada para esta campanha.' : 'Sua organização ainda não tem identidade.'}</p><button className="outline-btn" onClick={() => setScreen('organization')}>{playerOrganization ? 'Editar identidade' : 'Criar organização'} <ChevronRight size={15}/></button></div></div>}
          {screen === 'city' && <div className="panel city-panel"><div className="panel-title"><div><span className="eyebrow">RIO GRANDE · RS</span><h4>Mapa urbano interativo</h4></div><span className="map-chip">8 BAIRROS · 32 TERRENOS · {buildingCount} EDIFÍCIOS</span></div><CityViewport/><div className="urban-overview"><div className="urban-metric"><small>POPULAÇÃO ESTIMADA</small><strong>{urbanTotals.population.toLocaleString('pt-BR')}</strong><span>moradores fictícios</span></div><div className="urban-metric"><small>CAPACIDADE HABITACIONAL</small><strong>{urbanTotals.capacity.toLocaleString('pt-BR')}</strong><span>vagas residenciais</span></div><div className="urban-metric"><small>RESIDÊNCIAS</small><strong>{urbanTotals.homes}</strong><span>edifícios residenciais</span></div><div className="urban-metric"><small>COMÉRCIOS E SERVIÇOS</small><strong>{urbanTotals.commerce}</strong><span>estabelecimentos</span></div><div className="urban-metric"><small>VAGAS DISPONÍVEIS</small><strong>{urbanTotals.vacant.toLocaleString('pt-BR')}</strong><span>capacidade livre</span></div><div className="urban-metric"><small>DEMANDA COMERCIAL</small><strong>{urbanTotals.demand}</strong><span>comércios sugeridos</span></div><div className="urban-metric"><small>ATIVIDADE COMERCIAL</small><strong>{neighborhoodMetrics.length ? Math.round(urbanTotals.activity / neighborhoodMetrics.length) : 0}%</strong><span>média dos bairros</span></div><div className="urban-metric"><small>COBERTURA DE SAÚDE</small><strong>{neighborhoodMetrics.length ? Math.round(urbanTotals.health / neighborhoodMetrics.length) : 0}%</strong><span>{urbanTotals.clinics} postos</span></div><div className="urban-metric"><small>COBERTURA DE EDUCAÇÃO</small><strong>{neighborhoodMetrics.length ? Math.round(urbanTotals.education / neighborhoodMetrics.length) : 0}%</strong><span>{urbanTotals.schools} escolas</span></div><div className="urban-metric"><small>QUALIDADE DE VIDA</small><strong>{neighborhoodMetrics.length ? Math.round(urbanTotals.quality / neighborhoodMetrics.length) : 0}%</strong><span>índice demonstrativo</span></div></div><p className="population-rule">A população cresce gradualmente, até 2 moradores por bairro a cada dia, conforme a disponibilidade de moradias. O crescimento para quando a capacidade residencial é atingida.</p><div className="neighborhood-metrics"><div className="urban-section-title"><span className="eyebrow">DESENVOLVIMENTO LOCAL</span><strong>Indicadores por bairro</strong></div><div className="neighborhood-metric-grid">{neighborhoodMetrics.map(item => <article className="neighborhood-metric" key={item.name}><div className="neighborhood-metric-head"><strong>{item.name}</strong><span>{item.development}/100</span></div><div className="development-track"><i style={{ width: item.development + '%' }}/></div><div className="neighborhood-metric-data"><span>{item.population} moradores</span><span>{item.vacantHousing} vagas livres</span></div><div className="neighborhood-metric-data"><span>{item.residentialBuildings} residências</span><span>{item.commercialBuildings} comércios</span></div><div className="commerce-indicator"><div><small>ATIVIDADE COMERCIAL</small><strong>{item.commercialActivityLabel} · {item.commercialActivity}%</strong></div><div className="development-track"><i style={{ width: item.commercialActivity + '%' }}/></div><span>Demanda: {item.recommendedCommercials} · Diferença: {item.commercialGap}</span></div><div className="service-indicators"><div><span>Saúde · {item.clinics} posto(s)</span><strong>{item.healthCoverage}%</strong></div><div className="development-track"><i style={{width:item.healthCoverage+'%'}}/></div><div><span>Educação · {item.schools} escola(s)</span><strong>{item.educationCoverage}%</strong></div><div className="development-track"><i style={{width:item.educationCoverage+'%'}}/></div><div className="quality-row"><span>Qualidade de vida</span><strong>{item.qualityOfLife}/100</strong></div>{item.serviceNeeds.length > 0 && <small className="service-needs">Necessidades: {item.serviceNeeds.join(' e ')}</small>}</div></article>)}</div></div><p className="map-disclaimer">Base cartográfica real do OpenStreetMap com quatro setores, oito bairros, trinta e dois terrenos e edifícios civis construídos na campanha. Toque nos elementos do mapa para consultar seus detalhes. Todos os nomes e elementos de gameplay são fictícios e não representam estabelecimentos reais.</p><a className="map-report-link" href="https://www.openstreetmap.org/fixthemap" target="_blank" rel="noreferrer">Informar um problema no mapa ↗</a></div>}
          {screen === 'organization' && <div className="panel creation-panel"><div className="panel-title"><div><span className="eyebrow">PERSONALIZAÇÃO</span><h4>Identidade da organização</h4></div><Shield size={18}/></div><p className="subtle">Crie uma organização inteiramente fictícia para sua campanha.</p><label>Nome da organização<input maxLength={32} value={organizationName} onChange={event => setOrganizationName(event.target.value)} placeholder="Nome da organização"/></label><label>Sigla<input maxLength={4} value={acronym} onChange={event => setAcronym(event.target.value.toUpperCase())} placeholder="SIGLA"/></label><button className="primary-btn" disabled={!organizationName.trim() || !acronym.trim()} onClick={() => void createOrganization(organizationName, acronym, '#c99b60', '#27313a')}>Salvar identidade <ChevronRight size={16}/></button>{playerOrganization && <div className="saved-identity"><div className="crest">{playerOrganization.acronym}</div><div><strong>{playerOrganization.name}</strong><small>Salvo nesta campanha</small></div></div>}</div>}
        </section>
        <section className="bottom-actions"><div><span className="eyebrow">CONTROLE DO TEMPO</span><strong>Avance a simulação</strong><small>Cada avanço representa um dia fictício.</small></div><button className="primary-btn" onClick={() => void advanceDay()}>Avançar 1 dia <ChevronRight size={16}/></button></section>
        <footer>GANGS WORLD <span>·</span> PROJETO INDEPENDENTE <span>·</span> V1.5.0</footer>
      </div>
    </main>
  </div>;
}

function Stat({ icon, label, value }: { icon: ReactNode; label: string; value: string }) {
  return <div className="stat"><div className="stat-icon">{icon}</div><div><small>{label}</small><strong>{value}</strong><span className="muted">Dados da campanha</span></div></div>;
}
import { useEffect,useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Badge } from '../../components/ui/Badge'
import { Button } from '../../components/ui/Button'
import { Card } from '../../components/ui/Card'
import { Icon } from '../../components/ui/Icon'
import { MetricCard } from '../../components/ui/MetricCard'
import { PageHeader } from '../../components/ui/PageHeader'
import { loadAdminDashboard } from '../../services/domain/adminDashboard.service'
import type { AdminDashboardData } from '../../types/domain'

export function AdminDashboardRemote(){
 const nav=useNavigate()
 const [data,setData]=useState<AdminDashboardData|null>(null)
 const [loading,setLoading]=useState(true)
 const [error,setError]=useState('')

 useEffect(()=>{
  let active=true
  async function load(){
   setLoading(true);setError('')
   try{
    const result=await loadAdminDashboard()
    if(active)setData(result)
   }catch(e){
    if(active)setError(e instanceof Error?e.message:'Não foi possível carregar o Dashboard administrativo.')
   }finally{
    if(active)setLoading(false)
   }
  }
  void load()
  return()=>{active=false}
 },[])

 if(loading)return <><PageHeader eyebrow="Administração" title="Dashboard Administrativo" subtitle="Governança global do PontoChat, incluindo conteúdo, diagnósticos, configurações, IA e relatórios."/><div className="lockbox"><h3>Consolidando o ambiente...</h3></div></>
 if(!data)return <><PageHeader eyebrow="Administração" title="Dashboard Administrativo" subtitle="Governança global do PontoChat, incluindo conteúdo, diagnósticos, configurações, IA e relatórios."/><div className="notice danger-note">{error}</div></>

 return <><PageHeader eyebrow="Administração" title="Dashboard Administrativo" subtitle="Visão global do ambiente com dados operacionais do Supabase e painel técnico da Nina/Gemini." right={<Badge tone="gray"><Icon name="lock"/> Escopo admin</Badge>}/>
  {error&&<div className="notice danger-note" role="alert" aria-live="assertive"><b>Erro:</b> {error}</div>}

  <div className="grid4">
   <MetricCard icon="users" label="Usuários" value={String(data.users.total)} sub={`${data.users.students.active} alunos • ${data.users.teachers.active} professores • ${data.users.admins.active} admins ativos`}/>
   <MetricCard icon="cap" label="Turmas" value={String(data.classes.active)} sub={`${data.classes.total} cadastrada(s)`}/>
   <MetricCard icon="users" label="Vínculos ativos" value={String(data.memberships.active)} sub={`${data.memberships.student} aluno • ${data.memberships.teacher} docente`}/>
   <MetricCard icon="diagnostics" label="Diagnósticos" value={String(data.diagnostics.initialSubmitted+data.diagnostics.finalSubmitted)} sub={`${data.diagnostics.initialSubmitted} inicial • ${data.diagnostics.finalSubmitted} final`}/>
  </div>

  <div className="grid4 section-gap">
   <MetricCard icon="play" label="Vídeos" value={String(data.videos.total)} sub={`${data.videos.published} publicados • ${data.videos.drafts} rascunhos`}/>
   <MetricCard icon="message" label="Cenários" value={String(data.scenarios.total)} sub={`${data.scenarios.published} publicados • ${data.scenarios.drafts} rascunhos`}/>
   <MetricCard icon="unlock" label="Finais liberados" value={String(data.diagnostics.activeFinalReleases)} sub="liberações ativas"/>
   <MetricCard icon="settings" label="Schema" value={data.configurations.schemaVersion||'—'} sub={data.configurations.projectRef||'projeto não identificado'}/>
  </div>

  <Card className="section-gap">
   <div className="row wrap"><div><div className="kicker">Painel técnico da Gemini</div><h3 style={{margin:'5px 0'}}>Nina IA — últimas 24 horas</h3></div><Badge tone={data.ai.latestProvider==='gemini'?'green':'gray'}>{data.ai.latestProvider||'sem chamadas'}</Badge></div>
   <div className="grid4 compact-top">
    <MetricCard icon="bot" label="Chamadas" value={String(data.ai.calls24h)} sub={`${data.ai.geminiCalls24h} via Gemini`}/>
    <MetricCard icon="diagnostics" label="Erros" value={String(data.ai.errors24h)} sub="erros/bloqueios de provedor"/>
    <MetricCard icon="chart" label="Latência média" value={data.ai.averageLatencyMs===null?'—':`${data.ai.averageLatencyMs} ms`} sub="tempo da Edge Function"/>
    <MetricCard icon="refresh" label="Fallback" value={data.ai.fallbackPercent24h===null?'—':`${data.ai.fallbackPercent24h}%`} sub={`${data.ai.fallbackCalls24h} chamada(s)`}/>
   </div>
   <div className="grid2 section-gap">
    <div className="feedbackbox"><b>Modelo em uso</b><br/><code>{data.ai.latestModel||'—'}</code><br/><span className="small muted">Obtido da chamada mais recente registrada.</span></div>
    <div className="feedbackbox"><b>Prompt ativo</b><br/><code>{data.ai.activePrompt||'—'}</code><br/><span className="small muted">Versão registrada na chamada mais recente.</span></div>
   </div>
   <div className="notice info-note"><b>Status mais recente:</b> {data.ai.latestStatus||'sem registro'}{data.ai.latestRequestAt?` • ${new Date(data.ai.latestRequestAt).toLocaleString('pt-BR')}`:''}<br/>A chave `GEMINI_API_KEY` não é exibida nem consultada pelo Dashboard.</div>
  </Card>

  <div className="grid2 section-gap">
   <Card>
    <div className="kicker">Usuários e vínculos</div><h3 style={{margin:'5px 0'}}>Governança de acesso</h3>
    <div className="tablewrap" tabIndex={0} role="region" aria-label="Tabela com rolagem horizontal"><table className="table">
     <thead><tr><th>Papel</th><th>Total</th><th>Ativos</th><th>Inativos</th></tr></thead>
     <tbody>
      <tr><td><b>Alunos</b></td><td>{data.users.students.total}</td><td>{data.users.students.active}</td><td>{data.users.students.inactive}</td></tr>
      <tr><td><b>Professores</b></td><td>{data.users.teachers.total}</td><td>{data.users.teachers.active}</td><td>{data.users.teachers.inactive}</td></tr>
      <tr><td><b>Administradores</b></td><td>{data.users.admins.total}</td><td>{data.users.admins.active}</td><td>{data.users.admins.inactive}</td></tr>
     </tbody>
    </table></div>
    <div className="row wrap"><Button variant="light" onClick={()=>nav('/admin/users')}><Icon name="users"/> Usuários</Button><Button variant="light" onClick={()=>nav('/admin/classes')}><Icon name="cap"/> Turmas e vínculos</Button></div>
   </Card>

   <Card>
    <div className="kicker">Conteúdo pedagógico</div><h3 style={{margin:'5px 0'}}>PontoCast e cenários</h3>
    <div className="grid2 compact-top">
     <MetricCard icon="play" label="PontoCast" value={String(data.videos.total)} sub={`${data.videos.published} publicados`}/>
     <MetricCard icon="message" label="Cenários" value={String(data.scenarios.total)} sub={`${data.scenarios.published} publicados`}/>
    </div>
    <div className="row wrap"><Button variant="light" onClick={()=>nav('/admin/pontocast')}><Icon name="play"/> Gerenciar vídeos</Button><Button variant="light" onClick={()=>nav('/admin/scenarios')}><Icon name="message"/> Gerenciar cenários</Button></div>
   </Card>
  </div>

  <div className="grid2 section-gap">
   <Card>
    <div className="kicker">Diagnósticos</div><h3 style={{margin:'5px 0'}}>Aplicação e liberação</h3>
    <div className="grid2 compact-top">
     <MetricCard icon="diagnostics" label="Inicial submetido" value={String(data.diagnostics.initialSubmitted)} sub="tentativas concluídas"/>
     <MetricCard icon="diagnostics" label="Final submetido" value={String(data.diagnostics.finalSubmitted)} sub="tentativas concluídas"/>
    </div>
    <p className="muted">{data.diagnostics.sets} conjunto(s) diagnóstico(s) ativo(s) • {data.diagnostics.activeFinalReleases} liberação(ões) do Final ativa(s).</p>
    <Button variant="light" onClick={()=>nav('/admin/diagnostics')}><Icon name="diagnostics"/> Abrir diagnósticos</Button>
   </Card>

   <Card>
    <div className="kicker">Configurações</div><h3 style={{margin:'5px 0'}}>Ambiente operacional</h3>
    <div className="feedbackbox"><b>Aplicação:</b> {data.configurations.appName||'PontoChat'}<br/><b>Project ref:</b> <code>{data.configurations.projectRef||'—'}</code><br/><b>Schema:</b> <code>{data.configurations.schemaVersion||'—'}</code><br/><b>Edge Function:</b> <code>{data.configurations.edgeFunction}</code></div>
    <p className="small muted">{data.configurations.metadataEntries} entrada(s) de metadados em `app_meta`.</p>
    <Button variant="light" onClick={()=>nav('/admin/settings')}><Icon name="settings"/> Configurações</Button>
   </Card>
  </div>

  <Card className="section-gap">
   <div className="row wrap"><div><div className="kicker">Relatórios</div><h3 style={{margin:'5px 0'}}>Registros disponíveis para análise</h3></div><Button variant="light" onClick={()=>nav('/admin/reports')}><Icon name="chart"/> Abrir relatórios</Button></div>
   <div className="grid4 compact-top">
    <MetricCard icon="diagnostics" label="Diagnósticos" value={String(data.reports.diagnosticAttempts)} sub="submetidos"/>
    <MetricCard icon="message" label="Simulador" value={String(data.reports.simulatorCompleted)} sub="tentativas concluídas"/>
    <MetricCard icon="star" label="Avaliações" value={String(data.reports.perceptionResponses)} sub="respostas de percepção"/>
    <MetricCard icon="chart" label="Transições" value={String(data.reports.learningTransitions)} sub="PontoCast ↔ Simulador"/>
   </div>
   <p className="muted">Produções autorais registradas: <b>{data.reports.authoredProductions}</b>. O Dashboard apresenta contagens globais; exportações detalhadas permanecem no módulo Relatórios.</p>
  </Card>
 </>
}

import { useEffect,useState } from 'react'
import { Button } from '../../components/ui/Button'
import { Card } from '../../components/ui/Card'
import { Icon } from '../../components/ui/Icon'
import { MetricCard } from '../../components/ui/MetricCard'
import { PageHeader } from '../../components/ui/PageHeader'
import { loadAdminDashboard } from '../../services/domain/adminDashboard.service'
import type { AdminDashboardData } from '../../types/domain'
import { AdminEvaluationReportRemote } from './AdminEvaluationRemote'

export function AdminReportsRemote(){
 const [data,setData]=useState<AdminDashboardData|null>(null)
 const [loading,setLoading]=useState(true)
 const [error,setError]=useState('')

 useEffect(()=>{
  let active=true
  loadAdminDashboard()
   .then(r=>{if(active)setData(r)})
   .catch(e=>{if(active)setError(e instanceof Error?e.message:'Não foi possível carregar os indicadores.')})
   .finally(()=>{if(active)setLoading(false)})
  return()=>{active=false}
 },[])

 function exportCSV(){
  if(!data)return
  const rows:Array<[string,string]>=[
   ['Indicador','Valor'],
   ['Estudantes ativos',String(data.users.students.active)],
   ['Professores ativos',String(data.users.teachers.active)],
   ['Turmas ativas',String(data.classes.active)],
   ['Vínculos ativos',String(data.memberships.active)],
   ['Diagnóstico inicial enviado',String(data.diagnostics.initialSubmitted)],
   ['Diagnóstico final enviado',String(data.diagnostics.finalSubmitted)],
   ['Liberações finais ativas',String(data.diagnostics.activeFinalReleases)],
   ['Simulador concluído',String(data.reports.simulatorCompleted)],
   ['Produções autorais',String(data.reports.authoredProductions)],
   ['Respostas do Avalie o PontoChat',String(data.reports.perceptionResponses)],
   ['Vídeos publicados',String(data.videos.published)],
   ['Cenários publicados',String(data.scenarios.published)]
  ]
  const csv=rows.map(r=>r.map(v=>`"${v.replace(/"/g,'""')}"`).join(';')).join('\n')
  const blob=new Blob(['\ufeff'+csv],{type:'text/csv;charset=utf-8'})
  const a=document.createElement('a')
  a.href=URL.createObjectURL(blob)
  a.download='pontochat-relatorio-indicadores.csv'
  a.click()
  URL.revokeObjectURL(a.href)
 }

 return <><PageHeader eyebrow="Indicadores" title="Relatórios" subtitle="Síntese dos registros administrativos e relatório autorizado do Avalie o PontoChat."/>
  {loading?<Card><p className="muted">Carregando indicadores...</p></Card>:error?<div className="notice danger-note" role="alert"><b>Erro:</b> {error}</div>:data?<>
   <div className="grid4">
    <MetricCard icon="users" label="Alunos" value={String(data.users.students.active)} sub="ativos"/>
    <MetricCard icon="diagnostics" label="Inicial concluído" value={String(data.diagnostics.initialSubmitted)} sub="tentativas"/>
    <MetricCard icon="diagnostics" label="Final concluído" value={String(data.diagnostics.finalSubmitted)} sub="tentativas"/>
    <MetricCard icon="star" label="Avaliações" value={String(data.reports.perceptionResponses)} sub="respostas registradas"/>
   </div>
   <Card className="section-gap">
    <div className="row wrap"><h3>Exportação</h3><Button onClick={exportCSV}><Icon name="chart"/> Exportar CSV</Button></div>
    <p className="muted">A exportação usa indicadores agregados do Supabase, sem identificar estudantes.</p>
   </Card>
  </>:null}
  <AdminEvaluationReportRemote/>
 </>
}

import { useEffect,useState } from 'react'
import { Badge } from '../../components/ui/Badge'
import { Button } from '../../components/ui/Button'
import { Card } from '../../components/ui/Card'
import { MetricCard } from '../../components/ui/MetricCard'
import { PERCEPTION } from '../../data/mockData'
import { getAdminPerceptionReport,isPerceptionOpen,setPerceptionOpen } from '../../services/domain/perception.service'
import type { PerceptionAggregateReport } from '../../types/domain'

export function AdminEvaluationReportRemote(){
 const [data,setData]=useState<PerceptionAggregateReport|null>(null)
 const [loading,setLoading]=useState(true)
 const [error,setError]=useState('')

 useEffect(()=>{
  let active=true
  getAdminPerceptionReport()
   .then(r=>{if(active)setData(r)})
   .catch(e=>{if(active)setError(e instanceof Error?e.message:'Não foi possível carregar o relatório autorizado.')})
   .finally(()=>{if(active)setLoading(false)})
  return()=>{active=false}
 },[])

 if(loading)return <Card className="section-gap"><h3>Avalie o PontoChat</h3><p className="muted">Carregando relatório autorizado...</p></Card>
 if(!data)return <div className="notice danger-note">{error}</div>

 return <Card className="section-gap">
  <div className="row wrap"><div><div className="kicker">Avalie o PontoChat</div><h3 style={{margin:'5px 0'}}>Relatório autorizado</h3></div><Badge tone="gray">admin</Badge></div>
  <div className="grid3">
   <MetricCard icon="star" label="Média geral" value={data.overall_average===null?'—':`${Number(data.overall_average).toFixed(1)}/5`} sub={`${data.respondent_count} resposta(s)`}/>
   <MetricCard icon="users" label="Respondentes" value={String(data.respondent_count)} sub={`${data.response_rate}% dos estudantes`}/>
   <MetricCard icon="diagnostics" label="Itens" value={String(PERCEPTION.length)} sub="questionário preservado"/>
  </div>

  <div className="section-gap"><h3>Médias por item</h3>
   {PERCEPTION.map((q,i)=>{
    const value=data.items.find(x=>x.index===i+1)?.average
    const n=value===null||value===undefined?null:Number(value)
    return <div className="rating-row teacher-rating" key={q}><span>{q}</span><div className="bar"><div style={{width:`${n===null?0:n/5*100}%`}}/></div><b>{n===null?'—':n.toFixed(1)}</b></div>
   })}
  </div>

  <div className="section-gap"><h3>Resultados por turma</h3>
   <div className="tablewrap" tabIndex={0} role="region" aria-label="Tabela com rolagem horizontal"><table className="table"><thead><tr><th>Turma</th><th>Estudantes</th><th>Respondentes</th><th>Média</th></tr></thead><tbody>
    {data.classes.map(c=><tr key={c.class_id}><td><b>{c.class_name}</b></td><td>{c.student_count}</td><td>{c.respondent_count}</td><td>{c.average===null?'—':Number(c.average).toFixed(1)}</td></tr>)}
   </tbody></table></div>
  </div>

  <div className="section-gap"><h3>Comentários opcionais sem identificação do estudante</h3>
   {data.anonymous_comments?.length?data.anonymous_comments.map((c,i)=><div className="feedbackbox" key={`${c.submitted_at}-${i}`}><div className="small muted">{c.class_name} • {new Date(c.submitted_at).toLocaleDateString('pt-BR')}</div>{c.helped_text&&<p><b>O que mais ajudou:</b> {c.helped_text}</p>}{c.improve_text&&<p><b>O que poderia melhorar:</b> {c.improve_text}</p>}</div>):<p className="muted">Nenhum comentário opcional registrado.</p>}
  </div>
 </Card>
}

export function AdminPerceptionCollectionSettings(){
 const [open,setOpen]=useState<boolean|null>(null)
 const [busy,setBusy]=useState(false)
 const [error,setError]=useState('')

 useEffect(()=>{
  let active=true
  isPerceptionOpen()
   .then(v=>{if(active)setOpen(v)})
   .catch(e=>{if(active)setError(e instanceof Error?e.message:'Não foi possível verificar a coleta.')})
  return()=>{active=false}
 },[])

 async function toggle(){
  if(open===null)return
  setBusy(true);setError('')
  try{setOpen(await setPerceptionOpen(!open))}
  catch(e){setError(e instanceof Error?e.message:'Não foi possível alterar a coleta.')}
  finally{setBusy(false)}
 }

 return <Card><h3>Avalie o PontoChat</h3><p className="muted">Defina no backend se novos estudantes podem responder ao questionário.</p>
  {error&&<div className="notice danger-note" role="alert" aria-live="assertive"><b>Erro:</b> {error}</div>}
  <Button variant={open?'success':'light'} disabled={busy||open===null} onClick={()=>void toggle()}>{busy?'Atualizando...':open?'Coleta aberta':'Coleta fechada'}</Button>
  <p className="small muted">Estudantes que já responderam continuam podendo revisar a própria resposta.</p>
 </Card>
}

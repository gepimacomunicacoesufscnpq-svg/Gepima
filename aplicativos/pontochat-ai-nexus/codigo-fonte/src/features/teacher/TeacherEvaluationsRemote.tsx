import { useEffect,useState } from 'react'
import { Badge } from '../../components/ui/Badge'
import { Card } from '../../components/ui/Card'
import { MetricCard } from '../../components/ui/MetricCard'
import { PageHeader } from '../../components/ui/PageHeader'
import { PERCEPTION } from '../../data/mockData'
import { getTeacherPerceptionReport } from '../../services/domain/perception.service'
import type { PerceptionAggregateReport } from '../../types/domain'

export function TeacherEvaluationsRemote(){
 const [data,setData]=useState<PerceptionAggregateReport|null>(null)
 const [loading,setLoading]=useState(true)
 const [error,setError]=useState('')

 useEffect(()=>{
  let active=true
  getTeacherPerceptionReport()
   .then(r=>{if(active)setData(r)})
   .catch(e=>{if(active)setError(e instanceof Error?e.message:'Não foi possível carregar as avaliações.')})
   .finally(()=>{if(active)setLoading(false)})
  return()=>{active=false}
 },[])

 if(loading)return <div className="lockbox"><h3>Carregando resultados agregados...</h3></div>
 if(!data)return <div className="notice danger-note">{error}</div>

 return <><PageHeader eyebrow="Avaliação do app" title="Avalie o PontoChat" subtitle="Resultados agregados dos estudantes vinculados às suas turmas. Respostas abertas individuais não são exibidas ao professor."/>
  <div className="grid3">
   <MetricCard icon="star" label="Média geral" value={data.overall_average===null?'—':`${Number(data.overall_average).toFixed(1)}/5`} sub={`${data.respondent_count} resposta(s)`}/>
   <MetricCard icon="users" label="Respondentes" value={String(data.respondent_count)} sub={`${data.response_rate}% dos estudantes`}/>
   <MetricCard icon="diagnostics" label="Itens" value={String(PERCEPTION.length)} sub="escala 1–5"/>
  </div>

  <Card className="section-gap"><div className="row wrap"><h3>Médias por item</h3><Badge tone="gray">agregado</Badge></div>
   {PERCEPTION.map((q,i)=>{
    const value=data.items.find(x=>x.index===i+1)?.average
    const n=value===null||value===undefined?null:Number(value)
    return <div className="rating-row teacher-rating" key={q}><span>{q}</span><div className="bar"><div style={{width:`${n===null?0:n/5*100}%`}}/></div><b>{n===null?'—':n.toFixed(1)}</b></div>
   })}
  </Card>

  <Card className="section-gap"><h3>Participação por turma</h3>
   <div className="tablewrap" tabIndex={0} role="region" aria-label="Tabela com rolagem horizontal"><table className="table"><thead><tr><th>Turma</th><th>Estudantes</th><th>Respondentes</th><th>Taxa de resposta</th><th>Média</th></tr></thead><tbody>
    {data.classes.map(c=><tr key={c.class_id}><td><b>{c.class_name}</b></td><td>{c.student_count}</td><td>{c.respondent_count}</td><td>{c.response_rate??0}%</td><td>{c.average===null?'—':Number(c.average).toFixed(1)}</td></tr>)}
   </tbody></table></div>
  </Card>
  <div className="notice info-note"><b>Privacidade:</b> este painel não disponibiliza respostas abertas individuais nem identifica estudantes respondentes.</div>
 </>
}

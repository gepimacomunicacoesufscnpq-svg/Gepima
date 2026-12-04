import { useEffect,useMemo,useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Badge } from '../../components/ui/Badge'
import { Button } from '../../components/ui/Button'
import { Card } from '../../components/ui/Card'
import { Icon } from '../../components/ui/Icon'
import { MetricCard } from '../../components/ui/MetricCard'
import { PageHeader } from '../../components/ui/PageHeader'
import { loadTeacherDashboard } from '../../services/domain/teacherDashboard.service'
import { setFinalRelease } from '../../services/domain/diagnostics.service'
import type { TeacherDashboardData,TeacherDashboardDifficulty,TeacherDashboardSkillRow } from '../../types/domain'

export function TeacherDashboardRemote(){
 const nav=useNavigate()
 const [data,setData]=useState<TeacherDashboardData|null>(null)
 const [loading,setLoading]=useState(true)
 const [error,setError]=useState('')
 const [selectedClass,setSelectedClass]=useState('all')
 const [releaseBusy,setReleaseBusy]=useState('')

 async function reload(){
  setLoading(true);setError('')
  try{setData(await loadTeacherDashboard())}
  catch(e){setError(e instanceof Error?e.message:'Não foi possível carregar o Dashboard do professor.')}
  finally{setLoading(false)}
 }

 useEffect(()=>{void reload()},[])

 const selectedSkillRows:TeacherDashboardSkillRow[]=useMemo(()=>{
  if(!data)return []
  return selectedClass==='all'?data.skillRows:(data.skillRowsByClass[selectedClass]||[])
 },[data,selectedClass])

 const selectedDifficulties:TeacherDashboardDifficulty[]=useMemo(()=>{
  if(!data)return []
  return selectedClass==='all'?data.difficulties:(data.difficultiesByClass[selectedClass]||[])
 },[data,selectedClass])

 async function toggleFinal(classId:string,released:boolean){
  if(!data?.finalSetId)return
  setReleaseBusy(classId);setError('')
  try{
   await setFinalRelease(classId,data.finalSetId,!released)
   await reload()
  }catch(e){setError(e instanceof Error?e.message:'Não foi possível alterar a liberação do Final.')}
  finally{setReleaseBusy('')}
 }

 if(loading)return <><PageHeader eyebrow="Painel docente" title="Dashboard do Professor" subtitle="Acompanhamento agregado das suas turmas, respeitando os vínculos e as políticas RLS."/><div className="lockbox"><h3>Carregando turmas e evidências...</h3></div></>
 if(!data)return <><PageHeader eyebrow="Painel docente" title="Dashboard do Professor" subtitle="Acompanhamento agregado das suas turmas, respeitando os vínculos e as políticas RLS."/><div className="notice danger-note">{error}</div></>

 return <><PageHeader eyebrow="Painel docente" title="Dashboard do Professor" subtitle="Conclusão, diagnósticos, habilidades, revisão após feedback e recursos das turmas sob sua responsabilidade." right={<Badge tone="gray"><Icon name="lock"/> Escopo RLS</Badge>}/>
  {error&&<div className="notice danger-note" role="alert" aria-live="assertive"><b>Erro:</b> {error}</div>}

  <div className="grid4">
   <MetricCard icon="cap" label="Turmas" value={String(data.classes.length)} sub="vínculos docentes ativos"/>
   <MetricCard icon="users" label="Alunos" value={String(data.totalStudents)} sub="nas suas turmas"/>
   <MetricCard icon="chart" label="Conclusão" value={`${data.completionPercent}%`} sub="marcos atualmente disponíveis"/>
   <MetricCard icon="pen" label="Revisão após feedback" value={data.revisionAfterFeedbackPercent===null?'—':`${data.revisionAfterFeedbackPercent}%`} sub="Tentativa 2 após feedback"/>
  </div>

  <div className="grid2 section-gap">
   <Card>
    <div className="kicker">Inicial × Final</div>
    <h3 style={{margin:'5px 0'}}>Médias das suas turmas</h3>
    <div className="grid2 compact-top">
     <MetricCard icon="diagnostics" label="Diagnóstico Inicial" value={data.initialAverage===null?'—':`${data.initialAverage}%`} sub="média dos concluídos"/>
     <MetricCard icon="chart" label="Diagnóstico Final" value={data.finalAverage===null?'—':`${data.finalAverage}%`} sub="média dos concluídos"/>
    </div>
   </Card>
   <Card>
    <div className="row wrap"><div><div className="kicker">Recursos docentes</div><h3 style={{margin:'5px 0'}}>PontoCast e cenários</h3></div></div>
    <div className="grid2 compact-top">
     <MetricCard icon="play" label="Meus PontoCasts" value={String(data.pontoCast.total)} sub={`${data.pontoCast.published} publicado(s) • ${data.pontoCast.drafts} rascunho(s)`}/>
     <MetricCard icon="message" label="Meus cenários" value={String(data.scenarios.total)} sub={`${data.scenarios.published} publicado(s) • ${data.scenarios.drafts} rascunho(s)`}/>
    </div>
    <div className="row wrap">
     <Button variant="light" onClick={()=>nav('/teacher/pontocast')}><Icon name="play"/> Gerenciar PontoCast</Button>
     <Button variant="light" onClick={()=>nav('/teacher/scenarios')}><Icon name="message"/> Gerenciar cenários</Button>
    </div>
   </Card>
  </div>

  <Card className="section-gap">
   <div className="row wrap"><div><div className="kicker">Turmas</div><h3 style={{margin:'5px 0'}}>Conclusão e liberação do Final</h3></div><span className="small muted">Conclusão usa apenas marcos disponíveis em cada turma.</span></div>
   <div className="tablewrap" tabIndex={0} role="region" aria-label="Tabela com rolagem horizontal"><table className="table">
    <thead><tr><th>Turma</th><th>Alunos</th><th>Conclusão</th><th>Inicial</th><th>Final</th><th>Inicial × Final</th><th>Revisão após feedback</th><th>Liberação</th></tr></thead>
    <tbody>{data.classes.map(row=><tr key={row.classId}>
     <td><b>{row.className}</b></td>
     <td>{row.students}</td>
     <td>{row.completionPercent}%</td>
     <td>{row.initialCompletionPercent}% concluído<br/><span className="small muted">{row.initialAverage===null?'média —':`média ${row.initialAverage}%`}</span></td>
     <td>{row.finalCompletionPercent}% concluído<br/><span className="small muted">{row.finalAverage===null?'média —':`média ${row.finalAverage}%`}</span></td>
     <td>{evolution(row.initialAverage,row.finalAverage)}</td>
     <td>{row.revisionAfterFeedbackPercent===null?'—':`${row.revisionAfterFeedbackPercent}%`}</td>
     <td><Button variant={row.finalReleased?'light':'primary'} disabled={releaseBusy===row.classId||!data.finalSetId} onClick={()=>void toggleFinal(row.classId,row.finalReleased)}><Icon name={row.finalReleased?'lock':'unlock'}/> {releaseBusy===row.classId?'Atualizando...':row.finalReleased?'Bloquear Final':'Liberar Final'}</Button></td>
    </tr>)}</tbody>
   </table></div>
  </Card>

  <Card className="section-gap">
   <div className="row wrap"><div><div className="kicker">Análise por habilidade</div><h3 style={{margin:'5px 0'}}>Resultados da turma</h3></div>
    <select className="input" aria-label="Selecionar turma para análise por habilidade" style={{maxWidth:260}} value={selectedClass} onChange={e=>setSelectedClass(e.target.value)}>
     <option value="all">Todas as minhas turmas</option>
     {data.classes.map(c=><option key={c.classId} value={c.classId}>{c.className}</option>)}
    </select>
   </div>
   <p className="muted">Percentuais agregados das respostas visíveis ao professor pela RLS. Não há ranking de alunos.</p>
   <div className="tablewrap" tabIndex={0} role="region" aria-label="Tabela com rolagem horizontal"><table className="table">
    <thead><tr><th>Habilidade</th><th>Inicial</th><th>Final</th><th>Respostas</th><th>Erros</th></tr></thead>
    <tbody>{selectedSkillRows.map(row=><tr key={row.code}>
     <td><b>{row.label}</b></td>
     <td>{row.initialPercentage===null?'—':`${row.initialPercentage}%`}<br/><span className="small muted">{row.initialCorrect}/{row.initialTotal} acertos</span></td>
     <td>{row.finalPercentage===null?'—':`${row.finalPercentage}%`}<br/><span className="small muted">{row.finalCorrect}/{row.finalTotal} acertos</span></td>
     <td>{row.responses}</td>
     <td>{row.responses?`${row.errors} (${row.errorPercentage}%)`:'—'}</td>
    </tr>)}</tbody>
   </table></div>
  </Card>

  <div className="grid2 section-gap">
   <Card>
    <div className="kicker">Dificuldades mais frequentes</div>
    <h3 style={{margin:'5px 0'}}>Maior incidência de erro</h3>
    <p className="muted">São habilidades agregadas, não rótulos individuais de estudantes.</p>
    {selectedDifficulties.length?selectedDifficulties.map((d,i)=><div className="feedbackbox" key={d.code}><b>{i+1}. {d.label}</b><br/>{d.errors} erro(s) em {d.responses} resposta(s) • {d.errorPercentage}% de incidência</div>):<p className="muted">Ainda não há respostas incorretas suficientes para destacar dificuldades frequentes.</p>}
   </Card>
   <Card>
    <div className="kicker">Leitura pedagógica</div>
    <h3 style={{margin:'5px 0'}}>Como interpretar este painel</h3>
    <p className="muted">A conclusão acompanha etapas disponíveis; Inicial × Final mostra médias dos diagnósticos concluídos; dificuldades indicam habilidades com maior incidência de respostas incorretas; revisão após feedback mede quantas tentativas avançaram para uma segunda versão.</p>
    <div className="notice info-note"><b>RLS ativa</b><br/>O serviço começa pelas turmas em que você é professor e limita todas as consultas de estudantes a esses `class_id`.</div>
   </Card>
  </div>
 </>
}

function evolution(initial:number|null,final:number|null){
 if(initial===null||final===null)return '—'
 const delta=final-initial
 return `${initial}% → ${final}% (${delta>=0?'+':''}${delta} p.p.)`
}

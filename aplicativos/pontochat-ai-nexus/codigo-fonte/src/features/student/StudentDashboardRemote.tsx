import { useEffect,useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Badge } from '../../components/ui/Badge'
import { Button } from '../../components/ui/Button'
import { Card } from '../../components/ui/Card'
import { Icon } from '../../components/ui/Icon'
import { MetricCard } from '../../components/ui/MetricCard'
import { Input } from '../../components/ui/Input'
import { loadStudentDashboard } from '../../services/domain/studentDashboard.service'
import { joinClassByCode, listOwnActiveStudentClasses, resolveCurrentStudentClassId, setCurrentStudentClass } from '../../services/domain/classes.service'
import type { DbClass, StudentDashboardData } from '../../types/domain'
import { StudentPrivacyPanel } from './StudentPrivacyPanel'

function JoinClassCard({onChanged}:{onChanged:()=>void}){
 const [classes,setClasses]=useState<DbClass[]>([])
 const [currentId,setCurrentId]=useState<string|null>(null)
 const [code,setCode]=useState('')
 const [busy,setBusy]=useState(false)
 const [msg,setMsg]=useState('')
 const [err,setErr]=useState('')
 async function reload(){try{const [list,cid]=await Promise.all([listOwnActiveStudentClasses(),resolveCurrentStudentClassId()]);setClasses(list);setCurrentId(cid)}catch{/* leitura opcional */}}
 useEffect(()=>{void reload()},[])
 async function submit(){
  setErr('');setMsg('')
  if(!code.trim()){setErr('Informe o código da turma.');return}
  setBusy(true)
  try{const c=await joinClassByCode(code);setCode('');setMsg(`Você entrou na turma ${c.name} (${c.code||'—'}).`);await reload();onChanged()}
  catch(e){setErr(e instanceof Error?e.message:'Não foi possível entrar na turma.')}
  finally{setBusy(false)}
 }
 async function pick(classId:string){
  setErr('');setMsg('')
  if(!classId||classId===currentId)return
  const ok=await setCurrentStudentClass(classId)
  if(!ok){setErr('Não foi possível definir a turma atual.');return}
  await reload();onChanged()
 }
 return <Card className="section-gap"><div className="kicker">Turmas</div><h3 style={{margin:'5px 0'}}>Entrar em uma turma</h3>
  <div className="row wrap"><Input aria-label="Código da turma" placeholder="Código da turma (ex.: PC-A1B2C3)" value={code} onChange={e=>setCode(e.target.value)}/><Button disabled={busy} onClick={()=>void submit()}><Icon name="cap"/> {busy?'Entrando...':'Entrar'}</Button></div>
  {msg&&<div className="notice info-note" role="status" aria-live="polite">{msg}</div>}
  {err&&<div className="notice danger-note" role="alert" aria-live="assertive">{err}</div>}
  {classes.length>0&&<div className="compact-top"><div className="kicker">Minhas turmas</div>
   {classes.map(c=><p key={c.id} className="small"><b>{c.name}</b>{c.code?` • Código: ${c.code}`:''}{c.id===currentId?' • Turma atual':''}</p>)}
   {classes.length>1&&<div className="row wrap">
    <label className="small" htmlFor="current-class-select">Turma atual</label>
    <select id="current-class-select" className="input" value={currentId||''} onChange={e=>void pick(e.target.value)}>
     <option value="">Selecione a turma atual</option>
     {classes.map(c=><option key={c.id} value={c.id}>{c.name}</option>)}
    </select>
   </div>}
   {classes.length>1&&!currentId&&<div className="notice info-note" role="status" aria-live="polite">Selecione a sua turma atual para ver seus dados pedagógicos.</div>}
  </div>}
 </Card>
}

export function StudentDashboardRemote(){
 const nav=useNavigate()
 const [data,setData]=useState<StudentDashboardData|null>(null)
 const [loading,setLoading]=useState(true)
 const [error,setError]=useState('')
 const [needsClass,setNeedsClass]=useState(false)
 const [reloadKey,setReloadKey]=useState(0)

 useEffect(()=>{
  let active=true
  async function load(){
   setLoading(true);setError('')
   try{
    const [list,cid]=await Promise.all([listOwnActiveStudentClasses(),resolveCurrentStudentClassId()])
    if(active&&list.length>1&&!cid){setNeedsClass(true);setData(null);return}
    if(active)setNeedsClass(false)
    const result=await loadStudentDashboard()
    if(active)setData(result)
   }catch(e){
    if(active)setError(e instanceof Error?e.message:'Não foi possível carregar o Dashboard.')
   }finally{
    if(active)setLoading(false)
   }
  }
  void load()
  return()=>{active=false}
 },[reloadKey])

 if(loading)return <><Hero onSimulator={()=>nav('/student/simulator')} onPontoCast={()=>nav('/student/pontocast')}/><div className="lockbox"><h3>Carregando seu percurso...</h3><p className="muted">Consolidando diagnósticos, práticas e conteúdos.</p></div></>
 if(needsClass)return <><Hero onSimulator={()=>nav('/student/simulator')} onPontoCast={()=>nav('/student/pontocast')}/><JoinClassCard onChanged={()=>setReloadKey(k=>k+1)}/></>
 if(!data)return <><Hero onSimulator={()=>nav('/student/simulator')} onPontoCast={()=>nav('/student/pontocast')}/><div className="notice danger-note">{error}</div></>


 const initialScore=data.initialAttempt?.score
 const finalScore=data.finalAttempt?.score

 return <>
  <Hero onSimulator={()=>nav('/student/simulator')} onPontoCast={()=>nav('/student/pontocast')}/>
   {error&&<div className="notice danger-note" role="alert" aria-live="assertive"><b>Erro:</b> {error}</div>}
   <JoinClassCard onChanged={()=>setReloadKey(k=>k+1)}/>

  <div className="grid4 quick">
   <MetricCard icon="chart" label="Progresso do percurso" value={`${data.progressPercent}%`} sub={`${Object.values(data.progressMilestones).filter(Boolean).length}/4 marcos concluídos`}/>
   <MetricCard icon="diagnostics" label="Diagnóstico Inicial" value={initialScore!=null?`${Number(initialScore).toFixed(0)}%`:'—'} sub={initialScore!=null?'Concluído':'Pendente'}/>
   <MetricCard icon={data.finalReleased?'unlock':'lock'} label="Diagnóstico Final" value={finalScore!=null?`${Number(finalScore).toFixed(0)}%`:data.finalReleased?'Liberado':'Bloqueado'} sub={finalScore!=null?'Concluído':data.finalReleased?'Disponível':'Aguardando professor'}/>
   <MetricCard icon="message" label="Cenários realizados" value={String(data.uniqueScenarios)} sub={`${data.completedScenarios} tentativa(s) concluída(s)`}/>
  </div>

  <div className="grid2 section-gap">
   <Card>
    <div className="row wrap"><div><div className="kicker">Próxima ação</div><h3 style={{margin:'5px 0'}}>{data.nextAction.title}</h3></div><Icon name="check"/></div>
    <p className="muted">{data.nextAction.description}</p>
    <Button onClick={()=>nav(data.nextAction.route)}>{data.nextAction.actionLabel}</Button>
   </Card>
   <Card>
    <div className="row wrap"><div><div className="kicker">Produção e revisão</div><h3 style={{margin:'5px 0'}}>Prática registrada</h3></div><Icon name="pen"/></div>
    <div className="grid2 compact-top">
     <MetricCard icon="message" label="Tentativas" value={String(data.scenarioAttempts)} sub="iniciadas"/>
     <MetricCard icon="pen" label="Revisões" value={String(data.revisions)} sub="Tentativa 2 registrada"/>
    </div>
   </Card>
  </div>

  <Card className="section-gap">
   <div className="row wrap"><div><div className="kicker">Habilidades</div><h3 style={{margin:'5px 0'}}>Seu percurso nas 10 habilidades</h3></div><Badge tone="gray">sem ranking</Badge></div>
   <p className="muted">A ordem é pedagógica e fixa. Os percentuais vêm dos seus próprios diagnósticos; “práticas” e “revisões” mostram apenas seus registros no Simulador.</p>
   <div className="tablewrap" tabIndex={0} role="region" aria-label="Tabela com rolagem horizontal">
    <table className="table">
     <thead><tr><th>Habilidade</th><th>Inicial</th><th>Final</th><th>Práticas</th><th>Revisões</th></tr></thead>
     <tbody>{data.skillRows.map(row=><tr key={row.code}>
      <td><b>{row.label}</b></td>
      <td>{row.initialPercentage!==null?`${row.initialPercentage}%`:'—'}</td>
      <td>{row.finalPercentage!==null?`${row.finalPercentage}%`:'—'}</td>
      <td>{row.practiceCount}</td>
      <td>{row.revisionCount}</td>
     </tr>)}</tbody>
    </table>
   </div>
  </Card>

  <div className="grid2 section-gap">
   <Card>
    <div className="kicker">Conteúdo recomendado</div>
    {data.recommendation?<>
     <div className="row wrap"><h3 style={{margin:'5px 0'}}>{data.recommendation.skillLabel}</h3><Badge>{data.recommendation.skillLabel}</Badge></div>
     <p className="muted">{data.recommendation.reason}</p>
     {data.recommendation.video&&<div className="feedbackbox"><b>PontoCast</b><br/>{data.recommendation.video.title}</div>}
     {data.recommendation.scenario&&<div className="feedbackbox"><b>Simulador</b><br/>{data.recommendation.scenario.title}</div>}
     <div className="row wrap">
      {data.recommendation.video&&<Button variant="light" onClick={()=>nav(`/student/pontocast?skill=${encodeURIComponent(data.recommendation!.skillCode)}`)}><Icon name="play"/> Rever no PontoCast</Button>}
      {data.recommendation.scenario&&<Button onClick={()=>nav(`/student/simulator?skill=${encodeURIComponent(data.recommendation!.skillCode)}`)}><Icon name="message"/> Praticar</Button>}
     </div>
    </>:<p className="muted">Ainda não há conteúdo publicado suficiente para gerar uma recomendação.</p>}
   </Card>

   <Card>
    <div className="kicker">Progresso</div>
    <h3 style={{margin:'5px 0'}}>Marcos do percurso</h3>
    <Milestone done={data.progressMilestones.initial} label="Diagnóstico Inicial concluído"/>
    <Milestone done={data.progressMilestones.scenario} label="Ao menos um cenário concluído"/>
    <Milestone done={data.progressMilestones.revision} label="Ao menos uma revisão realizada"/>
    <Milestone done={data.progressMilestones.final} label="Diagnóstico Final concluído"/>
    <div className="notice info-note"><b>{data.progressPercent}% do percurso-base</b><br/>Este percentual representa etapas pessoais concluídas. Não compara você com outros estudantes.</div>
   </Card>
  </div>
  <StudentPrivacyPanel/>
 </>
}

function Hero({onSimulator,onPontoCast}:{onSimulator:()=>void;onPontoCast:()=>void}){
 return <section className="hero"><div className="hero-grid"><div><Badge className="hero-badge"><Icon name="message"/> PontoChat Nexo Premium V6.21 FINAL</Badge><h1>Pontuar é construir sentido.</h1><p>Analise mensagens, experimente reescritas, compreenda efeitos de sentido e acompanhe seu próprio percurso formativo.</p><div className="row wrap hero-actions"><Button variant="light" onClick={onSimulator}><Icon name="message"/> Abrir simulador</Button><Button variant="orange" onClick={onPontoCast}><Icon name="play"/> Assistir ao PontoCast</Button></div></div>
  <div className="preview-phone"><div className="phone-head"><b>Nina IA • PontoChat</b><br/><span>ambiente pedagógico seguro</span></div><div className="chatbg"><div className="bubble left"><b>Aluno</b><br/>professor posso entregar amanhã não consegui terminar</div><div className="bubble ai"><b>Nina IA</b><br/>O início parece ter um vocativo. Que sinal ajuda a separar “Professor” do restante da mensagem?</div><div className="bubble right">Professor, posso entregar amanhã? Não consegui terminar.</div></div></div>
 </div></section>
}

function Milestone({done,label}:{done:boolean;label:string}){
 return <div className="row" style={{justifyContent:'flex-start',margin:'10px 0'}}><Badge tone={done?'green':'gray'}><Icon name={done?'check':'lock'}/> {done?'Concluído':'Pendente'}</Badge><span>{label}</span></div>
}

import { useEffect,useMemo,useState } from 'react'
import { Badge } from '../../components/ui/Badge'
import { Button } from '../../components/ui/Button'
import { Card } from '../../components/ui/Card'
import { Icon } from '../../components/ui/Icon'
import { Input } from '../../components/ui/Input'
import { createOwnTeacherClass } from '../../services/domain/classes.service'
import { MetricCard } from '../../components/ui/MetricCard'
import { PageHeader } from '../../components/ui/PageHeader'
import { loadTeacherDiagnosticOverview,setFinalRelease,type TeacherDiagnosticOverview } from '../../services/domain/diagnostics.service'
import { avg } from '../../data/helpers'

function useOverview(){
 const [data,setData]=useState<TeacherDiagnosticOverview|null>(null)
 const [loading,setLoading]=useState(true)
 const [error,setError]=useState('')
 async function reload(){setLoading(true);setError('');try{setData(await loadTeacherDiagnosticOverview())}catch(e){setError(e instanceof Error?e.message:'Não foi possível carregar os dados.')}finally{setLoading(false)}}
 useEffect(()=>{void reload()},[])
 return {data,loading,error,reload}
}

function ReleaseControl({classId,data,reload}:{classId:string;data:TeacherDiagnosticOverview;reload:()=>Promise<void>}){
 const [busy,setBusy]=useState(false)
 const c=data.classes.find(x=>x.id===classId)
 const final=data.sets.find(s=>s.kind==='final')
 if(!c||!final)return null
 const release=data.releases.find(r=>r.class_id===classId&&r.diagnostic_set_id===final.id)
 const released=Boolean(release?.active)
 const studentIds=data.memberships.filter(m=>m.class_id===classId&&m.membership_role==='student').map(m=>m.user_id)
 const finals=data.attempts.filter(a=>a.class_id===classId&&a.diagnostic_set_id===final.id&&a.status==='submitted').length
 async function toggle(){setBusy(true);try{await setFinalRelease(classId,final!.id,!released);await reload()}finally{setBusy(false)}}
 return <div className="class-release-row"><div><b>{c.name}</b><div className="small muted">{studentIds.length} aluno(s) • {finals} diagnóstico(s) final(is) concluído(s)</div></div><Button disabled={busy} onClick={()=>void toggle()} variant={released?'light':'primary'}><Icon name={released?'lock':'unlock'}/> {busy?'Atualizando...':released?'Bloquear diagnóstico final':'Liberar diagnóstico final'}</Button></div>
}

export function TeacherDiagnosticsHome(){
 const {data,loading,error,reload}=useOverview()
 if(loading)return <><PageHeader eyebrow="Painel docente" title="Acompanhamento das turmas" subtitle="Libere o Diagnóstico Final, acompanhe resultados e observe a evolução inicial × final."/><div className="lockbox"><h3>Carregando...</h3></div></>
 if(!data)return <div className="notice danger-note">{error}</div>
 const studentIds=data.memberships.filter(m=>m.membership_role==='student').map(m=>m.user_id)
 const initialSet=data.sets.find(s=>s.kind==='initial'),finalSet=data.sets.find(s=>s.kind==='final')
 const initial=data.attempts.filter(a=>a.diagnostic_set_id===initialSet?.id&&a.status==='submitted'&&a.score!==null).map(a=>Number(a.score))
 const finals=data.attempts.filter(a=>a.diagnostic_set_id===finalSet?.id&&a.status==='submitted'&&a.score!==null).map(a=>Number(a.score))
 return <><PageHeader eyebrow="Painel docente" title="Acompanhamento das turmas" subtitle="Libere o Diagnóstico Final, acompanhe resultados e observe a evolução inicial × final."/>
 {error&&<div className="notice danger-note" role="alert" aria-live="assertive"><b>Erro:</b> {error}</div>}
 <div className="grid4"><MetricCard icon="cap" label="Turmas" value={String(data.classes.length)} sub="vinculadas"/><MetricCard icon="users" label="Alunos" value={String(studentIds.length)} sub="ativos"/><MetricCard icon="diagnostics" label="Média inicial" value={initial.length?`${Math.round(avg(initial))}%`:'—'} sub="diagnósticos concluídos"/><MetricCard icon="chart" label="Média final" value={finals.length?`${Math.round(avg(finals))}%`:'—'} sub="diagnósticos concluídos"/></div>
 <Card className="section-gap"><div className="row wrap"><div><div className="kicker">Controle docente</div><h3 style={{margin:'5px 0'}}>Liberação do Diagnóstico Final</h3></div></div>{data.classes.map(c=><ReleaseControl key={c.id} classId={c.id} data={data} reload={reload}/>)}</Card></>
}

function CreateClassCard({reload}:{reload:()=>Promise<void>}){
 const [name,setName]=useState('')
 const [period,setPeriod]=useState('')
 const [busy,setBusy]=useState(false)
 const [msg,setMsg]=useState('')
 const [err,setErr]=useState('')
 async function submit(){
  setErr('');setMsg('')
  if(!name.trim()){setErr('Informe o nome da turma.');return}
  setBusy(true)
  try{const c=await createOwnTeacherClass(name,period);setName('');setPeriod('');setMsg(`Turma criada. Código: ${c.code||'—'}`);await reload()}
  catch(e){setErr(e instanceof Error?e.message:'Não foi possível criar a turma.')}
  finally{setBusy(false)}
 }
 return <Card className="section-gap"><div className="kicker">Minhas turmas</div><h3 style={{margin:'5px 0'}}>Criar turma</h3>
  <div className="row wrap"><Input aria-label="Nome da turma" placeholder="Nome da turma" value={name} onChange={e=>setName(e.target.value)}/><Input aria-label="Período acadêmico (opcional)" placeholder="Período acadêmico (opcional)" value={period} onChange={e=>setPeriod(e.target.value)}/><Button disabled={busy} onClick={()=>void submit()}><Icon name="cap"/> {busy?'Criando...':'Criar turma'}</Button></div>
  {msg&&<div className="notice info-note" role="status" aria-live="polite">{msg}</div>}
  {err&&<div className="notice danger-note" role="alert" aria-live="assertive">{err}</div>}
 </Card>
}

function ClassCodeRow({code}:{code:string|null}){
 const [copied,setCopied]=useState(false)
 if(!code)return null
 async function copy(){
  try{await navigator.clipboard?.writeText(code!);setCopied(true)}catch{setCopied(false)}
 }
 return <div className="row wrap"><span className="small">Código da turma: <b>{code}</b></span><Button variant="light" onClick={()=>void copy()}>{copied?'Código copiado':'Copiar código'}</Button></div>
}

export function TeacherDiagnosticClasses(){
 const {data,loading,error,reload}=useOverview()
 return <><PageHeader eyebrow="Turmas" title="Minhas turmas" subtitle="Controle a liberação do Diagnóstico Final e acompanhe os alunos vinculados."/>
 {error&&<div className="notice danger-note" role="alert" aria-live="assertive"><b>Erro:</b> {error}</div>}
 <CreateClassCard reload={reload}/>
 {loading?<div className="lockbox"><h3>Carregando...</h3></div>:data?.classes.map(c=>{
  const final=data.sets.find(s=>s.kind==='final')
  const released=Boolean(data.releases.find(r=>r.class_id===c.id&&r.diagnostic_set_id===final?.id)?.active)
  const n=data.memberships.filter(m=>m.class_id===c.id&&m.membership_role==='student').length
  return <Card className="class-card" key={c.id}><div className="row wrap"><div><h3 className="no-margin">{c.name}</h3><p className="muted">{n} estudante(s)</p></div><Badge tone={released?'green':'gray'}>{released?'Final liberado':'Final bloqueado'}</Badge></div><ClassCodeRow code={c.code}/><ReleaseControl classId={c.id} data={data} reload={reload}/></Card>
 })}</>
}

export function TeacherDiagnosticResults(){
 const {data,loading,error}=useOverview()
 if(loading)return <><PageHeader eyebrow="Resultados" title="Diagnósticos" subtitle="Acompanhe desempenho e evolução por estudante nas turmas vinculadas."/><div className="lockbox"><h3>Carregando...</h3></div></>
 if(!data)return <div className="notice danger-note">{error}</div>
 const initial=data.sets.find(s=>s.kind==='initial'),final=data.sets.find(s=>s.kind==='final')
 const students=data.memberships.filter(m=>m.membership_role==='student').map(m=>({
  membership:m,
  profile:data.profiles.find(p=>p.id===m.user_id),
  class:data.classes.find(c=>c.id===m.class_id)
 }))
 return <><PageHeader eyebrow="Resultados" title="Diagnósticos" subtitle="Acompanhe desempenho e evolução por estudante nas turmas vinculadas."/>
 {error&&<div className="notice danger-note" role="alert" aria-live="assertive"><b>Erro:</b> {error}</div>}
 <div className="tablewrap" tabIndex={0} role="region" aria-label="Tabela com rolagem horizontal"><table className="table"><thead><tr><th>Aluno</th><th>Turma</th><th>Inicial</th><th>Final</th><th>Evolução</th><th>Status final</th></tr></thead><tbody>{students.map(s=>{
  const a=data.attempts.find(x=>x.student_id===s.membership.user_id&&x.class_id===s.membership.class_id&&x.diagnostic_set_id===initial?.id&&x.status==='submitted')
  const b=data.attempts.find(x=>x.student_id===s.membership.user_id&&x.class_id===s.membership.class_id&&x.diagnostic_set_id===final?.id&&x.status==='submitted')
  const e=a?.score!=null&&b?.score!=null?Number(b.score)-Number(a.score):null
  const rel=data.releases.find(r=>r.class_id===s.membership.class_id&&r.diagnostic_set_id===final?.id)
  return <tr key={`${s.membership.class_id}:${s.membership.user_id}`}><td><b>{s.profile?.full_name||'Aluno'}</b></td><td>{s.class?.name||'—'}</td><td>{a?.score!=null?`${Number(a.score).toFixed(0)}%`:'—'}</td><td>{b?.score!=null?`${Number(b.score).toFixed(0)}%`:'—'}</td><td>{e===null?'—':`${e>=0?'+':''}${e.toFixed(0)} p.p.`}</td><td><Badge tone={rel?.active?'green':'gray'}>{rel?.active?'Liberado':'Bloqueado'}</Badge></td></tr>
 })}</tbody></table></div>
 <Card className="section-gap"><div className="kicker">Matriz de habilidades</div><h3 style={{margin:'5px 0'}}>Desempenho agregado das turmas</h3><div className="grid4">{data.skillMatrix.map(r=><MetricCard key={r.code} icon="diagnostics" label={r.label} value={r.total?`${r.percentage}%`:'—'} sub={r.total?`${r.correct}/${r.total} acertos`:'sem respostas'}/>)}</div></Card>
 </>
}

import { useMemo } from 'react'
import { useLocalApp } from '../../app/LocalAppContext'
import { Badge } from '../../components/ui/Badge'
import { Button } from '../../components/ui/Button'
import { Card } from '../../components/ui/Card'
import { Icon } from '../../components/ui/Icon'
import { MetricCard } from '../../components/ui/MetricCard'
import { PageHeader } from '../../components/ui/PageHeader'
import { PERCEPTION } from '../../data/mockData'
import { avg } from '../../data/helpers'
import { PontoCastPage } from '../pontocast/PontoCastPage'
import { TeacherDiagnosticClasses,TeacherDiagnosticResults } from '../diagnostics/TeacherDiagnosticsRemote'
import { TeacherDashboardRemote } from './TeacherDashboardRemote'
import { TeacherEvaluationsRemote } from './TeacherEvaluationsRemote'

function useTeacherData(){
 const app=useLocalApp();const u=app.currentUser
 const classes=u?app.store.classes.filter(c=>c.teacherIds.includes(u.id)):[]
 const students=classes.flatMap(c=>app.store.users.filter(x=>x.role==='student'&&x.active&&x.classId===c.id))
 return {...app,classes,students}
}

function ReleaseRow({classId}:{classId:string}){
 const {store,toggleRelease}=useLocalApp();const c=store.classes.find(x=>x.id===classId);if(!c)return null
 const students=store.users.filter(u=>u.role==='student'&&u.active&&u.classId===c.id);const finals=students.filter(s=>!!store.attempts[`${s.id}::final`]).length;const released=!!store.releases[c.id]
 return <div className="class-release-row"><div><b>{c.name}</b><div className="small muted">{students.length} aluno(s) • {finals} diagnóstico(s) final(is) concluído(s)</div></div><Button onClick={()=>toggleRelease(c.id)} variant={released?'light':'primary'}><Icon name={released?'lock':'unlock'}/> {released?'Bloquear diagnóstico final':'Liberar diagnóstico final'}</Button></div>
}

function LegacyTeacherHome(){
 const {classes,students,store}=useTeacherData();const initial=students.map(s=>store.attempts[`${s.id}::initial`]?.score).filter((x):x is number=>Number.isFinite(x));const finals=students.map(s=>store.attempts[`${s.id}::final`]?.score).filter((x):x is number=>Number.isFinite(x))
 return <><PageHeader eyebrow="Painel docente" title="Acompanhamento das turmas" subtitle="Libere o Diagnóstico Final, acompanhe resultados e observe a evolução inicial × final."/><div className="grid4"><MetricCard icon="cap" label="Turmas" value={String(classes.length)} sub="vinculadas"/><MetricCard icon="users" label="Alunos" value={String(students.length)} sub="ativos"/><MetricCard icon="diagnostics" label="Média inicial" value={initial.length?`${Math.round(avg(initial))}%`:'—'} sub="diagnósticos concluídos"/><MetricCard icon="chart" label="Média final" value={finals.length?`${Math.round(avg(finals))}%`:'—'} sub="diagnósticos concluídos"/></div><Card className="section-gap"><div className="row wrap"><div><div className="kicker">Controle docente</div><h3 style={{margin:'5px 0'}}>Liberação do Diagnóstico Final</h3></div><Button><Icon name="users"/> Gerenciar turmas</Button></div>{classes.map(c=><ReleaseRow key={c.id} classId={c.id}/>)}</Card></>
}

function LegacyTeacherClasses(){
 const {classes,store}=useTeacherData()
 return <><PageHeader eyebrow="Turmas" title="Minhas turmas" subtitle="Controle a liberação do Diagnóstico Final e acompanhe os alunos vinculados."/>{classes.map(c=>{const n=store.users.filter(u=>u.role==='student'&&u.active&&u.classId===c.id).length;const released=!!store.releases[c.id];return <Card className="class-card" key={c.id}><div className="row wrap"><div><h3 className="no-margin">{c.name}</h3><p className="muted">{n} estudante(s)</p></div><Badge tone={released?'green':'gray'}>{released?'Final liberado':'Final bloqueado'}</Badge></div><ReleaseRow classId={c.id}/></Card>})}</>
}

function LegacyTeacherDiagnostics(){
 const {students,store,resetAttempts}=useTeacherData()
 return <><PageHeader eyebrow="Resultados" title="Diagnósticos" subtitle="Acompanhe desempenho e evolução por estudante nas turmas vinculadas."/><div className="tablewrap" tabIndex={0} role="region" aria-label="Tabela com rolagem horizontal"><table className="table"><thead><tr><th>Aluno</th><th>Turma</th><th>Inicial</th><th>Final</th><th>Evolução</th><th>Status final</th><th>Ação</th></tr></thead><tbody>{students.map(s=>{const c=store.classes.find(x=>x.id===s.classId),a=store.attempts[`${s.id}::initial`],b=store.attempts[`${s.id}::final`],e=a&&b?b.score-a.score:null;return <tr key={s.id}><td><b>{s.name}</b></td><td>{c?.name||'—'}</td><td>{a?`${a.score}%`:'—'}</td><td>{b?`${b.score}%`:'—'}</td><td>{e===null?'—':`${e>=0?'+':''}${e} p.p.`}</td><td><Badge tone={s.classId&&store.releases[s.classId]?'green':'gray'}>{s.classId&&store.releases[s.classId]?'Liberado':'Bloqueado'}</Badge></td><td><Button variant="light" onClick={()=>resetAttempts(s.id)}><Icon name="refresh"/> Reset</Button></td></tr>})}</tbody></table></div></>
}

export function TeacherPontoCast(){return <PontoCastPage role="teacher"/>}

function LegacyTeacherEvaluations(){
 const {students,store}=useTeacherData();const rows=students.map(s=>store.perception[s.id]).filter(Boolean);const overall=rows.length?avg(rows.map(x=>x.avg)):0
 return <><PageHeader eyebrow="Avaliação do app" title="Avalie o PontoChat" subtitle="Visão docente das respostas de percepção dos estudantes."/><div className="grid3"><MetricCard icon="star" label="Média geral" value={rows.length?`${overall.toFixed(1)}/5`:'—'} sub={`${rows.length} resposta(s)`}/><MetricCard icon="users" label="Respondentes" value={String(rows.length)} sub="estudantes"/><MetricCard icon="diagnostics" label="Itens" value={String(PERCEPTION.length)} sub="escala 1–5"/></div><Card className="section-gap"><h3>Médias por item</h3>{PERCEPTION.map((q,i)=>{const v=rows.length?avg(rows.map(x=>x.values[i])):0;return <div className="rating-row teacher-rating" key={q}><span>{q}</span><div className="bar"><div style={{width:`${v/5*100}%`}}/></div><b>{rows.length?v.toFixed(1):'—'}</b></div>})}</Card></>
}

export function TeacherHome(){return <TeacherDashboardRemote/>}
export function TeacherClasses(){return <TeacherDiagnosticClasses/>}
export function TeacherDiagnostics(){return <TeacherDiagnosticResults/>}

export function TeacherEvaluations(){return <TeacherEvaluationsRemote/>}

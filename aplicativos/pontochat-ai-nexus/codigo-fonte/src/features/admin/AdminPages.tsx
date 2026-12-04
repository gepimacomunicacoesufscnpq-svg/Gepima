import { FormEvent, useState } from 'react'
import { useLocalApp } from '../../app/LocalAppContext'
import { Badge } from '../../components/ui/Badge'
import { Button } from '../../components/ui/Button'
import { Card } from '../../components/ui/Card'
import { Icon } from '../../components/ui/Icon'
import { Input } from '../../components/ui/Input'
import { MetricCard } from '../../components/ui/MetricCard'
import { PageHeader } from '../../components/ui/PageHeader'
import { FINAL_QUESTIONS, INITIAL_QUESTIONS } from '../../data/mockData'
import { PontoCastPage } from '../pontocast/PontoCastPage'
import { AdminDiagnosticsRemote } from '../diagnostics/AdminDiagnosticsRemote'
import { AdminClassesRemote } from './AdminClassesRemote'
import { AdminReportsRemote } from './AdminReportsRemote'
import { AdminUsersRemote } from './AdminUsersRemote'

import { AdminDashboardRemote } from './AdminDashboardRemote'
import { AdminEvaluationReportRemote,AdminPerceptionCollectionSettings } from './AdminEvaluationRemote'
import { AdminGovernancePanel } from './AdminGovernancePanel'
import { uid } from '../../data/helpers'
import type { Role } from '../../types/app'
import { isSupabaseConfigured, supabaseConfig } from '../../lib/supabase/config'

function LegacyAdminHome(){
 const {store}=useLocalApp();const students=store.users.filter(u=>u.role==='student'&&u.active),teachers=store.users.filter(u=>u.role==='teacher'&&u.active),pub=store.videos.filter(v=>v.published)
 return <><PageHeader eyebrow="Administração" title="Visão geral do PontoChat" subtitle="Usuários, turmas, diagnósticos e biblioteca do PontoCast."/><div className="grid4"><MetricCard icon="users" label="Alunos" value={String(students.length)} sub="ativos"/><MetricCard icon="cap" label="Professores" value={String(teachers.length)} sub="ativos"/><MetricCard icon="diagnostics" label="Turmas" value={String(store.classes.length)} sub="cadastradas"/><MetricCard icon="play" label="Vídeos" value={String(pub.length)} sub="publicados"/></div><div className="grid2 section-gap"><Card><div className="kicker">Acesso por papel</div><h3>Administrador, professor e aluno</h3><p className="muted">Os menus e controles são diferentes conforme o papel autenticado. O aluno não acessa gestão; o professor vê apenas suas turmas; o administrador controla o ambiente.</p><Button><Icon name="users"/> Gerenciar usuários</Button></Card><Card><div className="kicker">PontoCast</div><h3>Biblioteca de vídeos</h3><p className="muted">Cadastre URLs ou IDs do YouTube. Somente vídeos marcados como publicados ficam disponíveis aos alunos e professores.</p><Button variant="orange"><Icon name="play"/> Gerenciar vídeos</Button></Card></div></>
}

function LegacyAdminUsers(){
 const {store,addUser,toggleUser}=useLocalApp();const [name,setName]=useState('');const [email,setEmail]=useState('');const [password,setPassword]=useState('Aluno@123');const [role,setRole]=useState<Role>('student');const [classId,setClassId]=useState(store.classes[0]?.id||'')
 function submit(e:FormEvent){e.preventDefault();if(store.users.some(u=>u.email.toLowerCase()===email.toLowerCase()))return;addUser({id:uid('user'),name,email,password,role,classId:role==='student'?classId:null,active:true});setName('');setEmail('')}
 const roleLabel=(r:Role)=>r==='admin'?'Administrador':r==='teacher'?'Professor':'Aluno'
 return <><PageHeader eyebrow="Administração" title="Usuários" subtitle="CRUD local demonstrativo de administradores, professores e alunos."/><div className="grid2"><Card><h3>Novo usuário</h3><form className="formstack compact-top" onSubmit={submit}><label className="field">Nome<Input required value={name} onChange={e=>setName(e.target.value)}/></label><label className="field">E-mail<Input required type="email" value={email} onChange={e=>setEmail(e.target.value)}/></label><label className="field">Senha temporária<Input required value={password} onChange={e=>setPassword(e.target.value)}/></label><label className="field">Papel<select className="input" value={role} onChange={e=>setRole(e.target.value as Role)}><option value="student">Aluno</option><option value="teacher">Professor</option><option value="admin">Administrador</option></select></label>{role==='student'&&<label className="field">Turma<select className="input" value={classId} onChange={e=>setClassId(e.target.value)}>{store.classes.map(c=><option key={c.id} value={c.id}>{c.name}</option>)}</select></label>}<Button><Icon name="plus"/> Criar usuário</Button></form></Card><Card><h3>Usuários cadastrados</h3><div className="tablewrap" tabIndex={0} role="region" aria-label="Tabela com rolagem horizontal"><table className="table users-table"><thead><tr><th>Nome</th><th>Papel</th><th>Turma</th><th>Status</th><th>Ação</th></tr></thead><tbody>{store.users.map(u=><tr key={u.id}><td><b>{u.name}</b><br/><span className="small muted">{u.email}</span></td><td>{roleLabel(u.role)}</td><td>{store.classes.find(c=>c.id===u.classId)?.name||'—'}</td><td><Badge tone={u.active?'green':'red'}>{u.active?'Ativo':'Inativo'}</Badge></td><td><Button variant="light" onClick={()=>toggleUser(u.id)}>{u.active?'Desativar':'Ativar'}</Button></td></tr>)}</tbody></table></div></Card></div></>
}

export function AdminUsers(){return <AdminUsersRemote/>}


function LegacyAdminClasses(){
 const {store,addClass,deleteClass}=useLocalApp();const [name,setName]=useState('');const [teacher,setTeacher]=useState('')
 const teachers=store.users.filter(u=>u.role==='teacher'&&u.active)
 function submit(e:FormEvent){e.preventDefault();addClass(name,teacher);setName('')}
 return <><PageHeader eyebrow="Administração" title="Turmas" subtitle="Crie turmas e vincule professores. Alunos são associados pela tela Usuários."/><div className="grid2"><Card><h3>Nova turma</h3><form className="formstack compact-top" onSubmit={submit}><label className="field">Nome da turma<Input required value={name} onChange={e=>setName(e.target.value)} placeholder="Ex.: 2º ano C"/></label><label className="field">Professor<select className="input" value={teacher} onChange={e=>setTeacher(e.target.value)}><option value="">Sem professor</option>{teachers.map(t=><option key={t.id} value={t.id}>{t.name}</option>)}</select></label><Button><Icon name="plus"/> Criar turma</Button></form></Card><Card><h3>Turmas cadastradas</h3>{store.classes.map(c=><div className="admin-class-row" key={c.id}><div><b>{c.name}</b><p className="small muted">{c.teacherIds.map(id=>store.users.find(u=>u.id===id)?.name).filter(Boolean).join(', ')||'Sem professor'}</p></div><Button variant="danger" onClick={()=>deleteClass(c.id)}><Icon name="trash"/> Excluir</Button></div>)}</Card></div></>
}

export function AdminClasses(){return <AdminClassesRemote/>}


function ReleaseRow({classId}:{classId:string}){
 const {store,toggleRelease}=useLocalApp();const c=store.classes.find(x=>x.id===classId);if(!c)return null;const students=store.users.filter(u=>u.role==='student'&&u.active&&u.classId===c.id);const finals=students.filter(s=>!!store.attempts[`${s.id}::final`]).length;const rel=!!store.releases[c.id]
 return <div className="class-release-row"><div><b>{c.name}</b><div className="small muted">{students.length} aluno(s) • {finals} diagnóstico(s) final(is) concluído(s)</div></div><Button variant={rel?'light':'primary'} onClick={()=>toggleRelease(c.id)}><Icon name={rel?'lock':'unlock'}/> {rel?'Bloquear diagnóstico final':'Liberar diagnóstico final'}</Button></div>
}

function LegacyAdminDiagnostics(){
 const {store}=useLocalApp()
 return <><PageHeader eyebrow="Administração pedagógica" title="Diagnósticos" subtitle="Visualização das questões e controle global de liberação do Diagnóstico Final."/><div className="grid2"><Card><h3>Diagnóstico Inicial</h3>{INITIAL_QUESTIONS.map((q,i)=><div className="quizitem compact-quiz" key={q.id}><b>{i+1}. {q.q}</b><p className="small muted">{q.skill} • gabarito: {String.fromCharCode(65+q.a)}</p></div>)}</Card><Card><h3>Diagnóstico Final</h3>{FINAL_QUESTIONS.map((q,i)=><div className="quizitem compact-quiz" key={q.id}><b>{i+1}. {q.q}</b><p className="small muted">{q.skill} • gabarito: {String.fromCharCode(65+q.a)}</p></div>)}</Card></div><Card className="section-gap"><h3>Liberação por turma</h3>{store.classes.map(c=><ReleaseRow key={c.id} classId={c.id}/>)}</Card></>
}

export function AdminPontoCast(){return <PontoCastPage role="admin"/>}

function LegacyAdminReports(){
 const {store}=useLocalApp();const students=store.users.filter(u=>u.role==='student'&&u.active);const initial=students.filter(s=>Number.isFinite(store.attempts[`${s.id}::initial`]?.score)).length;const finals=students.filter(s=>Number.isFinite(store.attempts[`${s.id}::final`]?.score)).length
 function exportCSV(){const rows=[['Aluno','Turma','Inicial','Final','Evolução','Avaliação']];students.forEach(s=>{const a=store.attempts[`${s.id}::initial`],b=store.attempts[`${s.id}::final`],e=a&&b?b.score-a.score:'';rows.push([s.name,store.classes.find(c=>c.id===s.classId)?.name||'',a?.score??'',b?.score??'',e,store.perception[s.id]?.avg??''].map(String))});const csv=rows.map(r=>r.map(v=>`"${String(v).replace(/"/g,'""')}"`).join(';')).join('\n');const blob=new Blob(['\ufeff'+csv],{type:'text/csv;charset=utf-8'});const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='pontochat-v6-3-relatorio.csv';a.click();URL.revokeObjectURL(a.href)}
 return <><PageHeader eyebrow="Indicadores" title="Relatórios" subtitle="Síntese dos registros administrativos e relatório autorizado do Avalie o PontoChat."/><div className="grid4"><MetricCard icon="users" label="Alunos" value={String(students.length)} sub="ativos"/><MetricCard icon="diagnostics" label="Inicial concluído" value={String(initial)} sub="tentativas"/><MetricCard icon="diagnostics" label="Final concluído" value={String(finals)} sub="tentativas"/><MetricCard icon="star" label="Avaliações" value={String(Object.keys(store.perception).length)} sub="preview local"/></div><Card className="section-gap"><div className="row wrap"><h3>Exportação</h3><Button onClick={exportCSV}><Icon name="chart"/> Exportar CSV</Button></div><p className="muted">A exportação geral será modernizada em etapa própria; o relatório autorizado da avaliação já utiliza Supabase.</p></Card><AdminEvaluationReportRemote/></>
}

export function AdminSettings(){
 const {store,saveStore,resetDemo}=useLocalApp()
 const backendReady=isSupabaseConfigured
 return <><PageHeader eyebrow="Configurações" title="Configurações" subtitle="Controles gerais e conexão segura com Supabase + Gemini."/><div className="grid2"><AdminPerceptionCollectionSettings/><Card><div className="row wrap"><div><h3 className="no-margin">Backend Supabase</h3><p className="muted">Autenticação, banco e Edge Function da Nina IA.</p></div><span className={`backend-badge ${backendReady?'online':'local'}`}>{backendReady?'configurado':'aguardando chave'}</span></div><div className="formstack compact-top"><label className="field">Project URL<Input disabled value={supabaseConfig.url} readOnly/></label><label className="field">Publishable key<Input disabled value={backendReady?'Configurada por variável de ambiente':''} placeholder="VITE_SUPABASE_PUBLISHABLE_KEY" readOnly/></label><label className="field">Edge Function<Input disabled value="pontochat-ai" readOnly/></label><div className="connection-grid"><div><b className="small">Modelo Gemini</b><div className="codehint">gemini-3.6-flash</div></div><div><b className="small">Segredo servidor</b><div className="codehint">GEMINI_API_KEY</div></div></div><Button disabled><Icon name="check"/> Salvar conexão</Button></div><div className="notice settings-note">{backendReady?'Projeto Supabase dedicado configurado. Auth, banco e Edge Function estão operacionais conforme as políticas de governança.':'Projeto Supabase definido. Falta somente informar VITE_SUPABASE_PUBLISHABLE_KEY em .env.local.'}</div></Card></div><AdminGovernancePanel/><Card className="section-gap"><h3>Reiniciar demonstração</h3><p className="muted">Apaga somente os dados demonstrativos locais desta cópia React. Não exclui dados do Supabase.</p><Button variant="danger" onClick={resetDemo}><Icon name="refresh"/> Reiniciar dados locais</Button></Card></>
}

export function AdminDiagnostics(){return <AdminDiagnosticsRemote/>}

export function AdminHome(){return <AdminDashboardRemote/>}

export function AdminReports(){return <AdminReportsRemote/>}

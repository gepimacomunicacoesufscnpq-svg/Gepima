import { FormEvent,useCallback,useEffect,useState } from 'react'
import { Badge } from '../../components/ui/Badge'
import { Button } from '../../components/ui/Button'
import { Card } from '../../components/ui/Card'
import { Icon } from '../../components/ui/Icon'
import { Input } from '../../components/ui/Input'
import { PageHeader } from '../../components/ui/PageHeader'
import {
 createClass,deactivateMembership,deleteClass,listManageableProfiles,listVisibleClasses,
 listVisibleMemberships,renameClass,setClassActive,upsertMembership
} from '../../services/domain/classes.service'
import type { AdminManagedProfile,DbClass,DbClassMembership,MembershipRole } from '../../types/domain'

function message(e:unknown,fallback:string){return e instanceof Error&&e.message?e.message:fallback}

export function AdminClassesRemote(){
 const [classes,setClasses]=useState<DbClass[]>([])
 const [memberships,setMemberships]=useState<DbClassMembership[]>([])
 const [profiles,setProfiles]=useState<AdminManagedProfile[]>([])
 const [loading,setLoading]=useState(true)
 const [busy,setBusy]=useState(false)
 const [error,setError]=useState('')
 const [success,setSuccess]=useState('')
 const [name,setName]=useState('')
 const [selectedId,setSelectedId]=useState('')
 const [editName,setEditName]=useState('')
 const [teacherId,setTeacherId]=useState('')
 const [studentId,setStudentId]=useState('')

 const load=useCallback(async()=>{
  const [c,m,p]=await Promise.all([listVisibleClasses(),listVisibleMemberships(),listManageableProfiles()])
  setClasses(c);setMemberships(m);setProfiles(p)
  return c
 },[])

 useEffect(()=>{
  let active=true
  load()
   .then(c=>{if(active&&c[0])setSelectedId(prev=>prev||c[0].id)})
   .catch(e=>{if(active)setError(message(e,'Não foi possível carregar as turmas.'))})
   .finally(()=>{if(active)setLoading(false)})
  return()=>{active=false}
 },[load])

 const selected=classes.find(c=>c.id===selectedId)||null
 useEffect(()=>{setEditName(selected?.name||'')},[selected?.id,selected?.name])

 async function run(action:()=>Promise<void>,okMessage:string,fallback:string){
  setBusy(true);setError('');setSuccess('')
  try{await action();await load();setSuccess(okMessage)}
  catch(e){setError(message(e,fallback))}
  finally{setBusy(false)}
 }

 function submitCreate(e:FormEvent){
  e.preventDefault()
  const value=name.trim();if(!value)return
  void run(async()=>{const created=await createClass(value);setName('');setSelectedId(created.id)},'Turma criada.','Não foi possível criar a turma.')
 }

 const teachers=profiles.filter(p=>p.role==='teacher')
 const students=profiles.filter(p=>p.role==='student')
 const classMembers=selected?memberships.filter(m=>m.class_id===selected.id):[]
 const activeTeachers=classMembers.filter(m=>m.membership_role==='teacher'&&m.active)
 const activeStudents=classMembers.filter(m=>m.membership_role==='student'&&m.active)
 const profileName=(id:string)=>profiles.find(p=>p.id===id)?.full_name||id

 function link(userId:string,role:MembershipRole){
  if(!selected||!userId)return
  const profile=profiles.find(p=>p.id===userId)
  if(!profile||profile.role!==role){setError('O papel do perfil não corresponde ao tipo de vínculo.');return}
  void run(async()=>{await upsertMembership(selected.id,userId,role)},'Vínculo salvo.','Não foi possível vincular o usuário.')
 }

 if(loading)return <><PageHeader eyebrow="Administração" title="Turmas" subtitle="Gestão real de turmas e vínculos."/><Card><p className="muted">Carregando turmas...</p></Card></>

 return <>
  <PageHeader eyebrow="Administração" title="Turmas" subtitle="Crie turmas, vincule professores e alunos. Dados persistidos no Supabase."/>
  {error&&<div className="notice danger-note">{error}</div>}
  {success&&<div className="notice settings-note">{success}</div>}
  <div className="grid2">
   <Card>
    <h3>Nova turma</h3>
    <form className="formstack compact-top" onSubmit={submitCreate}>
     <label className="field">Nome da turma<Input required value={name} onChange={e=>setName(e.target.value)} placeholder="Ex.: 2º ano C"/></label>
     <Button disabled={busy}><Icon name="plus"/> Criar turma</Button>
    </form>
   </Card>
   <Card>
    <h3>Turmas cadastradas</h3>
    {classes.length===0&&<p className="muted">Nenhuma turma cadastrada.</p>}
    {classes.map(c=><div className="admin-class-row" key={c.id}>
     <div>
      <b>{c.name}</b> <Badge tone={c.active?'green':'red'}>{c.active?'Ativa':'Inativa'}</Badge>
      <p className="small muted">{memberships.filter(m=>m.class_id===c.id&&m.active&&m.membership_role==='student').length} aluno(s) • {memberships.filter(m=>m.class_id===c.id&&m.active&&m.membership_role==='teacher').length} professor(es)</p>
     </div>
     <div className="row wrap">
      <Button variant="light" disabled={busy} onClick={()=>{setSelectedId(c.id);setSuccess('');setError('')}}>Gerenciar</Button>
      <Button variant="light" disabled={busy} onClick={()=>void run(()=>setClassActive(c.id,!c.active),c.active?'Turma desativada.':'Turma ativada.','Não foi possível alterar o status da turma.')}>{c.active?'Desativar':'Ativar'}</Button>
      <Button variant="danger" disabled={busy} onClick={()=>{if(window.confirm(`Excluir a turma "${c.name}"?`))void run(()=>deleteClass(c.id),'Turma excluída.','Não foi possível excluir a turma. Verifique dependências vinculadas.')}}><Icon name="trash"/> Excluir</Button>
     </div>
    </div>)}
   </Card>
  </div>

  {selected&&<Card className="section-gap">
   <div className="row wrap"><div><div className="kicker">Turma selecionada</div><h3 className="no-margin">{selected.name}</h3></div><Badge tone={selected.active?'green':'red'}>{selected.active?'Ativa':'Inativa'}</Badge></div>
   <form className="formstack compact-top" onSubmit={e=>{e.preventDefault();const v=editName.trim();if(!v)return;void run(()=>renameClass(selected.id,v),'Nome atualizado.','Não foi possível renomear a turma.')}}>
    <label className="field">Nome<Input required value={editName} onChange={e=>setEditName(e.target.value)}/></label>
    <Button disabled={busy}><Icon name="check"/> Salvar nome</Button>
   </form>

   <div className="grid2 section-gap">
    <div>
     <h3>Professores vinculados</h3>
     <div className="formstack compact-top">
      <label className="field">Vincular professor
       <select className="input" value={teacherId} onChange={e=>setTeacherId(e.target.value)}>
        <option value="">Selecione</option>
        {teachers.map(t=><option key={t.id} value={t.id}>{t.full_name}</option>)}
       </select>
      </label>
      <Button disabled={busy||!teacherId} onClick={()=>link(teacherId,'teacher')}><Icon name="plus"/> Vincular professor</Button>
     </div>
     {activeTeachers.length===0&&<p className="small muted">Nenhum professor vinculado.</p>}
     {activeTeachers.map(m=><div className="admin-class-row" key={m.user_id}><div><b>{profileName(m.user_id)}</b></div><Button variant="light" disabled={busy} onClick={()=>void run(()=>deactivateMembership(selected.id,m.user_id),'Vínculo desativado.','Não foi possível desativar o vínculo.')}>Desvincular</Button></div>)}
    </div>
    <div>
     <h3>Alunos vinculados</h3>
     <div className="formstack compact-top">
      <label className="field">Vincular aluno
       <select className="input" value={studentId} onChange={e=>setStudentId(e.target.value)}>
        <option value="">Selecione</option>
        {students.map(s=><option key={s.id} value={s.id}>{s.full_name}</option>)}
       </select>
      </label>
      <Button disabled={busy||!studentId} onClick={()=>link(studentId,'student')}><Icon name="plus"/> Vincular aluno</Button>
     </div>
     {activeStudents.length===0&&<p className="small muted">Nenhum aluno vinculado.</p>}
     {activeStudents.map(m=><div className="admin-class-row" key={m.user_id}><div><b>{profileName(m.user_id)}</b></div><Button variant="light" disabled={busy} onClick={()=>void run(()=>deactivateMembership(selected.id,m.user_id),'Vínculo desativado.','Não foi possível desativar o vínculo.')}>Desvincular</Button></div>)}
    </div>
   </div>
  </Card>}
 </>
}

import { useCallback,useEffect,useState } from 'react'
import { Badge } from '../../components/ui/Badge'
import { Button } from '../../components/ui/Button'
import { Card } from '../../components/ui/Card'
import { Input } from '../../components/ui/Input'
import { PageHeader } from '../../components/ui/PageHeader'
import { useAuth } from '../../app/AuthContext'
import { listAllProfiles,listVisibleClasses,listVisibleMemberships } from '../../services/domain/classes.service'
import { adminCreateUser,adminResetPassword,adminSetActive,adminSetRole } from '../../services/domain/adminUsers.service'
import type { AdminProfileRow,DbClass,DbClassMembership } from '../../types/domain'

function message(e:unknown,fallback:string){return e instanceof Error&&e.message?e.message:fallback}
const roleLabel=(r:AdminProfileRow['role'])=>r==='admin'?'Administrador':r==='teacher'?'Professor':'Aluno'

export function AdminUsersRemote(){
 const {currentUser}=useAuth()
 const [profiles,setProfiles]=useState<AdminProfileRow[]>([])
 const [classes,setClasses]=useState<DbClass[]>([])
 const [memberships,setMemberships]=useState<DbClassMembership[]>([])
 const [loading,setLoading]=useState(true)
 const [error,setError]=useState('')
 const [success,setSuccess]=useState('')
 const [busy,setBusy]=useState('')
 const [form,setForm]=useState<{full_name:string;email:string;password:string;role:AdminProfileRow['role']}>({full_name:'',email:'',password:'',role:'student'})
 const [resetFor,setResetFor]=useState<string|null>(null)
 const [resetPwd,setResetPwd]=useState('')
 const [resetConfirm,setResetConfirm]=useState('')

 const reload=useCallback(async()=>{
  const [p,c,m]=await Promise.all([listAllProfiles(),listVisibleClasses(),listVisibleMemberships()])
  setProfiles(p);setClasses(c);setMemberships(m)
 },[])

 useEffect(()=>{
  let active=true
  reload()
   .catch(e=>{if(active)setError(message(e,'Não foi possível carregar os usuários.'))})
   .finally(()=>{if(active)setLoading(false)})
  return()=>{active=false}
 },[reload])

 const links=(userId:string)=>memberships
  .filter(m=>m.user_id===userId&&m.active)
  .map(m=>classes.find(c=>c.id===m.class_id)?.name)
  .filter(Boolean)
  .join(', ')

 async function run(key:string,action:()=>Promise<void>,okMessage:string){
  setBusy(key);setError('');setSuccess('')
  try{
   await action()
   await reload()
   setSuccess(okMessage)
  }catch(e){setError(message(e,'Não foi possível concluir a operação.'))}
  finally{setBusy('')}
 }

 async function submitCreate(e:React.FormEvent){
  e.preventDefault()
  if(form.full_name.trim().length<2){setError('Informe o nome completo (mínimo 2 caracteres).');return}
  if(form.password.length<8){setError('A senha temporária deve ter ao menos 8 caracteres.');return}
  await run('create',async()=>{
   await adminCreateUser({fullName:form.full_name,email:form.email,password:form.password,role:form.role})
   setForm({full_name:'',email:'',password:'',role:'student'})
  },'Usuário criado com sucesso.')
 }

 function closeReset(){setResetFor(null);setResetPwd('');setResetConfirm('')}

 async function submitReset(e:React.FormEvent){
  e.preventDefault()
  if(!resetFor)return
  if(resetPwd.length<8){setError('A nova senha deve ter ao menos 8 caracteres.');return}
  if(resetPwd!==resetConfirm){setError('As senhas não conferem.');return}
  const id=resetFor,pwd=resetPwd
  setResetPwd('');setResetConfirm('')
  await run('reset',async()=>{await adminResetPassword(id,pwd);setResetFor(null)},'Senha redefinida com sucesso.')
 }

 return <>
  <PageHeader eyebrow="Administração" title="Usuários" subtitle="Perfis reais do Supabase, papéis e vínculos ativos de turma."/>
  {error&&<div className="notice danger-note">{error}</div>}
  {success&&<div className="notice success-note">{success}</div>}
  <Card>
   <h3>Usuários cadastrados</h3>
   {loading&&<p className="muted">Carregando usuários...</p>}
   {!loading&&profiles.length===0&&<p className="muted">Nenhum perfil visível.</p>}
   {!loading&&profiles.length>0&&<div className="tablewrap" tabIndex={0} role="region" aria-label="Tabela com rolagem horizontal">
    <table className="table users-table">
     <thead><tr><th>Nome</th><th>Papel</th><th>Turmas ativas</th><th>Status</th><th>Ações</th></tr></thead>
     <tbody>{profiles.map(p=>{
      const isSelf=Boolean(currentUser&&currentUser.id===p.id)
      return <tr key={p.id}>
       <td><b>{p.full_name||'—'}</b></td>
       <td>{roleLabel(p.role)}</td>
       <td>{links(p.id)||'—'}</td>
       <td><Badge tone={p.active?'green':'red'}>{p.active?'Ativo':'Inativo'}</Badge></td>
        <td>
         <label className="sr-only" htmlFor={`role-${p.id}`}>Papel de {p.full_name||'usuário'}</label>
         <select id={`role-${p.id}`} className="input" value={p.role} disabled={isSelf||busy===`role-${p.id}`}
          onChange={ev=>{
           const role=ev.target.value as AdminProfileRow['role']
           if(role===p.role)return
           void run(`role-${p.id}`,()=>adminSetRole(p.id,role),'Papel atualizado.')
          }}>
          <option value="student">Aluno</option>
          <option value="teacher">Professor</option>
          <option value="admin">Administrador</option>
         </select>
         <Button type="button" variant="light" disabled={isSelf||busy===`active-${p.id}`}
          onClick={()=>void run(`active-${p.id}`,()=>adminSetActive(p.id,!p.active),p.active?'Usuário desativado.':'Usuário ativado.')}>
          {p.active?'Desativar':'Ativar'}
         </Button>
         <Button type="button" variant="light" disabled={busy==='reset'}
          onClick={()=>{setResetFor(p.id);setResetPwd('');setResetConfirm('');setError('');setSuccess('')}}>
          Redefinir senha
         </Button>
         {isSelf&&<span className="muted small"> Sua conta</span>}
        </td>
       </tr>
      })}</tbody>
     </table>
    </div>}
    {resetFor&&<form onSubmit={submitReset} className="formstack compact-top">
     <h3>Redefinir senha — {profiles.find(p=>p.id===resetFor)?.full_name||'usuário'}</h3>
     <label className="field">Nova senha
      <Input type="password" value={resetPwd} onChange={e=>setResetPwd(e.target.value)} required minLength={8} autoComplete="new-password"/>
     </label>
     <label className="field">Confirmar senha
      <Input type="password" value={resetConfirm} onChange={e=>setResetConfirm(e.target.value)} required minLength={8} autoComplete="new-password"/>
     </label>
     <div>
      <Button disabled={busy==='reset'}>{busy==='reset'?'Salvando...':'Salvar nova senha'}</Button>
      <Button type="button" variant="light" disabled={busy==='reset'} onClick={closeReset}>Cancelar</Button>
     </div>
    </form>}
   </Card>
  <Card className="section-gap">
   <h3>Criar usuário</h3>
   <p className="muted small">A criação da conta e a alteração de papel/status são executadas por fluxo administrativo server-side autenticado. Vínculos de turma continuam em Administração → Turmas.</p>
    <form onSubmit={submitCreate} className="formstack compact-top">
     <label className="field">Nome
      <Input value={form.full_name} onChange={e=>setForm({...form,full_name:e.target.value})} required minLength={2} autoComplete="off"/>
     </label>
     <label className="field">E-mail
      <Input type="email" value={form.email} onChange={e=>setForm({...form,email:e.target.value})} required autoComplete="off"/>
     </label>
     <label className="field">Senha temporária
      <Input type="password" value={form.password} onChange={e=>setForm({...form,password:e.target.value})} required minLength={8} autoComplete="new-password"/>
     </label>
     <label className="field">Papel
      <select className="input" value={form.role} onChange={e=>setForm({...form,role:e.target.value as AdminProfileRow['role']})}>
       <option value="student">Aluno</option>
       <option value="teacher">Professor</option>
       <option value="admin">Administrador</option>
      </select>
     </label>
     <Button disabled={busy==='create'}>{busy==='create'?'Criando...':'Criar usuário'}</Button>
    </form>
  </Card>
 </>
}

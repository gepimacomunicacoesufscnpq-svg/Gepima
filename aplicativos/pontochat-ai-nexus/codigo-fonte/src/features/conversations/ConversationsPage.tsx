import { useCallback, useEffect, useRef, useState } from 'react'
import { useAuth } from '../../app/AuthContext'
import { Button } from '../../components/ui/Button'
import { Card } from '../../components/ui/Card'
import { Icon } from '../../components/ui/Icon'
import { PageHeader } from '../../components/ui/PageHeader'
import { listVisibleClasses, listVisibleMemberships } from '../../services/domain/classes.service'
import {
 archiveChatGroup, createChatGroup, ensureClassRoom, listChatGroups, listGroupMemberIds, listMessages,
 listProfileNames, listRooms, sendMessage, setChatGroupMembers, subscribeRoomMessages,
 type ChatGroup, type ChatMessage, type ChatRoom,
} from '../../services/domain/conversations.service'
import type { DbClass } from '../../types/domain'

type Role='teacher'|'student'|'admin'
interface Entry{key:string;label:string;room:ChatRoom|null;group:ChatGroup|null}

const errMsg=(e:unknown)=>e instanceof Error?e.message:'Erro inesperado.'
const fmtTime=(iso:string)=>new Date(iso).toLocaleString('pt-BR',{day:'2-digit',month:'2-digit',hour:'2-digit',minute:'2-digit'})

export function ConversationsPage({role}:{role:Role}){
 const {currentUser}=useAuth()
 const uid=currentUser?.id||''
 const isTeacher=role!=='student'
 const memberRole=role==='admin'?'teacher':role
 const [classes,setClasses]=useState<DbClass[]>([])
 const [classId,setClassId]=useState<string>('')
 const [students,setStudents]=useState<string[]>([])
 const [names,setNames]=useState<Record<string,string>>({})
 const [entries,setEntries]=useState<Entry[]>([])
 const [activeKey,setActiveKey]=useState<string|null>(null)
 const [messages,setMessages]=useState<ChatMessage[]>([])
 const [draft,setDraft]=useState('')
 const [live,setLive]=useState(true)
 const [error,setError]=useState<string|null>(null)
 const [busy,setBusy]=useState(false)
 const [editor,setEditor]=useState<{groupId:string|null;name:string;selected:string[]}|null>(null)
 const endRef=useRef<HTMLDivElement>(null)

 useEffect(()=>{if(!uid)return;void(async()=>{
  try{
   const [cls,mem]=await Promise.all([listVisibleClasses(),listVisibleMemberships()])
   const mine=new Set(mem.filter(m=>m.user_id===uid&&m.active&&m.membership_role===memberRole).map(m=>m.class_id))
   const own=cls.filter(c=>c.active&&mine.has(c.id))
   setClasses(own);setClassId(prev=>prev||own[0]?.id||'')
  }catch(e){setError(errMsg(e))}
 })()},[uid,memberRole])

 const loadClass=useCallback(async(cid:string)=>{
  if(!cid)return
  setError(null)
  try{
   const mem=await listVisibleMemberships()
   const studentIds=mem.filter(m=>m.class_id===cid&&m.active&&m.membership_role==='student').map(m=>m.user_id)
   setStudents(studentIds)
   let rooms=await listRooms(cid)
   if(isTeacher&&!rooms.some(r=>!r.group_id)){await ensureClassRoom(cid);rooms=await listRooms(cid)}
   const groups=await listChatGroups(cid)
   const classRoom=rooms.find(r=>!r.group_id)||null
   const list:Entry[]=[{key:'class',label:'Sala geral da turma',room:classRoom,group:null}]
   for(const g of groups)list.push({key:g.id,label:g.name,room:rooms.find(r=>r.group_id===g.id)||null,group:g})
   setEntries(list)
   setNames(await listProfileNames(studentIds))
  }catch(e){setError(errMsg(e))}
 },[isTeacher])

 useEffect(()=>{setActiveKey(null);setEntries([]);void loadClass(classId)},[classId,loadClass])

 const active=entries.find(e=>e.key===activeKey)||null
 const roomId=active?.room?.id||null

 const refresh=useCallback(async()=>{
  if(!roomId)return
  try{setMessages(await listMessages(roomId))}catch(e){setError(errMsg(e))}
 },[roomId])

 useEffect(()=>{
  setMessages([])
  if(!roomId)return
  void refresh()
  const off=subscribeRoomMessages(roomId,m=>setMessages(prev=>prev.some(x=>x.id===m.id)?prev:[...prev,m]),setLive)
  return off
 },[roomId,refresh])

 useEffect(()=>{endRef.current?.scrollIntoView({block:'end'})},[messages])

 useEffect(()=>{
  const ids=[...new Set(messages.map(m=>m.author_id))].filter(id=>!names[id])
  if(!ids.length)return
  void listProfileNames(ids).then(n=>{if(Object.keys(n).length)setNames(prev=>({...prev,...n}))})
 },[messages,names])

 const send=async()=>{
  if(!roomId||!draft.trim())return
  setBusy(true)
  try{await sendMessage(roomId,uid,draft);setDraft('');if(!live)await refresh()}catch(e){setError(errMsg(e))}
  setBusy(false)
 }

 const openEditor=async(group:ChatGroup|null)=>{
  try{setEditor({groupId:group?.id||null,name:group?.name||'',selected:group?await listGroupMemberIds(group.id):[]})}catch(e){setError(errMsg(e))}
 }
 const saveEditor=async()=>{
  if(!editor)return
  setBusy(true)
  try{
   if(editor.groupId)await setChatGroupMembers(editor.groupId,editor.selected)
   else{if(!editor.name.trim())throw new Error('Informe o nome do grupo.');await createChatGroup(classId,editor.name,editor.selected)}
   setEditor(null);await loadClass(classId)
  }catch(e){setError(errMsg(e))}
  setBusy(false)
 }
 const archive=async(g:ChatGroup)=>{
  if(!window.confirm(`Arquivar o grupo "${g.name}"?`))return
  setBusy(true)
  try{await archiveChatGroup(g.id);setActiveKey(null);await loadClass(classId)}catch(e){setError(errMsg(e))}
  setBusy(false)
 }

 const nameOf=(id:string)=>id===uid?'Você':names[id]||'Participante'

 return <div className="chat-page">
  <PageHeader eyebrow={role==='admin'?'ADMINISTRADOR':isTeacher?'PROFESSOR':'ALUNO'} title="Conversas" subtitle={isTeacher?'Sala geral e grupos das suas turmas.':'Sala da sua turma e grupos dos quais você participa.'}/>
  {error&&<div className="notice warn chat-error" role="alert">{error}</div>}
  {classes.length===0?<Card><p className="muted">Nenhuma turma vinculada.</p></Card>:
  <div className={`chat-layout ${active?'has-active':''}`}>
   <Card className="chat-list" aria-label="Lista de conversas">
    <label className="chat-label" htmlFor="chat-class">Turma</label>
    <select id="chat-class" className="input" value={classId} onChange={e=>setClassId(e.target.value)}>
     {classes.map(c=><option key={c.id} value={c.id}>{c.name}</option>)}
    </select>
    {isTeacher&&<Button variant="light" className="chat-new" onClick={()=>void openEditor(null)} disabled={busy}><Icon name="plus"/> Novo grupo</Button>}
    <ul className="chat-entries">
     {entries.map(e=><li key={e.key}>
      <button type="button" className={`chat-entry ${e.key===activeKey?'active':''}`} onClick={()=>setActiveKey(e.key)} disabled={!e.room}>
       <Icon name={e.group?'users':'message'}/><span>{e.label}</span>{!e.room&&<small>indisponível</small>}
      </button>
     </li>)}
    </ul>
    {!isTeacher&&entries.length===1&&<p className="muted chat-hint">Você ainda não participa de grupos nesta turma.</p>}
   </Card>

   <Card className="chat-room" aria-label="Conversa aberta">
    {!active?<p className="muted">Selecione uma conversa.</p>:<>
     <div className="chat-room-head">
      <Button variant="light" className="chat-back" onClick={()=>setActiveKey(null)} aria-label="Voltar para a lista">←</Button>
      <h3>{active.label}</h3>
      <div className="chat-actions">
       <Button variant="light" onClick={()=>void refresh()} aria-label="Atualizar mensagens" title="Atualizar"><Icon name="refresh"/></Button>
       {isTeacher&&active.group&&<>
        <Button variant="light" onClick={()=>void openEditor(active.group)} disabled={busy}><Icon name="users"/> Membros</Button>
        <Button variant="light" onClick={()=>void archive(active.group!)} disabled={busy}><Icon name="trash"/> Arquivar</Button>
       </>}
      </div>
     </div>
     {!live&&<p className="muted chat-hint">Atualização automática indisponível. Use o botão Atualizar.</p>}
     <div className="chat-messages" aria-live="polite">
      {messages.length===0&&<p className="muted">Nenhuma mensagem ainda.</p>}
      {messages.map(m=><div key={m.id} className={`chat-msg ${m.author_id===uid?'mine':''}`}>
       <div className="chat-meta"><b>{nameOf(m.author_id)}</b> · {fmtTime(m.created_at)}</div>
       <div className="chat-text">{m.content}</div>
      </div>)}
      <div ref={endRef}/>
     </div>
     <form className="chat-compose" onSubmit={e=>{e.preventDefault();void send()}}>
      <textarea className="input" rows={2} maxLength={2000} value={draft} onChange={e=>setDraft(e.target.value)} placeholder="Escreva uma mensagem" aria-label="Mensagem"
       onKeyDown={e=>{if(e.key==='Enter'&&!e.shiftKey){e.preventDefault();void send()}}}/>
      <Button type="submit" disabled={busy||!draft.trim()||!roomId}>Enviar</Button>
     </form>
    </>}
   </Card>
  </div>}

  {editor&&<div className="chat-modal" role="dialog" aria-modal="true" aria-label={editor.groupId?'Editar membros':'Novo grupo'}>
   <Card className="chat-modal-card">
    <h3>{editor.groupId?'Editar membros':'Novo grupo'}</h3>
    {!editor.groupId&&<input className="input" value={editor.name} onChange={e=>setEditor({...editor,name:e.target.value})} placeholder="Nome do grupo" aria-label="Nome do grupo"/>}
    <div className="chat-students">
     {students.length===0&&<p className="muted">Nenhum estudante ativo na turma.</p>}
     {students.map(id=><label key={id} className="chat-student">
      <input type="checkbox" checked={editor.selected.includes(id)} onChange={e=>setEditor({...editor,selected:e.target.checked?[...editor.selected,id]:editor.selected.filter(x=>x!==id)})}/>
      <span>{names[id]||'Estudante'}</span>
     </label>)}
    </div>
    <div className="chat-modal-actions">
     <Button variant="light" onClick={()=>setEditor(null)} disabled={busy}>Cancelar</Button>
     <Button onClick={()=>void saveEditor()} disabled={busy}>Salvar</Button>
    </div>
   </Card>
  </div>}
 </div>
}

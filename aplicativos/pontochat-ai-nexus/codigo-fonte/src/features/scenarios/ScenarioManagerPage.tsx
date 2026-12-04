import { FormEvent,useMemo,useState } from 'react'
import { useAuth } from '../../app/AuthContext'
import { Badge } from '../../components/ui/Badge'
import { Button } from '../../components/ui/Button'
import { Card } from '../../components/ui/Card'
import { Icon } from '../../components/ui/Icon'
import { Input,Textarea } from '../../components/ui/Input'
import { PageHeader } from '../../components/ui/PageHeader'
import type { Role } from '../../types/auth'
import type { ScenarioWriteInput } from '../../types/domain'
import { useScenarioCrud } from './hooks/useScenarioCrud'

const SKILLS=[
 ['vocativo','Vocativo'],['pergunta','Pergunta'],['ambiguidade','Ambiguidade'],
 ['enumeracao','Enumeração'],['urgencia','Urgência'],['contraste','Contraste'],
 ['condicao','Condição'],['formalidade','Formalidade'],['fala_citada','Fala citada'],['clareza','Clareza']
]

export function ScenarioManagerPage({role}:{role:Extract<Role,'teacher'|'admin'>}){
 const {currentUser}=useAuth()
 const {items,loading,busy,error,create,update,toggle,remove}=useScenarioCrud()
 const [editingId,setEditingId]=useState<string|null>(null)
 const [search,setSearch]=useState('')
 if(!currentUser)return null

 const visible=items.filter(x=>!search||`${x.title} ${x.context_text} ${x.skill_code} ${x.difficulty}`.toLowerCase().includes(search.toLowerCase()))
 const editing=editingId?items.find(x=>x.id===editingId)||null:null
 const own=(row:(typeof items)[number])=>role==='admin'||row.created_by===currentUser.id

 async function del(row:(typeof items)[number]){
  if(!own(row))return
  if(!window.confirm(`Excluir "${row.title}"?`))return
  await remove(row.id)
  if(editingId===row.id)setEditingId(null)
 }

 return <><PageHeader eyebrow={role==='admin'?'Gestão global':'Autoria docente'} title="Cenários" subtitle={role==='admin'?'Gerencie todos os cenários pedagógicos do PontoChat.':'Crie e gerencie seus próprios cenários pedagógicos para o Simulador.'}/>
  <ScenarioForm role={role} editing={editing} busy={busy} onCancel={()=>setEditingId(null)} onSave={async input=>{if(editing)await update(editing.id,input);else await create(input);setEditingId(null)}}/>
  {error&&<div className="notice danger-note" role="alert" aria-live="assertive"><b>Erro:</b> {error}</div>}
  <div className="toolbar"><Input className="search" aria-label="Buscar cenário" value={search} onChange={e=>setSearch(e.target.value)} placeholder="Buscar cenário..."/></div>
  {loading?<div className="lockbox"><h3>Carregando cenários...</h3></div>
  :visible.length?<div className="grid2">{visible.map(row=><Card key={row.id}>
    <div className="row wrap"><div><Badge tone="gray">{row.skill_code}</Badge> <Badge tone="gray">{row.difficulty}</Badge></div><Badge tone={row.published?'green':'gray'}>{row.published?'Publicado':'Rascunho'}</Badge></div>
    <h3>{row.title}</h3>
    <p>{row.context_text}</p>
    <div className="feedbackbox"><b>Mensagem com ruído:</b><br/>{row.noise_message||row.original_message}</div>
    <p className="small muted"><b>Diálogo:</b> {row.dialogue_text||row.teacher_reply}</p>
    <p className="small muted"><b>Missão:</b> {row.mission}</p>
    <p className="small muted"><b>Autor:</b> {row.created_by===currentUser.id?'Você':'Outro autor'}</p>
    {own(row)&&<div className="row wrap">
      <Button variant="light" disabled={busy} onClick={()=>setEditingId(row.id)}><Icon name="pen"/> Editar</Button>
      <Button variant="light" disabled={busy} onClick={()=>void toggle(row.id,!row.published)}>{row.published?'Despublicar':'Publicar'}</Button>
      <Button variant="danger" disabled={busy} onClick={()=>void del(row)}><Icon name="trash"/> Excluir</Button>
    </div>}
   </Card>)}</div>
  :<div className="lockbox"><h3>Nenhum cenário disponível</h3></div>}
 </>
}

function ScenarioForm({role,editing,busy,onCancel,onSave}:{role:'teacher'|'admin';editing:any;busy:boolean;onCancel:()=>void;onSave:(input:ScenarioWriteInput)=>Promise<void>}){
 const [title,setTitle]=useState(editing?.title||'')
 const [context,setContext]=useState(editing?.context_text||'')
 const [dialogue,setDialogue]=useState(editing?.dialogue_text||editing?.teacher_reply||'')
 const [noise,setNoise]=useState(editing?.noise_message||editing?.original_message||'')
 const [mission,setMission]=useState(editing?.mission||'')
 const [skill,setSkill]=useState(editing?.skill_code||'vocativo')
 const [level,setLevel]=useState(editing?.difficulty||'facil')
 const [hint,setHint]=useState(editing?.hint_text||'')
 const [reference,setReference]=useState(editing?.reference_revision||'')
 const [explanation,setExplanation]=useState(editing?.explanation||'')
 const [published,setPublished]=useState(Boolean(editing?.published))
 const [error,setError]=useState('')

 async function submit(e:FormEvent){
  e.preventDefault();setError('')
  if(!title.trim()||!context.trim()||!dialogue.trim()||!noise.trim()||!mission.trim()||!reference.trim()||!explanation.trim()){
   setError('Preencha os campos obrigatórios do cenário.');return
  }
  try{
   await onSave({
    title:title.trim(),context_text:context.trim(),dialogue_text:dialogue.trim(),noise_message:noise.trim(),
    category:'Cenário autoral',skill_code:skill,difficulty:level,
    mission:mission.trim(),hint_text:hint.trim()||'Observe a intenção, a organização e o efeito produzido pela pontuação.',
    reference_revision:reference.trim(),explanation:explanation.trim(),published
   })
  }catch{}
 }

 return <Card className="section-gap"><div className="row wrap"><div><div className="kicker">{role==='teacher'?'Professor':'Administrador'}</div><h3>{editing?'Editar cenário':'Criar cenário'}</h3></div>{editing&&<Button type="button" variant="light" onClick={onCancel}>Cancelar edição</Button>}</div>
  <form className="formgrid" onSubmit={submit}>
   <label className="field">Título<Input value={title} onChange={e=>setTitle(e.target.value)} placeholder="Título do cenário"/></label>
   <label className="field">Habilidade<select className="input" value={skill} onChange={e=>setSkill(e.target.value)}>{SKILLS.map(([v,l])=><option key={v} value={v}>{l}</option>)}</select></label>
   <label className="field">Nível<select className="input" value={level} onChange={e=>setLevel(e.target.value)}><option value="facil">Fácil</option><option value="medio">Médio</option><option value="dificil">Difícil</option></select></label>
   <label className="field full-span">Contexto<Textarea value={context} onChange={e=>setContext(e.target.value)} placeholder="Situação comunicativa fictícia"/></label>
   <label className="field full-span">Diálogo / resposta do interlocutor<Textarea value={dialogue} onChange={e=>setDialogue(e.target.value)} placeholder="Ex.: Não entendi: você está pedindo autorização ou avisando?"/></label>
   <label className="field full-span">Mensagem com ruído<Textarea value={noise} onChange={e=>setNoise(e.target.value)} placeholder="Mensagem inicial sem a pontuação adequada"/></label>
   <label className="field full-span">Missão<Textarea value={mission} onChange={e=>setMission(e.target.value)} placeholder="O que o estudante deverá fazer?"/></label>
   <label className="field full-span">Pista pedagógica<Textarea value={hint} onChange={e=>setHint(e.target.value)} placeholder="Pista sem entregar a resposta pronta"/></label>
   <label className="field full-span">Resposta de referência<Textarea value={reference} onChange={e=>setReference(e.target.value)} placeholder="Uma possibilidade de reescrita"/></label>
   <label className="field full-span">Explicação<Textarea value={explanation} onChange={e=>setExplanation(e.target.value)} placeholder="Explique o efeito da pontuação"/></label>
   <label className="check-field"><input type="checkbox" checked={published} onChange={e=>setPublished(e.target.checked)}/> Publicado</label>
   <div><Button disabled={busy}><Icon name={editing?'check':'plus'}/> {busy?'Salvando...':editing?'Salvar alterações':'Criar cenário'}</Button></div>
  </form>
  {error&&<div className="notice danger-note" role="alert" aria-live="assertive"><b>Erro:</b> {error}</div>}
 </Card>
}

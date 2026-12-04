import { FormEvent,useEffect,useState } from 'react'
import { useNavigate,useSearchParams } from 'react-router-dom'
import { useAuth } from '../../app/AuthContext'
import { Badge } from '../../components/ui/Badge'
import { Button } from '../../components/ui/Button'
import { Card } from '../../components/ui/Card'
import { Icon } from '../../components/ui/Icon'
import { Input,Textarea } from '../../components/ui/Input'
import { PageHeader } from '../../components/ui/PageHeader'
import { youtubeId } from '../../data/helpers'
import type { Role } from '../../types/auth'
import type { DbVideo,VideoWriteInput } from '../../types/domain'
import { usePontoCastVideos } from './hooks/usePontoCastVideos'
import { listPublishedScenarios } from '../../services/domain/scenarios.service'
import { recordLearningTransition } from '../../services/domain/learningLinks.service'
import type { DbScenario } from '../../types/domain'


const SKILL_OPTIONS=[
 ['vocativo','Vocativo'],['pergunta','Pergunta'],['ambiguidade','Ambiguidade'],
 ['enumeracao','Enumeração'],['urgencia','Urgência'],['contraste','Contraste'],
 ['condicao','Condição'],['formalidade','Formalidade'],['fala_citada','Fala citada'],['clareza','Clareza']
] as const

function skillLabel(code:string|null){
 return SKILL_OPTIONS.find(([value])=>value===code)?.[1]||code||'Sem habilidade'
}

function canManage(role:Role,userId:string,v:DbVideo){
 return role==='admin'||(role==='teacher'&&v.created_by===userId)
}

function normalizeYoutubeUrl(value:string){
 const id=youtubeId(value)
 return id?`https://www.youtube.com/watch?v=${id}`:''
}

export function PontoCastPage({role}:{role:Role}){
 const {currentUser}=useAuth()
 const {videos,loading,busy,error,create,update,toggle,remove}=usePontoCastVideos()
 const navigate=useNavigate()
 const [searchParams,setSearchParams]=useSearchParams()
 const skillFilter=role==='student'?searchParams.get('skill'):null
 const sourceScenario=role==='student'?searchParams.get('sourceScenario'):null
 const [search,setSearch]=useState('')
 const [category,setCategory]=useState('Todos')
 const [editingId,setEditingId]=useState<string|null>(null)
 const [publishedScenarios,setPublishedScenarios]=useState<DbScenario[]>([])

 useEffect(()=>{
  if(role!=='student')return
  let active=true
  listPublishedScenarios()
   .then(rows=>{if(active)setPublishedScenarios(rows)})
   .catch(()=>{if(active)setPublishedScenarios([])})
  return()=>{active=false}
 },[role])

 if(!currentUser)return null

 const manager=role==='admin'||role==='teacher'
 // RLS já limita a consulta; este filtro adicional preserva defesa em profundidade.
 const visible=role==='student'?videos.filter(v=>v.published):videos
 const ordered=[...visible].sort((a,b)=>a.sort_order-b.sort_order)
 const cats=['Todos',...Array.from(new Set(ordered.map(v=>v.category).filter(Boolean)))]
 const filtered=ordered.filter(v=>
  (category==='Todos'||v.category===category)&&
  (!skillFilter||v.skill_code===skillFilter)&&
  (!search||`${v.title} ${v.description} ${v.category} ${v.theme} ${v.skill_code||''} ${v.author_name}`.toLowerCase().includes(search.toLowerCase()))
 )

 const relatedScenarioCounts:Record<string,number>={}
 for(const scenario of publishedScenarios){
  relatedScenarioCounts[scenario.skill_code]=(relatedScenarioCounts[scenario.skill_code]||0)+1
 }

 async function practiceVideo(v:DbVideo){
  if(role!=='student'||!v.skill_code)return
  try{
   await recordLearningTransition({
    direction:'pontocast_to_simulator',
    skillCode:v.skill_code,
    videoId:v.id
   })
  }catch{}
  navigate(`/student/simulator?skill=${encodeURIComponent(v.skill_code)}&sourceVideo=${encodeURIComponent(v.id)}`)
 }
 const editing=editingId?videos.find(v=>v.id===editingId)||null:null
 const subtitle=role==='admin'
  ?'Gerencie todos os vídeos do PontoCast.'
  :role==='teacher'
   ?'Cadastre e gerencie seus vídeos. Você também visualiza conteúdos publicados por outros docentes.'
   :'Assista aos vídeos publicados com os conteúdos trabalhados nas aulas.'

 async function handleDelete(v:DbVideo){
  if(!canManage(role,currentUser!.id,v))return
  if(!window.confirm(`Excluir "${v.title}"?`))return
  await remove(v.id)
  if(editingId===v.id)setEditingId(null)
 }

 return <><PageHeader eyebrow={manager?'Gestão audiovisual':'Conteúdos da aula'} title="PontoCast" subtitle={subtitle}/>
 {manager&&<VideoForm key={editing?.id||'new'} role={role} editing={editing} busy={busy} count={videos.length} onCancel={()=>setEditingId(null)} onSave={async input=>{if(editing)await update(editing.id,input);else await create(input);setEditingId(null)}}/>}
 {error&&<div className="notice danger-note" role="alert" aria-live="assertive"><b>Erro:</b> {error}</div>}
 {role==='student'&&skillFilter&&<div className="notice info-note"><b>PontoCast relacionado: {skillLabel(skillFilter)}</b><br/>{sourceScenario?'Você chegou aqui a partir de um cenário do Simulador. ':''}A biblioteca está filtrada pela mesma habilidade. <Button variant="light" onClick={()=>setSearchParams({})}>Ver todos os vídeos</Button></div>}
 <div className="toolbar"><Input className="search" aria-label="Buscar vídeo no PontoCast" value={search} onChange={e=>setSearch(e.target.value)} placeholder="Buscar vídeo..."/><select className="input video-filter" aria-label="Filtrar vídeos por categoria" value={category} onChange={e=>setCategory(e.target.value)}>{cats.map(c=><option key={c}>{c}</option>)}</select></div>
 {loading?<div className="lockbox"><div className="lockicon"><Icon name="video"/></div><h3>Carregando PontoCast...</h3><p className="muted">Buscando vídeos autorizados no Supabase.</p></div>
 :filtered.length?<div className="videogrid">{filtered.map(v=><VideoCard key={v.id} v={v} role={role} userId={currentUser.id} busy={busy} relatedScenarioCount={v.skill_code?relatedScenarioCounts[v.skill_code]||0:0} onPractice={()=>void practiceVideo(v)} onEdit={()=>setEditingId(v.id)} onDelete={()=>void handleDelete(v)} onToggle={()=>void toggle(v.id,!v.published)}/>)}</div>
 :<div className="lockbox"><div className="lockicon"><Icon name="video"/></div><h3>Nenhum vídeo disponível</h3><p className="muted">{manager?'Cadastre um vídeo do YouTube para iniciar a biblioteca.':'Os vídeos publicados aparecerão aqui.'}</p></div>}
 </>
}

function VideoForm({role,editing,busy,count,onCancel,onSave}:{role:Role;editing:DbVideo|null;busy:boolean;count:number;onCancel:()=>void;onSave:(input:VideoWriteInput)=>Promise<void>}){
 const [title,setTitle]=useState(editing?.title||'')
 const [cat,setCat]=useState(editing?.category||'')
 const [theme,setTheme]=useState(editing?.theme||'')
 const [skill,setSkill]=useState(editing?.skill_code||'')
 const [desc,setDesc]=useState(editing?.description||'')
 const [url,setUrl]=useState(editing?.youtube_url||'')
 const [order,setOrder]=useState(editing?.sort_order||count+1)
 const [published,setPublished]=useState(editing?.published||false)
 const [validation,setValidation]=useState('')

 useEffect(()=>{setValidation('')},[editing?.id])

 async function submit(e:FormEvent){
  e.preventDefault();setValidation('')
  const normalized=normalizeYoutubeUrl(url)
  if(!normalized){setValidation('Informe uma URL ou ID válido do YouTube.');return}
  if(!title.trim()){setValidation('Informe o título do vídeo.');return}
  try{
   await onSave({
    title:title.trim(),
    description:desc.trim(),
    category:cat.trim()||'Geral',
    theme:theme.trim()||'Geral',
    skill_code:skill.trim()||null,
    youtube_url:normalized,
    sort_order:Number(order)||99,
    published
   })
  }catch{}
 }

 return <Card className="video-form-card"><div className="row wrap"><div><div className="kicker">{role==='teacher'?'Professor':'Administrador'}</div><h3>{editing?'Editar vídeo':'Adicionar vídeo'}</h3></div><div className="row wrap"><Badge><Icon name="play"/> YouTube</Badge>{editing&&<Button type="button" variant="light" onClick={onCancel}>Cancelar edição</Button>}</div></div>
 <form className="formgrid" onSubmit={submit}>
  <label className="field">Título<Input required value={title} onChange={e=>setTitle(e.target.value)} placeholder="Título do episódio"/></label>
  <label className="field">Categoria<Input value={cat} onChange={e=>setCat(e.target.value)} placeholder="Ex.: Pontuação"/></label>
  <label className="field">Tema<Input value={theme} onChange={e=>setTheme(e.target.value)} placeholder="Ex.: Vocativo em mensagens"/></label>
  <label className="field">Habilidade<select className="input" value={skill} onChange={e=>setSkill(e.target.value)}><option value="">Sem habilidade vinculada</option>{SKILL_OPTIONS.map(([value,label])=><option key={value} value={value}>{label}</option>)}</select></label>
  <label className="field full-span">Descrição<Textarea value={desc} onChange={e=>setDesc(e.target.value)} placeholder="Resumo do conteúdo"/></label>
  <label className="field">URL ou ID do YouTube<Input required value={url} onChange={e=>setUrl(e.target.value)} placeholder="https://www.youtube.com/watch?v=..."/></label>
  <label className="field">Ordem<Input type="number" min="1" value={order} onChange={e=>setOrder(Number(e.target.value))}/></label>
  <label className="check-field"><input type="checkbox" checked={published} onChange={e=>setPublished(e.target.checked)}/> Publicado</label>
  <div><Button disabled={busy}><Icon name={editing?'check':'plus'}/> {busy?'Salvando...':editing?'Salvar alterações':'Adicionar vídeo'}</Button></div>
 </form>
 {validation&&<div className="notice danger-note" role="alert" aria-live="assertive"><b>Erro:</b> {validation}</div>}
 <p className="small muted video-rule">{role==='teacher'?'Você pode editar, publicar/despublicar e excluir somente os vídeos cadastrados por você.':'Como administrador, você pode gerenciar todos os vídeos.'}</p>
 </Card>
}

function VideoCard({v,role,userId,busy,relatedScenarioCount,onPractice,onEdit,onDelete,onToggle}:{v:DbVideo;role:Role;userId:string;busy:boolean;relatedScenarioCount:number;onPractice:()=>void;onEdit:()=>void;onDelete:()=>void;onToggle:()=>void}){
 const id=youtubeId(v.youtube_url)
 const manage=canManage(role,userId,v)
 const embed=id?`https://www.youtube.com/embed/${id}?rel=0&modestbranding=1`:''
 return <Card className="video-card"><div className="thumb">{id?<iframe src={embed} title={v.title} loading="lazy" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" referrerPolicy="strict-origin-when-cross-origin" allowFullScreen style={{width:'100%',height:'100%',border:0,display:'block'}}/>:<div className="video-placeholder empty"><Icon name="video"/></div>}</div>
 <div className="video-body">
  <div className="row wrap"><Badge tone="gray">{v.category||'Geral'}</Badge>{role!=='student'&&<Badge tone={v.published?'green':'gray'}>{v.published?'Publicado':'Rascunho'}</Badge>}</div>
  <h3>{v.title}</h3><p>{v.description}</p>
  <p className="small muted owner">Tema: {v.theme||'Geral'}{v.skill_code?` • Habilidade: ${skillLabel(v.skill_code)}`:''}</p>
  <p className="small muted owner">Autor: {v.author_name||'PontoChat'}</p>
  <div className="row wrap video-actions">
   {id?<a className="btn light" href={`https://www.youtube.com/watch?v=${id}`} target="_blank" rel="noreferrer"><Icon name="play"/> Abrir no YouTube</a>:<Badge tone="gray">Aguardando URL</Badge>}
   {role==='student'&&v.skill_code&&relatedScenarioCount>0&&<Button onClick={onPractice}><Icon name="message"/> Praticar este conteúdo</Button>}
   {role==='student'&&v.skill_code&&relatedScenarioCount===0&&<Badge tone="gray">Sem cenário publicado desta habilidade</Badge>}
   {manage&&<><Button variant="light" disabled={busy} onClick={onEdit}><Icon name="pen"/> Editar</Button><Button variant="light" disabled={busy} onClick={onToggle}>{v.published?'Despublicar':'Publicar'}</Button><Button variant="danger" disabled={busy} onClick={onDelete}><Icon name="trash"/> Excluir</Button></>}
  </div>
 </div></Card>
}

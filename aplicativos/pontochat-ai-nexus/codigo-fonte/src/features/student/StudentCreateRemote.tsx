import { FormEvent,useEffect,useState } from 'react'
import { Button } from '../../components/ui/Button'
import { Card } from '../../components/ui/Card'
import { Icon } from '../../components/ui/Icon'
import { Textarea } from '../../components/ui/Input'
import { PageHeader } from '../../components/ui/PageHeader'
import { createOwnAuthoredProduction,listOwnAuthoredProductions } from '../../services/domain/studentRecords.service'
import type { DbAuthoredProduction } from '../../types/domain'

export function StudentCreateRemote(){
 const [raw,setRaw]=useState('')
 const [fixed,setFixed]=useState('')
 const [why,setWhy]=useState('')
 const [items,setItems]=useState<DbAuthoredProduction[]>([])
 const [loading,setLoading]=useState(true)
 const [saving,setSaving]=useState(false)
 const [error,setError]=useState('')
 const [success,setSuccess]=useState('')

 async function load(){
  setLoading(true);setError('')
  try{setItems(await listOwnAuthoredProductions())}
  catch(e){setError(e instanceof Error?e.message:'Não foi possível carregar suas criações.')}
  finally{setLoading(false)}
 }

 useEffect(()=>{void load()},[])

 async function submit(e:FormEvent){
  e.preventDefault()
  setSaving(true);setError('');setSuccess('')
  try{
   await createOwnAuthoredProduction({rawText:raw,revisedText:fixed,justification:why})
   setRaw('');setFixed('');setWhy('')
   setSuccess('Criação salva.')
   await load()
  }catch(err){setError(err instanceof Error?err.message:'Não foi possível salvar a criação.')}
  finally{setSaving(false)}
 }

 return <><PageHeader eyebrow="Produção autoral" title="Criar conversa" subtitle="Crie uma situação fictícia, proponha uma reescrita e justifique a escolha de pontuação."/>
  <div className="grid2">
   <Card>
    <form className="formstack compact-top" onSubmit={e=>void submit(e)}>
     <label className="field">Mensagem com ruído<Textarea required value={raw} onChange={e=>setRaw(e.target.value)} placeholder="Ex.: gente precisamos enviar agora o prazo acaba hoje"/></label>
     <label className="field">Versão reescrita<Textarea required value={fixed} onChange={e=>setFixed(e.target.value)} placeholder="Ex.: Gente, precisamos enviar agora! O prazo acaba hoje."/></label>
     <label className="field">Justificativa<Textarea required value={why} onChange={e=>setWhy(e.target.value)} placeholder="Explique o efeito de sentido."/></label>
     {error&&<div className="notice danger-note" role="alert" aria-live="assertive"><b>Erro:</b> {error}</div>}
     {success&&<div className="notice success-note" role="status" aria-live="polite"><b>Sucesso:</b> {success}</div>}
     <Button disabled={saving}><Icon name="check"/> {saving?'Salvando...':'Salvar criação'}</Button>
    </form>
   </Card>
   <Card>
    <h3>Criações salvas</h3>
    {loading?<p className="muted">Carregando suas criações...</p>:items.length?items.map(x=><div className="quizitem" key={x.id}><b>{x.revised_text}</b><p className="small muted">{new Date(x.created_at).toLocaleString('pt-BR')}</p><p className="muted">{x.justification}</p></div>):<p className="muted">Nenhuma criação registrada ainda.</p>}
   </Card>
  </div>
 </>
}

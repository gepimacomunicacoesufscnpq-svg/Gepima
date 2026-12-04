import { useEffect,useState } from 'react'
import { Button } from '../../components/ui/Button'
import { Card } from '../../components/ui/Card'
import { Icon } from '../../components/ui/Icon'
import { PageHeader } from '../../components/ui/PageHeader'
import { Textarea } from '../../components/ui/Input'
import { PERCEPTION } from '../../data/mockData'
import { getOwnPerception,isPerceptionOpen,saveOwnPerception } from '../../services/domain/perception.service'

export function StudentEvaluateRemote(){
 const [loading,setLoading]=useState(true)
 const [saving,setSaving]=useState(false)
 const [open,setOpen]=useState(true)
 const [saved,setSaved]=useState(false)
 const [vals,setVals]=useState<number[]>([4,4,4,4,4])
 const [helped,setHelped]=useState('')
 const [improve,setImprove]=useState('')
 const [error,setError]=useState('')
 const [success,setSuccess]=useState('')

 useEffect(()=>{
  let active=true
  async function load(){
   setLoading(true);setError('')
   try{
    const [isOpen,response]=await Promise.all([isPerceptionOpen(),getOwnPerception()])
    if(!active)return
    setOpen(isOpen)
    if(response){
     setSaved(true)
     setVals([response.q1,response.q2,response.q3,response.q4,response.q5])
     setHelped(response.helped_text||'')
     setImprove(response.improve_text||'')
    }
   }catch(e){if(active)setError(e instanceof Error?e.message:'Não foi possível carregar o questionário.')}
   finally{if(active)setLoading(false)}
  }
  void load()
  return()=>{active=false}
 },[])

 async function save(){
  setSaving(true);setError('');setSuccess('')
  try{
   await saveOwnPerception({values:vals,helpedText:helped,improveText:improve})
   setSaved(true)
   setSuccess('Avaliação salva.')
  }catch(e){setError(e instanceof Error?e.message:'Não foi possível salvar a avaliação.')}
  finally{setSaving(false)}
 }

 if(loading)return <div className="lockbox"><h3>Carregando Avalie o PontoChat...</h3></div>
 if(!open&&!saved)return <div className="lockbox"><div className="lockicon"><Icon name="lock"/></div><h3>Avaliação encerrada</h3><p className="muted">O questionário não está disponível para novas respostas neste momento.</p></div>

 return <><PageHeader eyebrow="Percepção do usuário" title="Avalie o PontoChat" subtitle="Conte como foi sua experiência com o PontoChat. As cinco afirmações originais foram preservadas."/>
  <Card>
   <div className="notice info-note">Escala: 1 = discordo totalmente • 5 = concordo totalmente.</div>
   {PERCEPTION.map((q,i)=>{const inputId=`perception-item-${i+1}`;return <div className="rating-row" key={q}><label htmlFor={inputId}><b>{q}</b></label><input id={inputId} aria-valuetext={`${vals[i]} de 5`} className="slider" type="range" min="1" max="5" value={vals[i]} onChange={e=>setVals(v=>v.map((x,j)=>j===i?Number(e.target.value):x))}/><output htmlFor={inputId} aria-live="polite">{vals[i]} de 5</output></div>})}

   <div className="formstack section-gap">
    <label className="field">O que mais ajudou você? <span className="small muted">(opcional)</span>
     <Textarea maxLength={1500} value={helped} onChange={e=>setHelped(e.target.value)} placeholder="Se quiser, conte o que mais contribuiu para sua aprendizagem ou uso da ferramenta."/>
    </label>
    <label className="field">O que poderia melhorar? <span className="small muted">(opcional)</span>
     <Textarea maxLength={1500} value={improve} onChange={e=>setImprove(e.target.value)} placeholder="Se quiser, indique algo que poderia ser aprimorado."/>
    </label>
   </div>

   {!open&&saved&&<div className="notice info-note">A coleta está fechada para novas respostas, mas sua resposta já registrada pode ser revisada.</div>}
   {error&&<div className="notice danger-note" role="alert" aria-live="assertive"><b>Erro:</b> {error}</div>}
   {success&&<div className="notice success-note" role="status" aria-live="polite"><b>Sucesso:</b> {success}</div>}
   <Button className="eval-save" disabled={saving} onClick={()=>void save()}><Icon name="check"/> {saving?'Salvando...':saved?'Atualizar avaliação':'Salvar avaliação'}</Button>
  </Card>
 </>
}

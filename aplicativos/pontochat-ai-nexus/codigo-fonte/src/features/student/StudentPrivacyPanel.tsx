import { useEffect,useState } from 'react'
import { Badge } from '../../components/ui/Badge'
import { Button } from '../../components/ui/Button'
import { Card } from '../../components/ui/Card'
import { Icon } from '../../components/ui/Icon'
import {
 exportMyData,getAiRuntimePolicy,getMyPrivacyPreferences,listMyPrivacyRequests,
 requestMyPrivacyAction,setMyAiOptOut
} from '../../services/domain/governance.service'

export function StudentPrivacyPanel(){
 const [optOut,setOptOut]=useState<boolean|null>(null)
 const [providerAllowed,setProviderAllowed]=useState<boolean|null>(null)
 const [requests,setRequests]=useState<any[]>([])
 const [busy,setBusy]=useState('')
 const [message,setMessage]=useState('')
 const [error,setError]=useState('')

 async function load(){
  try{
   const [pref,policy,rows]=await Promise.all([
    getMyPrivacyPreferences(),getAiRuntimePolicy(),listMyPrivacyRequests()
   ])
   setOptOut(pref.ai_opt_out)
   setProviderAllowed(policy.provider_call_allowed)
   setRequests(rows)
  }catch(e){setError(e instanceof Error?e.message:'Não foi possível carregar as opções de privacidade.')}
 }
 useEffect(()=>{void load()},[])

 async function toggleAi(){
  if(optOut===null)return
  setBusy('ai');setError('');setMessage('')
  try{
   const next=await setMyAiOptOut(!optOut)
   setOptOut(next.ai_opt_out)
   setMessage(next.ai_opt_out?'Alternativa sem IA ativada.':'Uso da IA reativado, condicionado à política institucional.')
  }catch(e){setError(e instanceof Error?e.message:'Não foi possível alterar sua preferência.')}
  finally{setBusy('')}
 }

 async function download(){
  setBusy('export');setError('');setMessage('')
  try{
   const payload=await exportMyData()
   const blob=new Blob([JSON.stringify(payload,null,2)],{type:'application/json;charset=utf-8'})
   const a=document.createElement('a')
   a.href=URL.createObjectURL(blob)
   a.download=`pontochat-meus-dados-${new Date().toISOString().slice(0,10)}.json`
   a.click()
   URL.revokeObjectURL(a.href)
   setMessage('Exportação preparada somente com seus dados.')
  }catch(e){setError(e instanceof Error?e.message:'Não foi possível exportar seus dados.')}
  finally{setBusy('')}
 }

 async function request(type:'deletion'|'withdrawal'){
  setBusy(type);setError('');setMessage('')
  try{
   await requestMyPrivacyAction(type)
   setMessage(type==='deletion'
    ?'Solicitação de exclusão registrada para análise autorizada.'
    :'Solicitação de retirada da pesquisa registrada para análise autorizada.')
   await load()
  }catch(e){setError(e instanceof Error?e.message:'Não foi possível registrar a solicitação.')}
  finally{setBusy('')}
 }

 return <Card className="section-gap">
  <div className="row wrap">
   <div><div className="kicker">Privacidade e dados</div><h3 style={{margin:'5px 0'}}>Seus controles</h3></div>
   <Badge tone="gray">sem perfilamento</Badge>
  </div>
  <p className="muted">A IA é apoio pedagógico e pode conter erros. Ela não faz diagnóstico, não classifica você, não atribui nota acadêmica e não toma decisões disciplinares ou acadêmicas.</p>

  <div className="grid2 compact-top">
   <div className="feedbackbox">
    <b>Uso de IA</b>
    <p className="small muted">Você pode usar uma alternativa pedagógica sem IA. Quando ativada, o backend usa somente o fallback pedagógico curado.</p>
    <Button variant={optOut?'success':'light'} disabled={busy==='ai'||optOut===null} onClick={()=>void toggleAi()}>
     <Icon name="shield"/> {busy==='ai'?'Atualizando...':optOut?'Modo sem IA ativo':'Usar sem IA'}
    </Button>
    {providerAllowed===false&&<p className="small muted">A chamada externa também está bloqueada pela política institucional até validação dos requisitos de governança.</p>}
   </div>

   <div className="feedbackbox">
    <b>Exportação e solicitações</b>
    <p className="small muted">Você pode baixar uma cópia dos próprios registros e solicitar exclusão ou retirada. Solicitações irreversíveis passam por análise autorizada para respeitar o protocolo aprovado.</p>
    <div className="row wrap">
     <Button variant="light" disabled={Boolean(busy)} onClick={()=>void download()}><Icon name="chart"/> Exportar meus dados</Button>
     <Button variant="light" disabled={Boolean(busy)} onClick={()=>void request('withdrawal')}>Solicitar retirada</Button>
     <Button variant="danger" disabled={Boolean(busy)} onClick={()=>void request('deletion')}><Icon name="trash"/> Solicitar exclusão</Button>
    </div>
   </div>
  </div>

  {requests.length>0&&<div className="small muted compact-top">Solicitações registradas: {requests.map(r=>`${r.request_type==='deletion'?'exclusão':'retirada'} — ${r.status}`).join(' • ')}</div>}
  {message&&<div className="notice success-note" role="status" aria-live="polite"><b>Sucesso:</b> {message}</div>}
  {error&&<div className="notice danger-note" role="alert" aria-live="assertive"><b>Erro:</b> {error}</div>}
 </Card>
}

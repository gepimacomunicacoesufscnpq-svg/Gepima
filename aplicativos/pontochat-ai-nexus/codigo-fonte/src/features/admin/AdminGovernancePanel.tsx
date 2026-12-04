import { useEffect,useState } from 'react'
import { Badge } from '../../components/ui/Badge'
import { Button } from '../../components/ui/Button'
import { Card } from '../../components/ui/Card'
import {
 getGovernanceAdminSummary,listAdminPrivacyRequests,resolvePrivacyRequest,setAiGovernance
} from '../../services/domain/governance.service'
import type { AiRuntimePolicy } from '../../services/domain/governance.service'

export function AdminGovernancePanel(){
 const [summary,setSummary]=useState<any|null>(null)
 const [requests,setRequests]=useState<any[]>([])
 const [busy,setBusy]=useState('')
 const [error,setError]=useState('')
 const [message,setMessage]=useState('')

 async function load(){
  try{
   const [s,r]=await Promise.all([getGovernanceAdminSummary(),listAdminPrivacyRequests()])
   setSummary(s);setRequests(r)
  }catch(e){setError(e instanceof Error?e.message:'Não foi possível carregar a governança.')}
 }
 useEffect(()=>{void load()},[])

 async function updatePolicy(next:Partial<AiRuntimePolicy>){
  if(!summary)return
  const p=summary.ai_policy as AiRuntimePolicy
  setBusy('policy');setError('');setMessage('')
  try{
   await setAiGovernance({
    masterEnabled:next.master_enabled??p.master_enabled,
    paidServicesConfirmed:next.paid_services_confirmed??p.paid_services_confirmed,
    dataSharingDisabledConfirmed:next.optional_data_sharing_disabled_confirmed??p.optional_data_sharing_disabled_confirmed
   })
   setMessage('Política de IA atualizada no backend.')
   await load()
  }catch(e){setError(e instanceof Error?e.message:'Não foi possível atualizar a política.')}
  finally{setBusy('')}
 }

 async function markReview(id:string){
  setBusy(id);setError('');setMessage('')
  try{
   await resolvePrivacyRequest(id,'in_review')
   setMessage('Solicitação marcada como em análise.')
   await load()
  }catch(e){setError(e instanceof Error?e.message:'Não foi possível atualizar a solicitação.')}
  finally{setBusy('')}
 }

 if(!summary)return <Card className="section-gap"><h3>Privacidade, ética e governança</h3>{error?<div className="notice danger-note">{error}</div>:<p className="muted">Carregando controles...</p>}</Card>

 const p=summary.ai_policy as AiRuntimePolicy
 return <Card className="section-gap">
  <div className="row wrap">
   <div><div className="kicker">Privacidade, ética e governança</div><h3 style={{margin:'5px 0'}}>Controle operacional da IA</h3></div>
   <Badge tone={p.provider_call_allowed?'green':'gray'}>{p.provider_call_allowed?'Gemini autorizada':'fallback obrigatório'}</Badge>
  </div>

  <div className="grid3 compact-top">
   <div className="feedbackbox"><b>Chamada externa</b><p className="small muted">{p.master_enabled?'Módulo habilitado':'Módulo desabilitado'}</p><Button variant={p.master_enabled?'success':'light'} disabled={busy==='policy'} onClick={()=>void updatePolicy({master_enabled:!p.master_enabled})}>{p.master_enabled?'IA habilitada':'IA desabilitada'}</Button></div>
   <div className="feedbackbox"><b>Paid Services / Cloud Billing</b><p className="small muted">Confirme somente após verificar a configuração do projeto usado na coleta.</p><Button variant={p.paid_services_confirmed?'success':'light'} disabled={busy==='policy'} onClick={()=>void updatePolicy({paid_services_confirmed:!p.paid_services_confirmed})}>{p.paid_services_confirmed?'Confirmado':'Não confirmado'}</Button></div>
   <div className="feedbackbox"><b>Compartilhamento opcional de logs</b><p className="small muted">A coleta exige que não haja compartilhamento voluntário de datasets/logs com conteúdo dos participantes.</p><Button variant={p.optional_data_sharing_disabled_confirmed?'success':'light'} disabled={busy==='policy'} onClick={()=>void updatePolicy({optional_data_sharing_disabled_confirmed:!p.optional_data_sharing_disabled_confirmed})}>{p.optional_data_sharing_disabled_confirmed?'Desativado — confirmado':'A confirmar'}</Button></div>
  </div>

  <div className="notice info-note"><b>Regra operacional:</b> Gemini só é chamada quando os três controles permitem. Caso contrário, a Edge Function responde por fallback pedagógico sem IA generativa. O provedor informa retenção técnica de até {p.provider_retention_days} dias para monitoramento de abuso.</div>

  <div className="grid3 compact-top">
   <div className="feedbackbox"><b>Logs técnicos — 30 dias</b><br/>{summary.technical_logs_30d}<div className="small muted">sem prompt/resposta; identificador pseudonimizado</div></div>
   <div className="feedbackbox"><b>Solicitações abertas</b><br/>{summary.privacy_requests_open}<div className="small muted">exclusão/retirada</div></div>
   <div className="feedbackbox"><b>Uso vedado</b><br/>6 categorias<div className="small muted">diagnóstico, perfilamento, classificação, nota acadêmica e decisões</div></div>
  </div>

  <div className="section-gap"><h3>Retenção</h3>
   <p className="muted">O sistema não inventa prazo para dados de pesquisa. Categorias locais permanecem sem descarte automático até o prazo aprovado ser parametrizado.</p>
   <div className="tablewrap" tabIndex={0} role="region" aria-label="Tabela com rolagem horizontal"><table className="table"><thead><tr><th>Categoria</th><th>Prazo</th><th>Status</th><th>Automático</th></tr></thead><tbody>
    {summary.retention_policies.map((r:any)=><tr key={r.data_category}><td><b>{r.data_category}</b></td><td>{r.retention_days?`${r.retention_days} dias`:'aguardando protocolo'}</td><td>{r.policy_status}</td><td>{r.auto_delete?'sim':'não'}</td></tr>)}
   </tbody></table></div>
  </div>

  <div className="section-gap"><h3>Solicitações de participantes</h3>
   {requests.length?<div className="tablewrap" tabIndex={0} role="region" aria-label="Tabela com rolagem horizontal"><table className="table"><thead><tr><th>Tipo</th><th>Status</th><th>Data</th><th>Ação</th></tr></thead><tbody>
    {requests.slice(0,20).map((r:any)=><tr key={r.id}><td>{r.request_type==='deletion'?'Exclusão':'Retirada'}</td><td>{r.status}</td><td>{new Date(r.requested_at).toLocaleDateString('pt-BR')}</td><td>{r.status==='requested'?<Button variant="light" disabled={busy===r.id} onClick={()=>void markReview(r.id)}>Iniciar análise</Button>:'—'}</td></tr>)}
   </tbody></table></div>:<p className="muted">Nenhuma solicitação registrada.</p>}
  </div>

  {message&&<div className="notice success-note" role="status" aria-live="polite"><b>Sucesso:</b> {message}</div>}
  {error&&<div className="notice danger-note" role="alert" aria-live="assertive"><b>Erro:</b> {error}</div>}
 </Card>
}

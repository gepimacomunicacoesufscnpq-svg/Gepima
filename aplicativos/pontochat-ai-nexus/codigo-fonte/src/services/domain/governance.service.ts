import { domainClient,assertNoError } from './client'

export type AiRuntimePolicy={
 master_enabled:boolean
 paid_services_confirmed:boolean
 optional_data_sharing_disabled_confirmed:boolean
 provider_retention_days:number
 policy_version:string
 reviewed_at:string|null
 provider_call_allowed:boolean
 forbidden_uses:string[]
}

export type PrivacyPreferences={ai_opt_out:boolean}

export async function getAiRuntimePolicy():Promise<AiRuntimePolicy>{
 const {data,error}=await domainClient().rpc('get_ai_runtime_policy')
 assertNoError(error)
 return data as AiRuntimePolicy
}

export async function setAiGovernance(input:{
 masterEnabled:boolean
 paidServicesConfirmed:boolean
 dataSharingDisabledConfirmed:boolean
}):Promise<AiRuntimePolicy>{
 const {data,error}=await domainClient().rpc('set_ai_governance',{
  target_master_enabled:input.masterEnabled,
  target_paid_services_confirmed:input.paidServicesConfirmed,
  target_optional_data_sharing_disabled_confirmed:input.dataSharingDisabledConfirmed
 })
 assertNoError(error)
 return data as AiRuntimePolicy
}

export async function getMyPrivacyPreferences():Promise<PrivacyPreferences>{
 const {data,error}=await domainClient().rpc('get_my_privacy_preferences')
 assertNoError(error)
 return data as PrivacyPreferences
}

export async function setMyAiOptOut(optOut:boolean):Promise<PrivacyPreferences>{
 const {data,error}=await domainClient().rpc('set_my_ai_opt_out',{target_opt_out:optOut})
 assertNoError(error)
 return data as PrivacyPreferences
}

export async function exportMyData(){
 const {data,error}=await domainClient().rpc('export_my_data')
 assertNoError(error)
 return data as Record<string,unknown>
}

export async function requestMyPrivacyAction(type:'deletion'|'withdrawal'){
 const {data,error}=await domainClient().rpc('request_my_privacy_action',{target_type:type})
 assertNoError(error)
 return String(data)
}

export async function listMyPrivacyRequests(){
 const {data,error}=await domainClient()
  .from('privacy_requests')
  .select('id,request_type,status,requested_at,resolved_at')
  .order('requested_at',{ascending:false})
 assertNoError(error)
 return data||[]
}

export async function getGovernanceAdminSummary(){
 const {data,error}=await domainClient().rpc('get_governance_admin_summary')
 assertNoError(error)
 return data as {
  ai_policy:AiRuntimePolicy
  privacy_requests_open:number
  technical_logs_30d:number
  technical_logs_with_content:number
  retention_policies:Array<{
   data_category:string
   retention_days:number|null
   auto_delete:boolean
   policy_status:string
   rule_text:string
   source_document:string
  }>
 }
}

export async function listAdminPrivacyRequests(){
 const {data,error}=await domainClient()
  .from('privacy_requests')
  .select('id,user_id,request_type,status,requested_at,resolved_at,admin_note')
  .order('requested_at',{ascending:false})
  .limit(100)
 assertNoError(error)
 return data||[]
}

export async function resolvePrivacyRequest(id:string,status:'in_review'|'approved'|'rejected'|'completed',note?:string){
 const {data,error}=await domainClient().rpc('admin_resolve_privacy_request',{
  target_request:id,target_status:status,target_note:note||null
 })
 assertNoError(error)
 return data
}

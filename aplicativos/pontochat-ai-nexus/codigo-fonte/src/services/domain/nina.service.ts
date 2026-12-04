import { domainClient,assertNoError } from './client'
import type { DbNinaMessage,NinaAiResponse,NinaMode } from '../../types/domain'

export async function listOwnNinaMessages(conversationId?:string):Promise<DbNinaMessage[]>{
 let query=domainClient()
  .from('nina_messages')
  .select('id,user_id,conversation_id,role,content,metadata,request_id,mode,prompt_version,model,risk_flags,fallback_used,scenario_id,simulator_attempt_id,created_at')
  .order('created_at',{ascending:true})

 if(conversationId)query=query.eq('conversation_id',conversationId)

 const {data,error}=await query
 assertNoError(error)
 return (data||[]) as DbNinaMessage[]
}

export async function askNina(input:{
 mode:NinaMode
 text:string
 conversationId?:string
 persistMessages?:boolean
 scenarioId?:string
 simulatorAttemptId?:string
 attempt2?:string
 justification?:string
 skill?:string
}):Promise<NinaAiResponse>{
 const client=domainClient()
 const {data,error}=await client.functions.invoke('pontochat-ai',{
  body:{
   mode:input.mode,
   text:input.text,
   conversationId:input.conversationId,
   persistMessages:Boolean(input.persistMessages),
   scenarioId:input.scenarioId,
   simulatorAttemptId:input.simulatorAttemptId,
   attempt2:input.attempt2,
   justification:input.justification,
   skill:input.skill
  }
 })
 if(error)throw new Error(error.message||'Não foi possível acessar a Nina IA.')
 if(!data?.ok)throw new Error(data?.error||'A Nina IA não retornou uma resposta válida.')
 return data as NinaAiResponse
}

export async function adminNinaStats(daysBack=30){
 const {data,error}=await domainClient().rpc('get_nina_ai_stats_admin',{days_back:daysBack})
 assertNoError(error)
 return data||[]
}

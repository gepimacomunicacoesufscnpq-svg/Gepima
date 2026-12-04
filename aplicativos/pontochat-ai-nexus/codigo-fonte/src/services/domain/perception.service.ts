import { domainClient,assertNoError } from './client'
import { getOwnStudentClass } from './diagnostics.service'
import type { DbPerceptionResponse,PerceptionAggregateReport } from '../../types/domain'

export async function isPerceptionOpen(){
 const {data,error}=await domainClient().rpc('is_perception_open')
 assertNoError(error)
 return Boolean(data)
}

export async function setPerceptionOpen(open:boolean){
 const {data,error}=await domainClient().rpc('set_perception_open',{target_open:open})
 assertNoError(error)
 return Boolean(data)
}

export async function getOwnPerception():Promise<DbPerceptionResponse|null>{
 const client=domainClient()
 const {data:userData,error:userError}=await client.auth.getUser()
 assertNoError(userError)
 const uid=userData.user?.id
 if(!uid)throw new Error('Usuário não autenticado.')

 const {data,error}=await client.from('perception_responses')
  .select('id,user_id,class_id,q1,q2,q3,q4,q5,average,helped_text,improve_text,submitted_at,updated_at')
  .eq('user_id',uid)
  .maybeSingle()
 assertNoError(error)
 return (data||null) as DbPerceptionResponse|null
}

export async function saveOwnPerception(input:{
 values:number[]
 helpedText?:string
 improveText?:string
}):Promise<DbPerceptionResponse>{
 if(input.values.length!==5)throw new Error('O questionário deve conter cinco respostas.')
 if(input.values.some(v=>!Number.isInteger(v)||v<1||v>5))throw new Error('Cada resposta deve estar entre 1 e 5.')

 const client=domainClient()
 const {data:userData,error:userError}=await client.auth.getUser()
 assertNoError(userError)
 const uid=userData.user?.id
 if(!uid)throw new Error('Usuário não autenticado.')

 const classId=await getOwnStudentClass()
 if(!classId)throw new Error('Aluno sem turma ativa.')

 const existing=await getOwnPerception()
 const payload={
  user_id:uid,
  class_id:classId,
  q1:input.values[0],q2:input.values[1],q3:input.values[2],q4:input.values[3],q5:input.values[4],
  helped_text:input.helpedText?.trim()||null,
  improve_text:input.improveText?.trim()||null
 }

 if(existing){
  const {data,error}=await client.from('perception_responses')
   .update(payload)
   .eq('id',existing.id)
   .select('id,user_id,class_id,q1,q2,q3,q4,q5,average,helped_text,improve_text,submitted_at,updated_at')
   .single()
  assertNoError(error)
  return data as DbPerceptionResponse
 }

 const open=await isPerceptionOpen()
 if(!open)throw new Error('A coleta está encerrada para novas respostas.')

 const {data,error}=await client.from('perception_responses')
  .insert(payload)
  .select('id,user_id,class_id,q1,q2,q3,q4,q5,average,helped_text,improve_text,submitted_at,updated_at')
  .single()
 assertNoError(error)
 return data as DbPerceptionResponse
}

export async function getTeacherPerceptionReport(classId?:string|null):Promise<PerceptionAggregateReport>{
 const {data,error}=await domainClient().rpc('get_teacher_perception_report',{
  target_class:classId||null
 })
 assertNoError(error)
 return data as PerceptionAggregateReport
}

export async function getAdminPerceptionReport():Promise<PerceptionAggregateReport>{
 const {data,error}=await domainClient().rpc('get_admin_perception_report')
 assertNoError(error)
 return data as PerceptionAggregateReport
}

import { domainClient,assertNoError } from './client'
import { getOwnStudentClass } from './diagnostics.service'
import type { DbAuthoredProduction,DbNinaMessage,DbPerceptionResponse } from '../../types/domain'

export async function listVisibleNinaMessages():Promise<DbNinaMessage[]>{
 const {data,error}=await domainClient().from('nina_messages').select('*').order('created_at')
 assertNoError(error);return (data||[]) as DbNinaMessage[]
}
export async function listVisiblePerception():Promise<DbPerceptionResponse[]>{
 const {data,error}=await domainClient().from('perception_responses').select('*')
 assertNoError(error);return (data||[]) as DbPerceptionResponse[]
}
export async function listVisibleAuthoredProductions():Promise<DbAuthoredProduction[]>{
 const {data,error}=await domainClient().from('authored_productions').select('*').order('created_at',{ascending:false})
 assertNoError(error);return (data||[]) as DbAuthoredProduction[]
}

export async function listOwnAuthoredProductions():Promise<DbAuthoredProduction[]>{
 const client=domainClient()
 const {data:userData,error:userError}=await client.auth.getUser()
 assertNoError(userError)
 const uid=userData.user?.id
 if(!uid)throw new Error('Usuário não autenticado.')
 const {data,error}=await client.from('authored_productions')
  .select('*').eq('student_id',uid).order('created_at',{ascending:false})
 assertNoError(error);return (data||[]) as DbAuthoredProduction[]
}

export async function createOwnAuthoredProduction(input:{rawText:string;revisedText:string;justification:string}):Promise<DbAuthoredProduction>{
 const client=domainClient()
 const {data:userData,error:userError}=await client.auth.getUser()
 assertNoError(userError)
 const uid=userData.user?.id
 if(!uid)throw new Error('Usuário não autenticado.')
 const classId=await getOwnStudentClass()
 if(!classId)throw new Error('Nenhuma turma ativa vinculada ao seu perfil.')
 const {data,error}=await client.from('authored_productions')
  .insert({student_id:uid,class_id:classId,raw_text:input.rawText,revised_text:input.revisedText,justification:input.justification})
  .select('*').single()
 assertNoError(error)
 return data as DbAuthoredProduction
}

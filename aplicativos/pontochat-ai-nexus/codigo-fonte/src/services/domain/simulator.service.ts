import { domainClient,assertNoError } from './client'
import { resolveCurrentStudentClassId } from './classes.service'
import type { DbScenario,DbSimulatorAttempt } from '../../types/domain'

const SCENARIO_PUBLIC_FIELDS='id,code,title,context_text,category,skill_code,difficulty,original_message,teacher_reply,mission,published,created_by,created_at,updated_at'
const ATTEMPT_FIELDS='id,scenario_id,student_id,class_id,attempt_1,skill_code_snapshot,ai_feedback,feedback_text,feedback_at,attempt_2,attempt_2_at,justification,justification_at,status,comparison_json,compared_at,reference_revision_snapshot,started_at,completed_at,updated_at'

export async function getOwnSimulatorClass():Promise<string|null>{
 return resolveCurrentStudentClassId()
}

export async function listPublishedSimulatorScenarios():Promise<DbScenario[]>{
 const {data,error}=await domainClient()
  .from('scenarios')
  .select(SCENARIO_PUBLIC_FIELDS)
  .eq('published',true)
  .order('updated_at',{ascending:false})
 assertNoError(error)
 return (data||[]) as unknown as DbScenario[]
}

export async function loadLatestOwnSimulatorAttempt(scenarioId:string,classId:string):Promise<DbSimulatorAttempt|null>{
 const client=domainClient()
 const {data:userData,error:userError}=await client.auth.getUser()
 assertNoError(userError)
 const uid=userData.user?.id
 if(!uid)return null
 const {data,error}=await client.from('simulator_attempts')
  .select(ATTEMPT_FIELDS)
  .eq('student_id',uid)
  .eq('scenario_id',scenarioId)
  .eq('class_id',classId)
  .order('started_at',{ascending:false})
  .limit(1)
  .maybeSingle()
 assertNoError(error)
 return data as unknown as DbSimulatorAttempt|null
}

function rpcRow(data:unknown):DbSimulatorAttempt{
 const row=Array.isArray(data)?data[0]:data
 if(!row)throw new Error('O backend não retornou a tentativa.')
 return row as DbSimulatorAttempt
}

export async function startSimulatorAttempt(scenarioId:string,classId:string,attempt1:string):Promise<DbSimulatorAttempt>{
 const {data,error}=await domainClient().rpc('start_simulator_attempt',{
  target_scenario:scenarioId,
  target_class:classId,
  target_attempt_1:attempt1
 })
 assertNoError(error)
 return rpcRow(data)
}

export async function reviseSimulatorAttempt(attemptId:string,attempt2:string):Promise<DbSimulatorAttempt>{
 const {data,error}=await domainClient().rpc('revise_simulator_attempt',{
  target_attempt:attemptId,
  target_attempt_2:attempt2
 })
 assertNoError(error)
 return rpcRow(data)
}

export async function justifySimulatorAttempt(attemptId:string,justification:string):Promise<DbSimulatorAttempt>{
 const {data,error}=await domainClient().rpc('justify_simulator_attempt',{
  target_attempt:attemptId,
  target_justification:justification
 })
 assertNoError(error)
 return rpcRow(data)
}

export async function completeSimulatorAttempt(attemptId:string):Promise<DbSimulatorAttempt>{
 const {data,error}=await domainClient().rpc('complete_simulator_attempt',{
  target_attempt:attemptId
 })
 assertNoError(error)
 return rpcRow(data)
}

export async function listVisibleSimulatorAttempts():Promise<DbSimulatorAttempt[]>{
 const {data,error}=await domainClient()
  .from('simulator_attempts')
  .select(ATTEMPT_FIELDS)
  .order('started_at',{ascending:false})
 assertNoError(error)
 return (data||[]) as unknown as DbSimulatorAttempt[]
}

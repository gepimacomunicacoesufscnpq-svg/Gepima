import { domainClient,assertNoError } from './client'
import type { DbScenario,ScenarioWriteInput } from '../../types/domain'

const PUBLIC_FIELDS='id,code,title,context_text,category,skill_code,difficulty,original_message,teacher_reply,mission,published,created_by,created_at,updated_at'
const MANAGER_FIELDS='id,code,title,context_text,category,skill_code,difficulty,original_message,teacher_reply,mission,hint_text,reference_revision,explanation,published,created_by,created_at,updated_at'

function slugCode(){
 return `SCN-${Date.now().toString(36).toUpperCase()}-${Math.random().toString(36).slice(2,7).toUpperCase()}`
}

export async function listPublishedScenarios():Promise<DbScenario[]>{
 const {data,error}=await domainClient()
  .from('scenarios')
  .select(PUBLIC_FIELDS)
  .eq('published',true)
  .order('updated_at',{ascending:false})
 assertNoError(error)
 return (data||[]) as unknown as DbScenario[]
}

export async function listManageableScenarios(){
 const {data,error}=await domainClient()
  .from('scenarios')
  .select(MANAGER_FIELDS)
  .order('updated_at',{ascending:false})
 assertNoError(error)
 return (data||[]) as Array<DbScenario & {hint_text:string;reference_revision:string;explanation:string}>
}

export async function createScenario(input:ScenarioWriteInput){
 const client=domainClient()
 const {data:userData,error:userError}=await client.auth.getUser()
 assertNoError(userError)
 const uid=userData.user?.id
 if(!uid)throw new Error('Usuário não autenticado.')

  const {data,error}=await client.from('scenarios')
   .insert({
    code:slugCode(),
    title:input.title,
    context_text:input.context_text,
    original_message:input.noise_message,
    teacher_reply:input.dialogue_text,
    category:'Cenário autoral',
    skill_code:input.skill_code,
    difficulty:input.difficulty,
    mission:input.mission,
    hint_text:input.hint_text,
    reference_revision:input.reference_revision,
    explanation:input.explanation,
    published:input.published,
    created_by:uid
   })
  .select(MANAGER_FIELDS)
  .single()
 assertNoError(error)
 return data
}

export async function updateScenario(id:string,input:ScenarioWriteInput){
  const {data,error}=await domainClient().from('scenarios')
   .update({
    title:input.title,
    context_text:input.context_text,
    original_message:input.noise_message,
    teacher_reply:input.dialogue_text,
    skill_code:input.skill_code,
    difficulty:input.difficulty,
    mission:input.mission,
    hint_text:input.hint_text,
    reference_revision:input.reference_revision,
    explanation:input.explanation,
    published:input.published
   })
  .eq('id',id)
  .select(MANAGER_FIELDS)
  .single()
 assertNoError(error)
 return data
}

export async function setScenarioPublished(id:string,published:boolean){
 const {data,error}=await domainClient().from('scenarios')
  .update({published})
  .eq('id',id)
  .select(MANAGER_FIELDS)
  .single()
 assertNoError(error)
 return data
}

export async function deleteScenario(id:string){
 const {error}=await domainClient().from('scenarios').delete().eq('id',id)
 assertNoError(error)
}

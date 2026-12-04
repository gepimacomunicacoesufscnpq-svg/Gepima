import { domainClient,assertNoError } from './client'
import type { LearningTransitionDirection } from '../../types/domain'

export async function recordLearningTransition(input:{
 direction:LearningTransitionDirection
 skillCode:string
 videoId?:string
 scenarioId?:string
}){
 const client=domainClient()
 const {data:userData,error:userError}=await client.auth.getUser()
 assertNoError(userError)
 const uid=userData.user?.id
 if(!uid)throw new Error('Usuário não autenticado.')

 const {error}=await client.from('learning_content_transitions').insert({
  student_id:uid,
  direction:input.direction,
  skill_code:input.skillCode,
  video_id:input.videoId||null,
  scenario_id:input.scenarioId||null
 })
 assertNoError(error)
}

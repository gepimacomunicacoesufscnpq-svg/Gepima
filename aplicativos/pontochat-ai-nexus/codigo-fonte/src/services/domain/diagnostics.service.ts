import { domainClient,assertNoError } from './client'
import { resolveCurrentStudentClassId } from './classes.service'
import type {
 DbClass,DbClassMembership,DbDiagnosticAnswer,DbDiagnosticAnswerKey,DbDiagnosticAttempt,
 DbDiagnosticOption,DbDiagnosticQuestion,DbDiagnosticRelease,DbDiagnosticSet,DbDiagnosticSkill,
 DiagnosticReviewItem,DiagnosticSkillResult
} from '../../types/domain'

const SKILL_ORDER=['vocativo','pergunta','ambiguidade','enumeracao','urgencia','contraste','condicao','formalidade','fala_citada','clareza']

export interface DiagnosticQuestionBundle{
 question:DbDiagnosticQuestion
 options:DbDiagnosticOption[]
}

export interface StudentDiagnosticBundle{
 set:DbDiagnosticSet
 questions:DiagnosticQuestionBundle[]
 attempt:DbDiagnosticAttempt|null
 selected:Record<string,string>
 review:DiagnosticReviewItem[]
 skills:DiagnosticSkillResult[]
}

export interface TeacherDiagnosticOverview{
 classes:DbClass[]
 memberships:DbClassMembership[]
 profiles:{id:string;full_name:string;role:string;active:boolean}[]
 sets:DbDiagnosticSet[]
 releases:DbDiagnosticRelease[]
 attempts:DbDiagnosticAttempt[]
 skillMatrix:DiagnosticSkillResult[]
}

export async function listDiagnosticSkills():Promise<DbDiagnosticSkill[]>{
 const {data,error}=await domainClient().from('diagnostic_skills').select('*').eq('active',true).order('sort_order')
 assertNoError(error);return (data||[]) as DbDiagnosticSkill[]
}

export async function getOwnStudentClass():Promise<string|null>{
 return resolveCurrentStudentClassId()
}

export async function listAvailableDiagnosticSets():Promise<DbDiagnosticSet[]>{
 const {data,error}=await domainClient()
  .from('diagnostic_sets')
  .select('*')
  .eq('active',true)
  .in('code',['PONTOCHAT-DIAG-INICIAL-V1','PONTOCHAT-DIAG-FINAL-V1'])
  .order('kind')
 assertNoError(error)
 return (data||[]) as DbDiagnosticSet[]
}

async function loadQuestions(setId:string):Promise<DiagnosticQuestionBundle[]>{
 const client=domainClient()
 const {data:qData,error:qError}=await client.from('diagnostic_questions')
  .select('*').eq('diagnostic_set_id',setId).eq('active',true).order('sort_order')
 assertNoError(qError)
 const questions=(qData||[]) as DbDiagnosticQuestion[]
 if(!questions.length)return []
 const ids=questions.map(q=>q.id)
 const {data:oData,error:oError}=await client.from('diagnostic_options')
  .select('*').in('question_id',ids).eq('active',true).order('sort_order')
 assertNoError(oError)
 const options=(oData||[]) as DbDiagnosticOption[]
 return questions.map(q=>({question:q,options:options.filter(o=>o.question_id===q.id)}))
}

async function loadOwnAttempt(setId:string,classId:string):Promise<DbDiagnosticAttempt|null>{
 const client=domainClient()
 const {data:userData,error:userError}=await client.auth.getUser();assertNoError(userError)
 const uid=userData.user?.id;if(!uid)return null
 const {data,error}=await client.from('diagnostic_attempts').select('*')
  .eq('student_id',uid).eq('diagnostic_set_id',setId).eq('class_id',classId).maybeSingle()
 assertNoError(error)
 return data as DbDiagnosticAttempt|null
}

async function loadAnswers(attemptId:string):Promise<DbDiagnosticAnswer[]>{
 const {data,error}=await domainClient().from('diagnostic_answers').select('*').eq('attempt_id',attemptId)
 assertNoError(error);return (data||[]) as DbDiagnosticAnswer[]
}

function skillMatrix(review:DiagnosticReviewItem[],skills:DbDiagnosticSkill[]):DiagnosticSkillResult[]{
 return skills.map(s=>{
  const rows=review.filter(r=>r.skillCode===s.code)
  const correct=rows.filter(r=>r.isCorrect).length
  return {code:s.code,label:s.label,correct,total:rows.length,percentage:rows.length?Math.round(correct/rows.length*100):0}
 }).sort((a,b)=>SKILL_ORDER.indexOf(a.code)-SKILL_ORDER.indexOf(b.code))
}

async function buildReview(
 bundle:DiagnosticQuestionBundle[],answers:DbDiagnosticAnswer[],skills:DbDiagnosticSkill[]
):Promise<{review:DiagnosticReviewItem[];skills:DiagnosticSkillResult[]}>{
 if(!answers.length)return {review:[],skills:[]}
 const client=domainClient()
 const qids=bundle.map(b=>b.question.id)
 const {data:kData,error:kError}=await client.from('diagnostic_answer_keys')
  .select('question_id,correct_option_id,explanation').in('question_id',qids)
 assertNoError(kError)
 const keys=(kData||[]) as DbDiagnosticAnswerKey[]
 const skillMap=Object.fromEntries(skills.map(s=>[s.code,s.label]))
 const review:DiagnosticReviewItem[]=bundle.map(b=>{
  const answer=answers.find(a=>a.question_id===b.question.id)
  const key=keys.find(k=>k.question_id===b.question.id)
  const selected=b.options.find(o=>o.id===answer?.selected_option_id)
  const correct=b.options.find(o=>o.id===key?.correct_option_id)
  return {
   questionId:b.question.id,
   skillCode:b.question.skill_code,
   skillLabel:skillMap[b.question.skill_code]||b.question.skill_code,
   prompt:b.question.prompt,
   selectedOptionId:answer?.selected_option_id||'',
   selectedOptionText:selected?.option_text||'—',
   correctOptionId:key?.correct_option_id||'',
   correctOptionText:correct?.option_text||'—',
   isCorrect:Boolean(answer&&key&&answer.selected_option_id===key.correct_option_id),
   feedback:key?.explanation||b.question.general_feedback
  }
 })
 return {review,skills:skillMatrix(review,skills)}
}

export async function loadStudentDiagnostics():Promise<{classId:string|null;bundles:StudentDiagnosticBundle[];skills:DbDiagnosticSkill[]}>{
  const classId=await getOwnStudentClass()
  if(!classId)return {classId:null,bundles:[],skills:[]}
  const [sets,skills]=await Promise.all([listAvailableDiagnosticSets(),listDiagnosticSkills()])
  const {data:releases,error:releasesError}=await domainClient().from('diagnostic_releases')
   .select('diagnostic_set_id,active').eq('class_id',classId).eq('active',true)
  assertNoError(releasesError)
  const releasedSetIds=new Set((releases||[]).map(r=>r.diagnostic_set_id))
  const bundles:StudentDiagnosticBundle[]=[]
  for(const set of sets){
   const questions=await loadQuestions(set.id)
   const attempt=await loadOwnAttempt(set.id,classId)
   if(set.kind==='final' && !releasedSetIds.has(set.id) && attempt?.status!=='submitted')continue
   const answers=attempt?await loadAnswers(attempt.id):[]
   const selected=Object.fromEntries(answers.map(a=>[a.question_id,a.selected_option_id]))
   const built=attempt?.status==='submitted'?await buildReview(questions,answers,skills):{review:[],skills:[]}
   bundles.push({set,questions,attempt,selected,review:built.review,skills:built.skills})
  }
  return {classId,bundles,skills}
}

export async function submitStudentDiagnostic(
 setId:string,classId:string,selections:Record<string,string>
):Promise<{score:number;correct_count:number;total_count:number}>{
 const client=domainClient()
 const {data:userData,error:userError}=await client.auth.getUser();assertNoError(userError)
 const uid=userData.user?.id
 if(!uid)throw new Error('Usuário não autenticado.')

 let {data:attempt,error:attemptError}=await client.from('diagnostic_attempts').select('*')
  .eq('student_id',uid).eq('diagnostic_set_id',setId).eq('class_id',classId).maybeSingle()
 assertNoError(attemptError)

 if(!attempt){
  const created=await client.from('diagnostic_attempts')
   .insert({diagnostic_set_id:setId,student_id:uid,class_id:classId})
   .select('*').single()
  assertNoError(created.error);attempt=created.data
 }
 if(attempt.status==='submitted')throw new Error('Diagnóstico já submetido.')

 const rows=Object.entries(selections).map(([question_id,selected_option_id])=>({
  attempt_id:attempt.id,question_id,selected_option_id
 }))
 const answerRes=await client.from('diagnostic_answers').upsert(rows,{onConflict:'attempt_id,question_id'})
 assertNoError(answerRes.error)

 const result=await client.rpc('submit_diagnostic_attempt',{target_attempt:attempt.id})
 assertNoError(result.error)
 const row=Array.isArray(result.data)?result.data[0]:result.data
 if(!row)throw new Error('O servidor não retornou o resultado.')
 return {score:Number(row.score),correct_count:Number(row.correct_count),total_count:Number(row.total_count)}
}

export async function loadTeacherDiagnosticOverview():Promise<TeacherDiagnosticOverview>{
 const client=domainClient()
 const {data:userData,error:userError}=await client.auth.getUser();assertNoError(userError)
 const uid=userData.user?.id;if(!uid)throw new Error('Usuário não autenticado.')

 const membershipsRes=await client.from('class_memberships').select('*')
  .eq('user_id',uid).eq('membership_role','teacher').eq('active',true)
 assertNoError(membershipsRes.error)
 const ownMemberships=(membershipsRes.data||[]) as DbClassMembership[]
 const classIds=ownMemberships.map(m=>m.class_id)

 if(!classIds.length)return {classes:[],memberships:[],profiles:[],sets:[],releases:[],attempts:[],skillMatrix:[]}

 const [classesRes,allMemRes,profilesRes,setsRes,releasesRes,attemptsRes,skills]=await Promise.all([
  client.from('classes').select('*').in('id',classIds).eq('active',true).order('name'),
  client.from('class_memberships').select('*').in('class_id',classIds).eq('active',true),
  client.from('profiles').select('id,full_name,role,active').eq('active',true),
  client.from('diagnostic_sets').select('*').eq('active',true).in('code',['PONTOCHAT-DIAG-INICIAL-V1','PONTOCHAT-DIAG-FINAL-V1']),
  client.from('diagnostic_releases').select('*').in('class_id',classIds),
  client.from('diagnostic_attempts').select('*').in('class_id',classIds).order('started_at',{ascending:false}),
  listDiagnosticSkills()
 ])
 ;[classesRes,allMemRes,profilesRes,setsRes,releasesRes,attemptsRes].forEach(r=>assertNoError(r.error))

 const attempts=(attemptsRes.data||[]) as DbDiagnosticAttempt[]
 const submitted=attempts.filter(a=>a.status==='submitted')
 let matrix:DiagnosticSkillResult[]=[]
 if(submitted.length){
  const attemptIds=submitted.map(a=>a.id)
  const setIds=Array.from(new Set(submitted.map(a=>a.diagnostic_set_id)))
  const [qRes,aRes,kRes]=await Promise.all([
   client.from('diagnostic_questions').select('*').in('diagnostic_set_id',setIds).eq('active',true),
   client.from('diagnostic_answers').select('*').in('attempt_id',attemptIds),
   client.from('diagnostic_answer_keys').select('question_id,correct_option_id,explanation')
  ])
  ;[qRes,aRes,kRes].forEach(r=>assertNoError(r.error))
  const questions=(qRes.data||[]) as DbDiagnosticQuestion[]
  const answers=(aRes.data||[]) as DbDiagnosticAnswer[]
  const keys=(kRes.data||[]) as DbDiagnosticAnswerKey[]
  matrix=skills.map(s=>{
   const qids=questions.filter(q=>q.skill_code===s.code).map(q=>q.id)
   const rows=answers.filter(a=>qids.includes(a.question_id))
   const correct=rows.filter(a=>keys.some(k=>k.question_id===a.question_id&&k.correct_option_id===a.selected_option_id)).length
   return {code:s.code,label:s.label,correct,total:rows.length,percentage:rows.length?Math.round(correct/rows.length*100):0}
  })
 }

 return {
  classes:(classesRes.data||[]) as DbClass[],
  memberships:(allMemRes.data||[]) as DbClassMembership[],
  profiles:(profilesRes.data||[]) as {id:string;full_name:string;role:string;active:boolean}[],
  sets:(setsRes.data||[]) as DbDiagnosticSet[],
  releases:(releasesRes.data||[]) as DbDiagnosticRelease[],
  attempts,
  skillMatrix:matrix
 }
}

export async function setFinalRelease(classId:string,setId:string,active:boolean):Promise<DbDiagnosticRelease>{
 const {data,error}=await domainClient().rpc('set_diagnostic_release',{
  target_set:setId,target_class:classId,target_active:active
 })
 assertNoError(error)
 return data as DbDiagnosticRelease
}

export async function loadAdminDiagnosticContent(){
 const client=domainClient()
 const [setsRes,skillsRes,classesRes,releasesRes]=await Promise.all([
  client.from('diagnostic_sets').select('*').in('code',['PONTOCHAT-DIAG-INICIAL-V1','PONTOCHAT-DIAG-FINAL-V1']).order('kind'),
  client.from('diagnostic_skills').select('*').eq('active',true).order('sort_order'),
  client.from('classes').select('*').eq('active',true).order('name'),
  client.from('diagnostic_releases').select('*')
 ])
 ;[setsRes,skillsRes,classesRes,releasesRes].forEach(r=>assertNoError(r.error))
 const sets=(setsRes.data||[]) as DbDiagnosticSet[]
 const content=[]
 for(const set of sets)content.push({set,questions:await loadQuestions(set.id)})
 return {sets,skills:(skillsRes.data||[]) as DbDiagnosticSkill[],classes:(classesRes.data||[]) as DbClass[],releases:(releasesRes.data||[]) as DbDiagnosticRelease[],content}
}

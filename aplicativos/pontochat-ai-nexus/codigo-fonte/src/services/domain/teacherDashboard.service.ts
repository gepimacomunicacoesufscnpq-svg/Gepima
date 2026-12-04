import { domainClient,assertNoError } from './client'
import type {
 DbClass,DbClassMembership,DbDiagnosticAnswer,DbDiagnosticAnswerKey,
 DbDiagnosticAttempt,DbDiagnosticQuestion,DbDiagnosticRelease,DbDiagnosticSet,
 DbDiagnosticSkill,DbSimulatorAttempt,DbVideo,DbScenario,
 TeacherDashboardClassRow,TeacherDashboardData,TeacherDashboardDifficulty,
 TeacherDashboardSkillRow
} from '../../types/domain'

const SKILL_ORDER=[
 'vocativo','pergunta','ambiguidade','enumeracao','urgencia',
 'contraste','condicao','formalidade','fala_citada','clareza'
]

export async function loadTeacherDashboard():Promise<TeacherDashboardData>{
 const client=domainClient()
 const {data:userData,error:userError}=await client.auth.getUser()
 assertNoError(userError)
 const uid=userData.user?.id
 if(!uid)throw new Error('Usuário não autenticado.')

 // 1) O escopo começa obrigatoriamente pelas turmas em que o usuário é professor.
 const {data:teacherMembershipData,error:teacherMembershipError}=await client
  .from('class_memberships')
  .select('class_id,user_id,membership_role,active,created_at')
  .eq('user_id',uid)
  .eq('membership_role','teacher')
  .eq('active',true)
 assertNoError(teacherMembershipError)

 const teacherMemberships=(teacherMembershipData||[]) as DbClassMembership[]
 const classIds=[...new Set(teacherMemberships.map(m=>m.class_id))]

 if(!classIds.length){
  const [videosRes,scenariosRes]=await Promise.all([
   client.from('videos').select('id,published,created_by').eq('created_by',uid),
   client.from('scenarios').select('id,published,created_by').eq('created_by',uid)
  ])
  assertNoError(videosRes.error);assertNoError(scenariosRes.error)
  const videos=(videosRes.data||[]) as Pick<DbVideo,'id'|'published'|'created_by'>[]
  const scenarios=(scenariosRes.data||[]) as Pick<DbScenario,'id'|'published'|'created_by'>[]
  return {
   classes:[],totalStudents:0,completionPercent:0,initialAverage:null,finalAverage:null,
   revisionAfterFeedbackPercent:null,skillRows:emptySkillRows([]),skillRowsByClass:{},
   difficulties:[],difficultiesByClass:{},
   pontoCast:contentSummary(videos),scenarios:contentSummary(scenarios),finalSetId:null
  }
 }

 // 2) Todas as consultas de dados de estudantes permanecem explicitamente limitadas a classIds.
 const [
  classesRes,membershipsRes,setsRes,releasesRes,diagAttemptsRes,simAttemptsRes,
  skillsRes,videosRes,scenariosRes
 ]=await Promise.all([
  client.from('classes').select('*').in('id',classIds).eq('active',true).order('name'),
  client.from('class_memberships').select('*').in('class_id',classIds).eq('active',true),
  client.from('diagnostic_sets').select('*')
   .eq('active',true)
   .in('code',['PONTOCHAT-DIAG-INICIAL-V1','PONTOCHAT-DIAG-FINAL-V1']),
  client.from('diagnostic_releases').select('*').in('class_id',classIds),
  client.from('diagnostic_attempts').select('*').in('class_id',classIds),
  client.from('simulator_attempts')
   .select('id,scenario_id,student_id,class_id,attempt_1,skill_code_snapshot,ai_feedback,feedback_text,feedback_at,attempt_2,attempt_2_at,justification,justification_at,status,comparison_json,compared_at,reference_revision_snapshot,started_at,completed_at,updated_at')
   .in('class_id',classIds),
  client.from('diagnostic_skills').select('*').eq('active',true).order('sort_order'),
  client.from('videos').select('id,published,created_by').eq('created_by',uid),
  client.from('scenarios').select('id,published,created_by').eq('created_by',uid)
 ])

 ;[
  classesRes,membershipsRes,setsRes,releasesRes,diagAttemptsRes,simAttemptsRes,
  skillsRes,videosRes,scenariosRes
 ].forEach(r=>assertNoError(r.error))

 const classes=(classesRes.data||[]) as DbClass[]
 const memberships=(membershipsRes.data||[]) as DbClassMembership[]
 const sets=(setsRes.data||[]) as DbDiagnosticSet[]
 const releases=(releasesRes.data||[]) as DbDiagnosticRelease[]
 const diagnosticAttempts=(diagAttemptsRes.data||[]) as DbDiagnosticAttempt[]
 const simulatorAttempts=(simAttemptsRes.data||[]) as unknown as DbSimulatorAttempt[]
 const skills=(skillsRes.data||[]) as DbDiagnosticSkill[]

 const initialSet=sets.find(s=>s.kind==='initial')||null
 const finalSet=sets.find(s=>s.kind==='final')||null
 const officialSetIds=sets.map(s=>s.id)

 const officialSubmitted=diagnosticAttempts.filter(
  a=>officialSetIds.includes(a.diagnostic_set_id)&&a.status==='submitted'
 )

 let questions:DbDiagnosticQuestion[]=[]
 let answers:DbDiagnosticAnswer[]=[]
 let keys:DbDiagnosticAnswerKey[]=[]

 if(officialSubmitted.length&&officialSetIds.length){
  const attemptIds=officialSubmitted.map(a=>a.id)
  const [qRes,aRes]=await Promise.all([
   client.from('diagnostic_questions').select('*')
    .in('diagnostic_set_id',officialSetIds).eq('active',true),
   client.from('diagnostic_answers').select('*').in('attempt_id',attemptIds)
  ])
  assertNoError(qRes.error);assertNoError(aRes.error)
  questions=(qRes.data||[]) as DbDiagnosticQuestion[]
  answers=(aRes.data||[]) as DbDiagnosticAnswer[]

  if(questions.length){
   const {data:keyData,error:keyError}=await client.from('diagnostic_answer_keys')
    .select('question_id,correct_option_id,explanation')
    .in('question_id',questions.map(q=>q.id))
   assertNoError(keyError)
   keys=(keyData||[]) as DbDiagnosticAnswerKey[]
  }
 }

 const classRows:TeacherDashboardClassRow[]=classes.map(c=>{
  const studentIds=memberships
   .filter(m=>m.class_id===c.id&&m.membership_role==='student'&&m.active)
   .map(m=>m.user_id)

  const initialAttempts=officialSubmitted.filter(
   a=>a.class_id===c.id&&a.diagnostic_set_id===initialSet?.id&&studentIds.includes(a.student_id)
  )
  const finalAttempts=officialSubmitted.filter(
   a=>a.class_id===c.id&&a.diagnostic_set_id===finalSet?.id&&studentIds.includes(a.student_id)
  )
  const sim=simulatorAttempts.filter(a=>a.class_id===c.id&&studentIds.includes(a.student_id))
  const finalReleased=Boolean(
   releases.find(r=>r.class_id===c.id&&r.diagnostic_set_id===finalSet?.id&&r.active)
  )

  const students=studentIds.length
  const initialDone=new Set(initialAttempts.map(a=>a.student_id)).size
  const finalDone=new Set(finalAttempts.map(a=>a.student_id)).size
  const scenarioDone=new Set(sim.filter(a=>a.status==='completed').map(a=>a.student_id)).size
  const revisedStudents=new Set(sim.filter(a=>Boolean(a.attempt_2_at||a.attempt_2)).map(a=>a.student_id)).size

  const availableMilestones=3+(finalReleased?1:0)
  const achievedMilestones=initialDone+scenarioDone+revisedStudents+(finalReleased?finalDone:0)
  const completionPercent=students
   ?Math.round(achievedMilestones/(students*availableMilestones)*100)
   :0

  const feedbackAttempts=sim.filter(a=>Boolean(a.feedback_at||a.feedback_text))
  const revisedAfterFeedback=feedbackAttempts.filter(a=>Boolean(a.attempt_2_at||a.attempt_2)).length

  return {
   classId:c.id,
   className:c.name,
   students,
   completionPercent,
   initialCompletionPercent:students?Math.round(initialDone/students*100):0,
   finalCompletionPercent:students?Math.round(finalDone/students*100):0,
   initialAverage:averageScore(initialAttempts),
   finalAverage:averageScore(finalAttempts),
   finalReleased,
   revisionAfterFeedbackPercent:feedbackAttempts.length
    ?Math.round(revisedAfterFeedback/feedbackAttempts.length*100)
    :null,
   completedScenarioStudents:scenarioDone,
   revisedStudents
  }
 })

 const skillRows=buildSkillRows({
  skills,questions,answers,keys,attempts:officialSubmitted,
  initialSetId:initialSet?.id||null,finalSetId:finalSet?.id||null
 })

 const skillRowsByClass:Record<string,TeacherDashboardSkillRow[]>={}
 const difficultiesByClass:Record<string,TeacherDashboardDifficulty[]>={}

 for(const c of classes){
  const classAttempts=officialSubmitted.filter(a=>a.class_id===c.id)
  const rows=buildSkillRows({
   skills,questions,answers,keys,attempts:classAttempts,
   initialSetId:initialSet?.id||null,finalSetId:finalSet?.id||null
  })
  skillRowsByClass[c.id]=rows
  difficultiesByClass[c.id]=buildDifficulties(rows)
 }

 const allFeedback=simulatorAttempts.filter(a=>Boolean(a.feedback_at||a.feedback_text))
 const allRevisedAfterFeedback=allFeedback.filter(a=>Boolean(a.attempt_2_at||a.attempt_2)).length

 return {
  classes:classRows,
  totalStudents:[...new Set(
   memberships.filter(m=>m.membership_role==='student'&&m.active).map(m=>m.user_id)
  )].length,
  completionPercent:weightedCompletion(classRows),
  initialAverage:averageScore(
   officialSubmitted.filter(a=>a.diagnostic_set_id===initialSet?.id)
  ),
  finalAverage:averageScore(
   officialSubmitted.filter(a=>a.diagnostic_set_id===finalSet?.id)
  ),
  revisionAfterFeedbackPercent:allFeedback.length
   ?Math.round(allRevisedAfterFeedback/allFeedback.length*100)
   :null,
  skillRows,
  skillRowsByClass,
  difficulties:buildDifficulties(skillRows),
  difficultiesByClass,
  pontoCast:contentSummary((videosRes.data||[]) as Pick<DbVideo,'id'|'published'|'created_by'>[]),
  scenarios:contentSummary((scenariosRes.data||[]) as Pick<DbScenario,'id'|'published'|'created_by'>[]),
  finalSetId:finalSet?.id||null
 }
}

function buildSkillRows(input:{
 skills:DbDiagnosticSkill[]
 questions:DbDiagnosticQuestion[]
 answers:DbDiagnosticAnswer[]
 keys:DbDiagnosticAnswerKey[]
 attempts:DbDiagnosticAttempt[]
 initialSetId:string|null
 finalSetId:string|null
}):TeacherDashboardSkillRow[]{
 const {skills,questions,answers,keys,attempts,initialSetId,finalSetId}=input
 const attemptMap=Object.fromEntries(attempts.map(a=>[a.id,a]))

 return skills
  .map(skill=>{
   const questionIds=questions.filter(q=>q.skill_code===skill.code).map(q=>q.id)
   const relevant=answers.filter(a=>{
    const attempt=attemptMap[a.attempt_id]
    return Boolean(attempt)&&questionIds.includes(a.question_id)
   })

   const initialAnswers=relevant.filter(a=>attemptMap[a.attempt_id]?.diagnostic_set_id===initialSetId)
   const finalAnswers=relevant.filter(a=>attemptMap[a.attempt_id]?.diagnostic_set_id===finalSetId)

   const initialCorrect=countCorrect(initialAnswers,keys)
   const finalCorrect=countCorrect(finalAnswers,keys)
   const errors=relevant.length-countCorrect(relevant,keys)

   return {
    code:skill.code,
    label:skill.label,
    initialCorrect,
    initialTotal:initialAnswers.length,
    initialPercentage:initialAnswers.length?Math.round(initialCorrect/initialAnswers.length*100):null,
    finalCorrect,
    finalTotal:finalAnswers.length,
    finalPercentage:finalAnswers.length?Math.round(finalCorrect/finalAnswers.length*100):null,
    errors,
    responses:relevant.length,
    errorPercentage:relevant.length?Math.round(errors/relevant.length*100):null
   }
  })
  .sort((a,b)=>SKILL_ORDER.indexOf(a.code)-SKILL_ORDER.indexOf(b.code))
}

function buildDifficulties(rows:TeacherDashboardSkillRow[]):TeacherDashboardDifficulty[]{
 return rows
  .filter(r=>r.responses>0&&r.errors>0)
  .map(r=>({
   code:r.code,label:r.label,errors:r.errors,responses:r.responses,
   errorPercentage:r.errorPercentage||0
  }))
  .sort((a,b)=>b.errors-a.errors||b.errorPercentage-a.errorPercentage)
  .slice(0,3)
}

function countCorrect(rows:DbDiagnosticAnswer[],keys:DbDiagnosticAnswerKey[]){
 return rows.filter(a=>keys.some(
  k=>k.question_id===a.question_id&&k.correct_option_id===a.selected_option_id
 )).length
}

function averageScore(rows:DbDiagnosticAttempt[]){
 const values=rows.map(r=>r.score).filter((v):v is number=>v!==null&&Number.isFinite(v))
 return values.length?Math.round(values.reduce((s,v)=>s+v,0)/values.length):null
}

function weightedCompletion(rows:TeacherDashboardClassRow[]){
 const students=rows.reduce((s,r)=>s+r.students,0)
 if(!students)return 0
 return Math.round(rows.reduce((s,r)=>s+r.completionPercent*r.students,0)/students)
}

function contentSummary(rows:{published:boolean}[]){
 return {
  total:rows.length,
  published:rows.filter(r=>r.published).length,
  drafts:rows.filter(r=>!r.published).length
 }
}

function emptySkillRows(skills:DbDiagnosticSkill[]):TeacherDashboardSkillRow[]{
 return skills.map(s=>({
  code:s.code,label:s.label,
  initialCorrect:0,initialTotal:0,initialPercentage:null,
  finalCorrect:0,finalTotal:0,finalPercentage:null,
  errors:0,responses:0,errorPercentage:null
 }))
}

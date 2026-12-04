import { domainClient,assertNoError } from './client'
import { loadStudentDiagnostics,getOwnStudentClass } from './diagnostics.service'
import { listPublishedScenarios } from './scenarios.service'
import { listVisibleVideos } from './videos.service'
import type {
 DbDiagnosticAttempt,DbScenario,DbSimulatorAttempt,DbVideo,
 StudentDashboardData,StudentDashboardNextAction,
 StudentDashboardRecommendation,StudentDashboardSkillRow
} from '../../types/domain'

const SKILLS=[
 ['vocativo','Vocativo'],['pergunta','Pergunta'],['ambiguidade','Ambiguidade'],
 ['enumeracao','Enumeração'],['urgencia','Urgência'],['contraste','Contraste'],
 ['condicao','Condição'],['formalidade','Formalidade'],['fala_citada','Fala citada'],['clareza','Clareza']
] as const

export async function loadStudentDashboard():Promise<StudentDashboardData>{
 const client=domainClient()
 const {data:userData,error:userError}=await client.auth.getUser()
 assertNoError(userError)
 const uid=userData.user?.id
 if(!uid)throw new Error('Usuário não autenticado.')

 const classId=await getOwnStudentClass()

 const [diagnostics,scenarioRows,videoRows,attemptRes]=await Promise.all([
  loadStudentDiagnostics(),
  listPublishedScenarios(),
  listVisibleVideos(),
  client.from('simulator_attempts')
   .select('id,scenario_id,student_id,class_id,attempt_1,skill_code_snapshot,ai_feedback,feedback_text,feedback_at,attempt_2,attempt_2_at,justification,justification_at,status,comparison_json,compared_at,reference_revision_snapshot,started_at,completed_at,updated_at')
   .eq('student_id',uid)
   .order('started_at',{ascending:false})
 ])

 assertNoError(attemptRes.error)

 const attempts=(attemptRes.data||[]) as unknown as DbSimulatorAttempt[]
 const initialBundle=diagnostics.bundles.find(b=>b.set.kind==='initial')||null
 const finalBundle=diagnostics.bundles.find(b=>b.set.kind==='final')||null

 const initialAttempt=initialBundle?.attempt?.status==='submitted'?initialBundle.attempt:null
 const finalAttempt=finalBundle?.attempt?.status==='submitted'?finalBundle.attempt:null

 let finalReleased=false
 if(classId){
  const {data,error}=await client.from('diagnostic_releases')
   .select('id,active')
   .eq('class_id',classId)
   .eq('active',true)
   .limit(1)
  assertNoError(error)
  finalReleased=Boolean(data?.length)
 }

 const completed=attempts.filter(a=>a.status==='completed')
 const revised=attempts.filter(a=>Boolean(a.attempt_2_at||a.attempt_2))
 const uniqueScenarios=new Set(completed.map(a=>a.scenario_id)).size

 const progressMilestones={
  initial:Boolean(initialAttempt),
  scenario:completed.length>0,
  revision:revised.length>0,
  final:Boolean(finalAttempt)
 }
 const progressPercent=Object.values(progressMilestones).filter(Boolean).length*25

 const initialSkills=Object.fromEntries((initialBundle?.skills||[]).map(s=>[s.code,s.percentage]))
 const finalSkills=Object.fromEntries((finalBundle?.skills||[]).map(s=>[s.code,s.percentage]))

 const skillRows:StudentDashboardSkillRow[]=SKILLS.map(([code,label])=>{
  const rows=attempts.filter(a=>a.skill_code_snapshot===code)
  return {
   code,label,
   initialPercentage:typeof initialSkills[code]==='number'?initialSkills[code]:null,
   finalPercentage:typeof finalSkills[code]==='number'?finalSkills[code]:null,
   practiceCount:rows.filter(a=>a.status==='completed').length,
   revisionCount:rows.filter(a=>Boolean(a.attempt_2_at||a.attempt_2)).length
  }
 })

 const recommendation=buildRecommendation(
  skillRows,
  scenarioRows.filter(s=>s.published),
  videoRows.filter(v=>v.published),
  Boolean(initialAttempt)
 )

 const nextAction=buildNextAction({
  initial:Boolean(initialAttempt),
  completed:completed.length,
  revisions:revised.length,
  finalReleased,
  final:Boolean(finalAttempt),
  recommendation
 })

 return {
  classId,
  progressPercent,
  progressMilestones,
  initialAttempt,
  finalAttempt,
  finalReleased,
  scenarioAttempts:attempts.length,
  completedScenarios:completed.length,
  uniqueScenarios,
  revisions:revised.length,
  skillRows,
  recommendation,
  nextAction
 }
}

function buildRecommendation(
 rows:StudentDashboardSkillRow[],
 scenarios:DbScenario[],
 videos:DbVideo[],
 _hasInitial:boolean
):StudentDashboardRecommendation|null{
 // V6.16: nenhum ranqueamento do estudante, inferência de perfil ou seleção
 // baseada em "menor desempenho". A sugestão usa apenas a ordem pedagógica
 // fixa do currículo e a disponibilidade de recursos publicados.
 for(const row of rows){
  const video=videos.find(v=>v.skill_code===row.code)||null
  const scenario=scenarios.find(s=>s.skill_code===row.code)||null
  if(video||scenario){
   return {
    skillCode:row.code,
    skillLabel:row.label,
    video,
    scenario,
    reason:'Conteúdo disponível na ordem pedagógica do curso. Esta indicação não classifica seu desempenho nem cria perfil de estudante.'
   }
  }
 }
 return null
}

function buildNextAction(input:{
 initial:boolean
 completed:number
 revisions:number
 finalReleased:boolean
 final:boolean
 recommendation:StudentDashboardRecommendation|null
}):StudentDashboardNextAction{
 if(!input.initial)return {
  title:'Realizar o Diagnóstico Inicial',
  description:'Comece pelo diagnóstico para registrar seu ponto de partida nas 10 habilidades.',
  route:'/student/diagnostics',
  actionLabel:'Fazer diagnóstico'
 }

 if(input.completed===0)return {
  title:'Praticar no Simulador',
  description:input.recommendation
   ?`Comece por um cenário de ${input.recommendation.skillLabel}.`
   :'Realize um cenário e experimente uma primeira revisão.',
  route:input.recommendation?.skillCode
   ?`/student/simulator?skill=${encodeURIComponent(input.recommendation.skillCode)}`
   :'/student/simulator',
  actionLabel:'Abrir simulador'
 }

 if(input.revisions===0)return {
  title:'Realizar uma revisão',
  description:'Volte ao Simulador, use a pista da Nina e registre uma segunda versão com justificativa.',
  route:'/student/simulator',
  actionLabel:'Continuar prática'
 }

 if(input.finalReleased&&!input.final)return {
  title:'Realizar o Diagnóstico Final',
  description:'O Diagnóstico Final foi liberado. Faça-o para comparar seu percurso com o diagnóstico inicial.',
  route:'/student/diagnostics',
  actionLabel:'Fazer diagnóstico final'
 }

 if(input.final)return {
  title:'Revisar sua evolução',
  description:input.recommendation
   ?`Observe a matriz e retome conteúdos de ${input.recommendation.skillLabel} quando considerar útil.`
   :'Compare os resultados inicial e final e escolha o que deseja revisar.',
  route:'/student/diagnostics',
  actionLabel:'Ver evolução'
 }

 return {
  title:'Continuar praticando',
  description:input.recommendation
   ?`O Diagnóstico Final ainda não foi liberado. Continue praticando ${input.recommendation.skillLabel}.`
   :'O Diagnóstico Final ainda não foi liberado. Continue o percurso no Simulador e no PontoCast.',
  route:input.recommendation?.skillCode
   ?`/student/simulator?skill=${encodeURIComponent(input.recommendation.skillCode)}`
   :'/student/simulator',
  actionLabel:'Continuar'
 }
}

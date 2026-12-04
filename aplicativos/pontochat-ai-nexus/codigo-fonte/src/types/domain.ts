export type MembershipRole='teacher'|'student'
export type DiagnosticKind='initial'|'final'
export type DiagnosticAttemptStatus='in_progress'|'submitted'
export type ScenarioDifficulty='facil'|'medio'|'dificil'
export type SimulatorStatus='feedback'|'revision'|'justification'|'completed'
export type NinaRole='user'|'assistant'

export interface DbClass{
 id:string; name:string; code:string|null; academic_period:string|null; active:boolean;
 created_by:string|null; created_at:string; updated_at:string
}
export interface DbClassMembership{
 class_id:string; user_id:string; membership_role:MembershipRole; active:boolean; created_at:string
}
export interface AdminManagedProfile{
 id:string; full_name:string; role:'teacher'|'student'; active:boolean
}
export interface AdminProfileRow{
 id:string; full_name:string; role:'admin'|'teacher'|'student'; active:boolean
}

export interface DbDiagnosticSet{
 id:string; code:string; kind:DiagnosticKind; title:string; description:string;
 version:number; active:boolean; created_by:string|null; created_at:string; updated_at:string
}
export interface DbDiagnosticQuestion{
 id:string; diagnostic_set_id:string; skill_code:string; prompt:string;
 general_feedback:string; sort_order:number; active:boolean; created_at:string; updated_at:string
}
export interface DbDiagnosticOption{
 id:string; question_id:string; option_text:string; sort_order:number; active:boolean; created_at:string
}
export interface DbDiagnosticRelease{
 id:string; diagnostic_set_id:string; class_id:string; released_by:string; released_at:string; active:boolean
}
export interface DbDiagnosticAttempt{
 id:string; diagnostic_set_id:string; student_id:string; class_id:string;
 status:DiagnosticAttemptStatus; score:number|null; started_at:string; submitted_at:string|null; updated_at:string
}
export interface DbDiagnosticAnswer{
 id:string; attempt_id:string; question_id:string; selected_option_id:string; answered_at:string
}
export interface DbScenario{
  id:string
  code:string|null
  title:string
  context_text:string
  dialogue_text?:string
  noise_message?:string
  category:string
  skill_code:string
  difficulty:ScenarioDifficulty
  original_message:string
  teacher_reply:string
  mission:string
  published:boolean
  created_by:string
  created_at:string
  updated_at:string
}

export interface ScenarioWriteInput{
 title:string
 context_text:string
 dialogue_text:string
 noise_message:string
 category:string
 skill_code:string
 difficulty:ScenarioDifficulty
 mission:string
 hint_text:string
 reference_revision:string
 explanation:string
 published:boolean
}

export interface DbScenarioPrivate extends DbScenario{
 hint_text:string
 reference_revision:string
 explanation:string
}
export interface DbSimulatorAttempt{
 id:string
 scenario_id:string
 student_id:string
 class_id:string
 attempt_1:string
 skill_code_snapshot:string|null
 ai_feedback:Record<string,unknown>
 feedback_text:string|null
 feedback_at:string|null
 attempt_2:string|null
 attempt_2_at:string|null
 justification:string|null
 justification_at:string|null
 status:SimulatorStatus
 comparison_json:Record<string,unknown>
 compared_at:string|null
 reference_revision_snapshot:string|null
 started_at:string
 completed_at:string|null
 updated_at:string
}
export interface DbVideo{
 id:string
 title:string
 description:string
 category:string
 theme:string
 skill_code:string|null
 youtube_url:string
 sort_order:number
 published:boolean
 created_by:string
 author_name:string
 created_at:string
 updated_at:string
}

export interface VideoWriteInput{
 title:string
 description:string
 category:string
 theme:string
 skill_code:string|null
 youtube_url:string
 sort_order:number
 published:boolean
}
export interface DbNinaMessage{
 id:string
 user_id:string
 conversation_id:string
 role:NinaRole
 content:string
 metadata:Record<string,unknown>
 request_id:string|null
 mode:NinaMode|null
 prompt_version:string|null
 model:string|null
 risk_flags:string[]
 fallback_used:boolean
 scenario_id:string|null
 simulator_attempt_id:string|null
 created_at:string
}

export type NinaMode=
 |'ANALISAR'
 |'DAR_PISTA'
 |'COMPARAR'
 |'EXPLICAR'
 |'GERAR_DESAFIO'
 |'PEDIR_JUSTIFICATIVA'

export interface NinaStructuredResult{
 mode:NinaMode
 skill:string
 feedback:string
 hint:string
 explanation:string
 suggested_rewrite:string
 challenge:string
 needs_human_review:boolean
}

export interface NinaAiResponse{
 ok:boolean
 request_id:string
 conversation_id:string
 mode:NinaMode
 provider:'gemini'|'fallback'
 model:string
 prompt_version:string
 fallback_used:boolean
 rate_limited:boolean
 risk_flags:string[]
 warning:string|null
 result:NinaStructuredResult
}
export interface DbPerceptionResponse{
 id:string; user_id:string; class_id:string; q1:number;q2:number;q3:number;q4:number;q5:number;
 average:number; helped_text:string|null; improve_text:string|null; submitted_at:string; updated_at:string
}
export interface DbAuthoredProduction{
 id:string; student_id:string; class_id:string; raw_text:string; revised_text:string;
 justification:string; created_at:string; updated_at:string
}

export interface DbDiagnosticSkill{
 code:string
 label:string
 sort_order:number
 active:boolean
}
export interface DbDiagnosticAnswerKey{
 question_id:string
 correct_option_id:string
 explanation:string
}
export interface DiagnosticReviewItem{
 questionId:string
 skillCode:string
 skillLabel:string
 prompt:string
 selectedOptionId:string
 selectedOptionText:string
 correctOptionId:string
 correctOptionText:string
 isCorrect:boolean
 feedback:string
}
export interface DiagnosticSkillResult{
 code:string
 label:string
 correct:number
 total:number
 percentage:number
}

export type LearningTransitionDirection='pontocast_to_simulator'|'simulator_to_pontocast'

export interface DbLearningContentTransition{
 id:string
 student_id:string
 direction:LearningTransitionDirection
 skill_code:string
 video_id:string|null
 scenario_id:string|null
 created_at:string
}

export interface StudentDashboardSkillRow{
 code:string
 label:string
 initialPercentage:number|null
 finalPercentage:number|null
 practiceCount:number
 revisionCount:number
}

export interface StudentDashboardRecommendation{
 skillCode:string
 skillLabel:string
 video:DbVideo|null
 scenario:DbScenario|null
 reason:string
}

export interface StudentDashboardNextAction{
 title:string
 description:string
 route:string
 actionLabel:string
}

export interface StudentDashboardData{
 classId:string|null
 progressPercent:number
 progressMilestones:{
  initial:boolean
  scenario:boolean
  revision:boolean
  final:boolean
 }
 initialAttempt:DbDiagnosticAttempt|null
 finalAttempt:DbDiagnosticAttempt|null
 finalReleased:boolean
 scenarioAttempts:number
 completedScenarios:number
 uniqueScenarios:number
 revisions:number
 skillRows:StudentDashboardSkillRow[]
 recommendation:StudentDashboardRecommendation|null
 nextAction:StudentDashboardNextAction
}

export interface TeacherDashboardClassRow{
 classId:string
 className:string
 students:number
 completionPercent:number
 initialCompletionPercent:number
 finalCompletionPercent:number
 initialAverage:number|null
 finalAverage:number|null
 finalReleased:boolean
 revisionAfterFeedbackPercent:number|null
 completedScenarioStudents:number
 revisedStudents:number
}

export interface TeacherDashboardSkillRow{
 code:string
 label:string
 initialCorrect:number
 initialTotal:number
 initialPercentage:number|null
 finalCorrect:number
 finalTotal:number
 finalPercentage:number|null
 errors:number
 responses:number
 errorPercentage:number|null
}

export interface TeacherDashboardDifficulty{
 code:string
 label:string
 errors:number
 responses:number
 errorPercentage:number
}

export interface TeacherDashboardContentSummary{
 total:number
 published:number
 drafts:number
}

export interface TeacherDashboardData{
 classes:TeacherDashboardClassRow[]
 totalStudents:number
 completionPercent:number
 initialAverage:number|null
 finalAverage:number|null
 revisionAfterFeedbackPercent:number|null
 skillRows:TeacherDashboardSkillRow[]
 skillRowsByClass:Record<string,TeacherDashboardSkillRow[]>
 difficulties:TeacherDashboardDifficulty[]
 difficultiesByClass:Record<string,TeacherDashboardDifficulty[]>
 pontoCast:TeacherDashboardContentSummary
 scenarios:TeacherDashboardContentSummary
 finalSetId:string|null
}

export interface AdminDashboardRoleSummary{
 total:number
 active:number
 inactive:number
}

export interface AdminDashboardContentSummary{
 total:number
 published:number
 drafts:number
}

export interface AdminDashboardDiagnosticSummary{
 sets:number
 initialSubmitted:number
 finalSubmitted:number
 activeFinalReleases:number
}

export interface AdminDashboardReportsSummary{
 diagnosticAttempts:number
 simulatorCompleted:number
 perceptionResponses:number
 authoredProductions:number
 learningTransitions:number
}

export interface AdminDashboardAiSummary{
 calls24h:number
 errors24h:number
 averageLatencyMs:number|null
 fallbackCalls24h:number
 fallbackPercent24h:number|null
 geminiCalls24h:number
 latestModel:string|null
 activePrompt:string|null
 latestProvider:string|null
 latestStatus:string|null
 latestRequestAt:string|null
}

export interface AdminDashboardData{
 users:{
  total:number
  students:AdminDashboardRoleSummary
  teachers:AdminDashboardRoleSummary
  admins:AdminDashboardRoleSummary
 }
 classes:{
  total:number
  active:number
 }
 memberships:{
  total:number
  active:number
  student:number
  teacher:number
 }
 videos:AdminDashboardContentSummary
 scenarios:AdminDashboardContentSummary
 diagnostics:AdminDashboardDiagnosticSummary
 configurations:{
  schemaVersion:string|null
  appName:string|null
  projectRef:string|null
  metadataEntries:number
  edgeFunction:string
 }
 ai:AdminDashboardAiSummary
 reports:AdminDashboardReportsSummary
}

export interface PerceptionAggregateItem{
 index:number
 average:number|null
}

export interface PerceptionClassAggregate{
 class_id:string
 class_name:string
 student_count:number
 respondent_count:number
 response_rate?:number
 average:number|null
}

export interface PerceptionAnonymousComment{
 class_name:string
 helped_text:string|null
 improve_text:string|null
 submitted_at:string
}

export interface PerceptionAggregateReport{
 student_count:number
 respondent_count:number
 response_rate:number
 overall_average:number|null
 items:PerceptionAggregateItem[]
 classes:PerceptionClassAggregate[]
 anonymous_comments?:PerceptionAnonymousComment[]
}

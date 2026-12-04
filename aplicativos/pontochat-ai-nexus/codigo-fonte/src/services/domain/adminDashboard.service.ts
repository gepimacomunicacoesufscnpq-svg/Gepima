import { domainClient,assertNoError } from './client'
import type { AdminDashboardData } from '../../types/domain'

type ProfileRow={id:string;role:'student'|'teacher'|'admin';active:boolean}
type ClassRow={id:string;active:boolean}
type MembershipRow={class_id:string;user_id:string;membership_role:'student'|'teacher';active:boolean}
type PublishRow={id:string;published:boolean}
type DiagnosticSetRow={id:string;kind:'initial'|'final';active:boolean}
type DiagnosticAttemptRow={id:string;diagnostic_set_id:string;status:string}
type DiagnosticReleaseRow={id:string;diagnostic_set_id:string;active:boolean}
type AppMetaRow={key:string;value:string}
type NinaLogRow={
 id:string;request_id:string;mode:string;model:string;prompt_version:string;provider:string;status:string;
 latency_ms:number;fallback_used:boolean;error_code:string|null;created_at:string
}

async function loadAdminDashboardOnce():Promise<AdminDashboardData>{
 const client=domainClient()

 const since24h=new Date(Date.now()-24*60*60*1000).toISOString()

 const [
  profilesRes,classesRes,membershipsRes,videosRes,scenariosRes,setsRes,
  diagnosticAttemptsRes,releasesRes,appMetaRes,ninaLogsRes,
  simulatorCompletedRes,perceptionRes,productionsRes,transitionsRes
 ]=await Promise.all([
  client.from('profiles').select('id,role,active'),
  client.from('classes').select('id,active'),
  client.from('class_memberships').select('class_id,user_id,membership_role,active'),
  client.from('videos').select('id,published'),
  client.from('scenarios').select('id,published'),
  client.from('diagnostic_sets').select('id,kind,active'),
  client.from('diagnostic_attempts').select('id,diagnostic_set_id,status'),
  client.from('diagnostic_releases').select('id,diagnostic_set_id,active'),
  client.from('app_meta').select('key,value'),
  client.from('nina_ai_logs')
   .select('id,request_id,mode,model,prompt_version,provider,status,latency_ms,fallback_used,error_code,created_at')
   .gte('created_at',since24h)
   .order('created_at',{ascending:false}),
  client.from('simulator_attempts').select('id').eq('status','completed'),
  client.from('perception_responses').select('id'),
  client.from('authored_productions').select('id'),
  client.from('learning_content_transitions').select('id')
 ])

 ;[
  profilesRes,classesRes,membershipsRes,videosRes,scenariosRes,setsRes,
  diagnosticAttemptsRes,releasesRes,appMetaRes,ninaLogsRes,
  simulatorCompletedRes,perceptionRes,productionsRes,transitionsRes
 ].forEach(r=>assertNoError(r.error))

 const profiles=(profilesRes.data||[]) as ProfileRow[]
 const classes=(classesRes.data||[]) as ClassRow[]
 const memberships=(membershipsRes.data||[]) as MembershipRow[]
 const videos=(videosRes.data||[]) as PublishRow[]
 const scenarios=(scenariosRes.data||[]) as PublishRow[]
 const sets=(setsRes.data||[]) as DiagnosticSetRow[]
 const diagnosticAttempts=(diagnosticAttemptsRes.data||[]) as DiagnosticAttemptRow[]
 const releases=(releasesRes.data||[]) as DiagnosticReleaseRow[]
 const appMeta=(appMetaRes.data||[]) as AppMetaRow[]
 const logs=(ninaLogsRes.data||[]) as NinaLogRow[]

 const initialIds=sets.filter(s=>s.kind==='initial'&&s.active).map(s=>s.id)
 const finalIds=sets.filter(s=>s.kind==='final'&&s.active).map(s=>s.id)
 const submitted=diagnosticAttempts.filter(a=>a.status==='submitted')

 const errorStatuses=new Set([
  'error','blocked','fallback_model_error','fallback_no_secret'
 ])
 const errors=logs.filter(l=>errorStatuses.has(l.status))
 const fallback=logs.filter(l=>l.fallback_used)
 const gemini=logs.filter(l=>l.provider==='gemini')
 const latest=logs[0]||null

 return {
  users:{
   total:profiles.length,
   students:roleSummary(profiles,'student'),
   teachers:roleSummary(profiles,'teacher'),
   admins:roleSummary(profiles,'admin')
  },
  classes:{
   total:classes.length,
   active:classes.filter(c=>c.active).length
  },
  memberships:{
   total:memberships.length,
   active:memberships.filter(m=>m.active).length,
   student:memberships.filter(m=>m.active&&m.membership_role==='student').length,
   teacher:memberships.filter(m=>m.active&&m.membership_role==='teacher').length
  },
  videos:contentSummary(videos),
  scenarios:contentSummary(scenarios),
  diagnostics:{
   sets:sets.filter(s=>s.active).length,
   initialSubmitted:submitted.filter(a=>initialIds.includes(a.diagnostic_set_id)).length,
   finalSubmitted:submitted.filter(a=>finalIds.includes(a.diagnostic_set_id)).length,
   activeFinalReleases:releases.filter(r=>r.active&&finalIds.includes(r.diagnostic_set_id)).length
  },
  configurations:{
   schemaVersion:metaValue(appMeta,'schema_version'),
   appName:metaValue(appMeta,'app_name'),
   projectRef:metaValue(appMeta,'project_ref'),
   metadataEntries:appMeta.length,
   edgeFunction:'pontochat-ai'
  },
  ai:{
   calls24h:logs.length,
   errors24h:errors.length,
   averageLatencyMs:logs.length
    ?Math.round(logs.reduce((sum,l)=>sum+Number(l.latency_ms||0),0)/logs.length)
    :null,
   fallbackCalls24h:fallback.length,
   fallbackPercent24h:logs.length?Math.round(fallback.length/logs.length*100):null,
   geminiCalls24h:gemini.length,
   latestModel:latest?.model||null,
   activePrompt:latest?.prompt_version||null,
   latestProvider:latest?.provider||null,
   latestStatus:latest?.status||null,
   latestRequestAt:latest?.created_at||null
  },
  reports:{
   diagnosticAttempts:submitted.length,
   simulatorCompleted:(simulatorCompletedRes.data||[]).length,
   perceptionResponses:(perceptionRes.data||[]).length,
   authoredProductions:(productionsRes.data||[]).length,
   learningTransitions:(transitionsRes.data||[]).length
  }
 }
}

function isJwtFutureError(error:unknown){
 const message=error instanceof Error?error.message:String(error||'')
 return message.includes('PGRST303')||message.includes('JWT issued at future')
}

function delay(ms:number){
 return new Promise(resolve=>setTimeout(resolve,ms))
}

export async function loadAdminDashboard():Promise<AdminDashboardData>{
 try{
  return await loadAdminDashboardOnce()
 }catch(error){
  if(!isJwtFutureError(error))throw error

  // Supabase Auth/PostgREST can occasionally show short clock skew immediately
  // after a fresh sign-in. Retry the whole aggregate read once, after a small delay.
  await delay(3000)
  return await loadAdminDashboardOnce()
 }
}

function roleSummary(rows:ProfileRow[],role:ProfileRow['role']){
 const filtered=rows.filter(r=>r.role===role)
 return {
  total:filtered.length,
  active:filtered.filter(r=>r.active).length,
  inactive:filtered.filter(r=>!r.active).length
 }
}

function contentSummary(rows:PublishRow[]){
 return {
  total:rows.length,
  published:rows.filter(r=>r.published).length,
  drafts:rows.filter(r=>!r.published).length
 }
}

function metaValue(rows:AppMetaRow[],key:string){
 return rows.find(r=>r.key===key)?.value||null
}

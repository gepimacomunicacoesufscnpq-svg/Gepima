import type { Session, User as SupabaseUser } from '@supabase/supabase-js'
import { getSupabaseClient } from '../../lib/supabase/client'

function client(){
 const c=getSupabaseClient()
 if(!c)throw new Error('Supabase não configurado.')
 return c
}

export function isSessionExpiredError(err:unknown):boolean{
 if(!err||typeof err!=='object')return false
 const e=err as {status?:number;code?:string;message?:string;name?:string}
 if(e.status===401)return true
 if(e.code==='PGRST301'||e.code==='refresh_token_not_found'||e.code==='session_not_found')return true
 const msg=(e.message||'').toLowerCase()
 return msg.includes('jwt')||msg.includes('refresh token')||msg.includes('session_not_found')||msg.includes('auth session missing')
}

export async function clearLocalSession():Promise<void>{
 const c=getSupabaseClient()
 if(!c)return
 await c.auth.signOut({scope:'local'}).catch(()=>undefined)
}

export async function getCurrentSession():Promise<Session|null>{
 const {data,error}=await client().auth.getSession()
 if(error){
  if(isSessionExpiredError(error)){await clearLocalSession();return null}
  throw error
 }
 return data.session
}


export async function signInWithPassword(email:string,password:string):Promise<{session:Session;user:SupabaseUser}>{
 const {data,error}=await client().auth.signInWithPassword({email:email.trim(),password})
 if(error)throw error
 if(!data.session||!data.user)throw new Error('Sessão não criada.')
 return {session:data.session,user:data.user}
}

export async function signUpWithPassword(input:{email:string;password:string;fullName:string;requestedRole:'student'|'teacher'}):Promise<{session:Session|null}>{
 const {data,error}=await client().auth.signUp({
  email:input.email.trim(),
  password:input.password,
  options:{
   data:{full_name:input.fullName.trim(),requested_role:input.requestedRole==='teacher'?'teacher':'student'},
   emailRedirectTo:typeof window!=='undefined'?window.location.origin:undefined
  }
 })
 if(error)throw error
 return {session:data.session}
}

export async function sendPasswordReset(email:string):Promise<void>{
 const redirectTo=typeof window!=='undefined'?`${window.location.origin}/?mode=reset`:undefined
 const {error}=await client().auth.resetPasswordForEmail(email.trim(),redirectTo?{redirectTo}:undefined)
 if(error)throw error
}

export async function updateOwnPassword(password:string):Promise<void>{
 const {error}=await client().auth.updateUser({password})
 if(error)throw error
}

export async function signOutSupabase():Promise<void>{
 const {error}=await client().auth.signOut()
 if(error)throw error
}

export function subscribeToAuth(callback:(session:Session|null)=>void){
 const {data}=client().auth.onAuthStateChange((_event,session)=>callback(session))
 return ()=>data.subscription.unsubscribe()
}

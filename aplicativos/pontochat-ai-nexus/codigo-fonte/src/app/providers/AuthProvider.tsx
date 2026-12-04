import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import type { Session, User as SupabaseUser } from '@supabase/supabase-js'
import { isSupabaseConfigured } from '../../lib/supabase/config'
import { clearLocalSession, getCurrentSession, isSessionExpiredError, signInWithPassword, signOutSupabase, subscribeToAuth } from '../../services/auth/auth.service'
import { fetchOwnProfile, profileToAuthUser } from '../../services/auth/profile.service'
import { authErrorMessage } from '../../services/auth/auth.errors'
import type { AppProfile, AuthUserView } from '../../types/auth'

type AuthContextValue={
 session:Session|null
 supabaseUser:SupabaseUser|null
 profile:AppProfile|null
 currentUser:AuthUserView|null
 loading:boolean
 error:string|null
 configured:boolean
 signIn:(email:string,password:string)=>Promise<AuthUserView>
 signOut:()=>Promise<void>
 refreshProfile:()=>Promise<AuthUserView|null>
}

const AuthContext=createContext<AuthContextValue|null>(null)

export function AuthProvider({children}:{children:ReactNode}){
 const [session,setSession]=useState<Session|null>(null)
 const [supabaseUser,setSupabaseUser]=useState<SupabaseUser|null>(null)
 const [profile,setProfile]=useState<AppProfile|null>(null)
 const [currentUser,setCurrentUser]=useState<AuthUserView|null>(null)
 const [loading,setLoading]=useState(true)
 const [error,setError]=useState<string|null>(null)

 const hydrate=useCallback(async(nextSession:Session|null)=>{
  setSession(nextSession)
  setSupabaseUser(nextSession?.user||null)
  if(!nextSession?.user){
   setProfile(null);setCurrentUser(null);setError(null);return null
  }
  try{
   const email=nextSession.user.email||''
   const p=await fetchOwnProfile(nextSession.user.id,email)
   if(!p.active)throw new Error('Perfil inativo.')
   const view=profileToAuthUser(p,email)
   setProfile(p);setCurrentUser(view);setError(null)
   return view
  }catch(err){
   if(isSessionExpiredError(err)){
    await clearLocalSession()
    setSession(null);setSupabaseUser(null);setProfile(null);setCurrentUser(null);setError(null)
    return null
   }
   const message=authErrorMessage(err)
   setProfile(null);setCurrentUser(null);setError(message)
   return null
  }
 },[])

 useEffect(()=>{
  let active=true
  async function bootstrap(){
   if(!isSupabaseConfigured){setLoading(false);setError('A conexão com o Supabase não está configurada.');return}
   try{
    const s=await getCurrentSession()
    if(active)await hydrate(s)
   }catch(err){
    if(!active)return
    if(isSessionExpiredError(err)){await clearLocalSession();setError(null)}
    else setError(authErrorMessage(err))
   }finally{
    if(active)setLoading(false)
   }
  }
  void bootstrap()
  if(!isSupabaseConfigured)return()=>{active=false}
  const unsubscribe=subscribeToAuth(next=>{
   if(!active)return
   queueMicrotask(()=>{void hydrate(next)})
  })
  return()=>{active=false;unsubscribe()}
 },[hydrate])

 const signIn=useCallback(async(email:string,password:string)=>{
  setLoading(true);setError(null)
  try{
   const result=await signInWithPassword(email,password)
   const view=await hydrate(result.session)
   if(!view){
    await signOutSupabase().catch(()=>undefined)
    throw new Error('Conta autenticada, mas o perfil PontoChat ainda não foi configurado.')
   }
   return view
  }catch(err){
   const message=authErrorMessage(err);setError(message);throw new Error(message)
  }finally{setLoading(false)}
 },[hydrate])

 const signOut=useCallback(async()=>{
  setLoading(true)
  try{
   await signOutSupabase()
  }catch(err){
   if(!isSessionExpiredError(err)) throw err
  }finally{
   setSession(null);setSupabaseUser(null);setProfile(null);setCurrentUser(null);setError(null);setLoading(false)
  }
 },[])

 const refreshProfile=useCallback(async()=>{
  if(!session)return null
  return hydrate(session)
 },[hydrate,session])

 const value=useMemo<AuthContextValue>(()=>({
  session,supabaseUser,profile,currentUser,loading,error,configured:isSupabaseConfigured,signIn,signOut,refreshProfile
 }),[session,supabaseUser,profile,currentUser,loading,error,signIn,signOut,refreshProfile])

 return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth(){
 const ctx=useContext(AuthContext)
 if(!ctx)throw new Error('useAuth deve ser usado dentro de AuthProvider')
 return ctx
}

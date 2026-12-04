import { createContext, useContext, useEffect, useMemo, useState } from 'react'
import { freshStore } from '../../data/mockData'
import { addLocalClass, addLocalUser, authenticateLocal, deleteLocalClass, deleteLocalVideo, getDemoUser, saveLocalPerception, toggleLocalUser, upsertLocalVideo } from '../../services/local/localDomain.service'
import { cloneStore, diagnosticKey, loadLocalSession, loadLocalStore, persistLocalSession, persistLocalStore } from '../../services/local/localStore.service'
import { useAuth } from './AuthProvider'
import { isSessionExpiredError } from '../../services/auth/auth.service'
import type { AppStore } from '../../types/store'
import type { DiagnosticAttempt } from '../../types/diagnostics'
import type { PerceptionAnswer, Video } from '../../types/content'
import type { Role, User } from '../../types/auth'

type Ctx={
 store:AppStore
 sessionId:string|null
 currentUser:User|null
 login:(email:string,password:string)=>User|null
 quickLogin:(role:Role)=>User
 logout:()=>Promise<void>
 saveStore:(updater:(draft:AppStore)=>void)=>void
 getAttempt:(userId:string,type:'initial'|'final')=>DiagnosticAttempt|null
 submitDiagnostic:(userId:string,type:'initial'|'final',answers:Record<string,number>,score:number)=>void
 toggleRelease:(classId:string)=>void
 resetAttempts:(userId:string)=>void
 savePerception:(userId:string,answer:PerceptionAnswer)=>void
 addCreation:(userId:string,item:{date:string;raw:string;fixed:string;why:string})=>void
 addSimulator:(userId:string,item:{date:string;exampleId:number;text:string;score:number;feedback?:string})=>void
 addNinaMessage:(userId:string,role:'user'|'ai',text:string)=>void
 addUser:(user:User)=>void
 toggleUser:(userId:string)=>void
 addClass:(name:string,teacherId:string)=>void
 deleteClass:(classId:string)=>boolean
 upsertVideo:(video:Video)=>void
 deleteVideo:(videoId:string)=>void
 resetDemo:()=>void
}

const LocalAppContext=createContext<Ctx|null>(null)
const demoEnabled=(import.meta.env.VITE_ENABLE_DEMO_AUTH as string|undefined)==='true'

export function LocalAppProvider({children}:{children:React.ReactNode}){
 const auth=useAuth()
 const [store,setStore]=useState<AppStore>(()=>loadLocalStore())
 const [localSessionId,setLocalSessionId]=useState<string|null>(()=>demoEnabled?loadLocalSession():null)
 useEffect(()=>persistLocalStore(store),[store])
 useEffect(()=>{if(demoEnabled)persistLocalSession(localSessionId)},[localSessionId])

 // Adaptador temporário de domínio:
 // a identidade/papel vêm do Supabase; dados pedagógicos continuam locais até a ETAPA 06.
 const authTemplate=auth.currentUser?store.users.find(u=>u.role===auth.currentUser!.role&&u.active):null
 const authDomainUser=auth.currentUser&&authTemplate?{
  ...authTemplate,
  name:auth.currentUser.name,
  email:auth.currentUser.email,
  role:auth.currentUser.role,
  active:auth.currentUser.active
 }:null
 const localUser=demoEnabled?store.users.find(u=>u.id===localSessionId&&u.active)||null:null
 const currentUser=authDomainUser||localUser
 const sessionId=currentUser?.id||null

 const saveStore=(updater:(draft:AppStore)=>void)=>setStore(prev=>{const next=cloneStore(prev);updater(next);return next})
 const login=(email:string,password:string)=>{if(!demoEnabled)return null;const u=authenticateLocal(store,email,password);if(u)setLocalSessionId(u.id);return u}
 const quickLogin=(role:Role)=>{if(!demoEnabled)throw new Error('Login demonstrativo desativado.');const u=getDemoUser(store,role);if(!u)throw new Error(`Perfil demonstrativo ${role} indisponível`);setLocalSessionId(u.id);return u}
 const logout=async()=>{
  try{await auth.signOut()}catch(err){if(!isSessionExpiredError(err))throw err}
  setLocalSessionId(null)
 }
 const getAttempt=(uid:string,t:'initial'|'final')=>store.attempts[diagnosticKey(uid,t)]||null
 const submitDiagnostic=(uid:string,t:'initial'|'final',answers:Record<string,number>,score:number)=>saveStore(s=>{s.attempts[diagnosticKey(uid,t)]={type:t,answers,score,date:new Date().toISOString()}})
 const toggleRelease=(classId:string)=>saveStore(s=>{s.releases[classId]=!s.releases[classId]})
 const resetAttempts=(uid:string)=>saveStore(s=>{delete s.attempts[diagnosticKey(uid,'initial')];delete s.attempts[diagnosticKey(uid,'final')]})
 const savePerception=(uid:string,answer:PerceptionAnswer)=>saveStore(s=>saveLocalPerception(s,uid,answer))
 const addCreation=(uid:string,item:{date:string;raw:string;fixed:string;why:string})=>saveStore(s=>{s.created[uid]=s.created[uid]||[];s.created[uid].push(item)})
 const addSimulator=(uid:string,item:{date:string;exampleId:number;text:string;score:number;feedback?:string})=>saveStore(s=>{s.simulator[uid]=s.simulator[uid]||[];s.simulator[uid].push(item)})
 const addNinaMessage=(uid:string,role:'user'|'ai',text:string)=>saveStore(s=>{s.ninaChats[uid]=s.ninaChats[uid]||[];s.ninaChats[uid].push({r:role,t:text})})
 const addUser=(user:User)=>saveStore(s=>addLocalUser(s,user))
 const toggleUser=(uid:string)=>saveStore(s=>toggleLocalUser(s,uid))
 const addClass=(name:string,teacherId:string)=>saveStore(s=>addLocalClass(s,name,teacherId))
 const deleteClass=(classId:string)=>{if(store.users.some(u=>u.role==='student'&&u.classId===classId&&u.active))return false;saveStore(s=>{deleteLocalClass(s,classId)});return true}
 const upsertVideo=(video:Video)=>saveStore(s=>upsertLocalVideo(s,video))
 const deleteVideo=(id:string)=>saveStore(s=>deleteLocalVideo(s,id))
 const resetDemo=()=>{setStore(freshStore());setLocalSessionId(null)}
 const value=useMemo<Ctx>(()=>({store,sessionId,currentUser,login,quickLogin,logout,saveStore,getAttempt,submitDiagnostic,toggleRelease,resetAttempts,savePerception,addCreation,addSimulator,addNinaMessage,addUser,toggleUser,addClass,deleteClass,upsertVideo,deleteVideo,resetDemo}),[store,sessionId,currentUser])
 return <LocalAppContext.Provider value={value}>{children}</LocalAppContext.Provider>
}

export function useLocalApp(){const ctx=useContext(LocalAppContext);if(!ctx)throw new Error('useLocalApp deve ser usado dentro de LocalAppProvider');return ctx}

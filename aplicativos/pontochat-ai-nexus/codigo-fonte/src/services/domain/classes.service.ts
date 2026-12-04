import { domainClient,assertNoError } from './client'
import type { DbClass,DbClassMembership,MembershipRole,AdminManagedProfile,AdminProfileRow } from '../../types/domain'

export async function listAllProfiles():Promise<AdminProfileRow[]>{
 const {data,error}=await domainClient().from('profiles')
  .select('id,full_name,role,active')
  .order('full_name')
 assertNoError(error);return (data||[]) as AdminProfileRow[]
}


export async function listVisibleClasses():Promise<DbClass[]>{
 const {data,error}=await domainClient().from('classes').select('*').order('name')
 assertNoError(error);return (data||[]) as DbClass[]
}
export async function listVisibleMemberships():Promise<DbClassMembership[]>{
 const {data,error}=await domainClient().from('class_memberships').select('*')
 assertNoError(error);return (data||[]) as DbClassMembership[]
}

export async function listManageableProfiles():Promise<AdminManagedProfile[]>{
 const {data,error}=await domainClient().from('profiles')
  .select('id,full_name,role,active')
  .eq('active',true)
  .in('role',['teacher','student'])
  .order('full_name')
 assertNoError(error);return (data||[]) as AdminManagedProfile[]
}

export async function createClass(name:string):Promise<DbClass>{
 const {data,error}=await domainClient().from('classes').insert({name:name.trim()}).select('*').single()
 assertNoError(error);return data as DbClass
}

export async function renameClass(classId:string,name:string):Promise<void>{
 const {error}=await domainClient().from('classes').update({name:name.trim()}).eq('id',classId)
 assertNoError(error)
}

export async function setClassActive(classId:string,active:boolean):Promise<void>{
 const {error}=await domainClient().from('classes').update({active}).eq('id',classId)
 assertNoError(error)
}

export async function deleteClass(classId:string):Promise<void>{
 const {error}=await domainClient().from('classes').delete().eq('id',classId)
 assertNoError(error)
}

export async function createOwnTeacherClass(name:string,academicPeriod?:string):Promise<DbClass>{
 const {data,error}=await domainClient().rpc('pontochat_create_teacher_class',{p_name:name.trim(),p_academic_period:academicPeriod?.trim()||null})
 assertNoError(error);return data as DbClass
}

export async function joinClassByCode(code:string):Promise<DbClass>{
 const {data,error}=await domainClient().rpc('pontochat_join_class_by_code',{p_code:code.trim().toUpperCase()})
 assertNoError(error)
 const joined=data as DbClass
 await setCurrentStudentClass(joined.id).catch(()=>false)
 return joined
}

export async function upsertMembership(classId:string,userId:string,membershipRole:MembershipRole):Promise<void>{
 const client=domainClient()
 const {data,error}=await client.from('class_memberships')
  .select('class_id,user_id,membership_role,active')
  .eq('class_id',classId).eq('user_id',userId).maybeSingle()
 assertNoError(error)
 if(data){
  const {error:updateError}=await client.from('class_memberships')
   .update({active:true,membership_role:membershipRole})
   .eq('class_id',classId).eq('user_id',userId)
  assertNoError(updateError);return
 }
 const {error:insertError}=await client.from('class_memberships')
  .insert({class_id:classId,user_id:userId,membership_role:membershipRole,active:true})
 assertNoError(insertError)
}

export async function deactivateMembership(classId:string,userId:string):Promise<void>{
 const {error}=await domainClient().from('class_memberships')
  .update({active:false}).eq('class_id',classId).eq('user_id',userId)
 assertNoError(error)
}

const CURRENT_CLASS_PREFIX='pontochat-current-class:'

function currentClassStorage():Storage|null{
 try{return typeof window!=='undefined'&&window.localStorage?window.localStorage:null}catch{return null}
}

async function currentUserId():Promise<string|null>{
 const {data,error}=await domainClient().auth.getUser()
 assertNoError(error)
 return data.user?.id||null
}

export async function listOwnActiveStudentClasses():Promise<DbClass[]>{
 const client=domainClient()
 const uid=await currentUserId()
 if(!uid)return []
 const {data,error}=await client.from('class_memberships')
  .select('class_id')
  .eq('user_id',uid).eq('membership_role','student').eq('active',true)
 assertNoError(error)
 const ids=((data||[]) as {class_id:string}[]).map(r=>r.class_id)
 if(ids.length===0)return []
 const {data:classes,error:classesError}=await client.from('classes')
  .select('*').in('id',ids).eq('active',true).order('name')
 assertNoError(classesError)
 return (classes||[]) as DbClass[]
}

export async function resolveCurrentStudentClassId():Promise<string|null>{
 const uid=await currentUserId()
 if(!uid)return null
 const classes=await listOwnActiveStudentClasses()
 if(classes.length===0)return null
 if(classes.length===1)return classes[0].id
 const stored=currentClassStorage()?.getItem(CURRENT_CLASS_PREFIX+uid)||null
 return stored&&classes.some(c=>c.id===stored)?stored:null
}

export async function setCurrentStudentClass(classId:string):Promise<boolean>{
 const uid=await currentUserId()
 if(!uid)return false
 const classes=await listOwnActiveStudentClasses()
 if(!classes.some(c=>c.id===classId))return false
 currentClassStorage()?.setItem(CURRENT_CLASS_PREFIX+uid,classId)
 return true
}

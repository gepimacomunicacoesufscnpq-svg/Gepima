import { getSupabaseClient } from '../../lib/supabase/client'
import type { AppProfile, AuthUserView, Role } from '../../types/auth'

function validRole(value:unknown):value is Role{
 return value==='student'||value==='teacher'||value==='admin'
}

export async function fetchOwnProfile(userId:string,email:string):Promise<AppProfile>{
 const client=getSupabaseClient()
 if(!client)throw new Error('Supabase não configurado.')
 const {data,error}=await client.from('profiles').select('id,full_name,role,active,created_at,updated_at').eq('id',userId).maybeSingle()
 if(error)throw error
 if(!data)throw new Error('Perfil de aplicação não encontrado.')
 if(!validRole(data.role))throw new Error('Papel de usuário inválido.')
 return data as AppProfile
}

export function profileToAuthUser(profile:AppProfile,email:string):AuthUserView{
 return {
  id:profile.id,
  email,
  name:profile.full_name?.trim()||email.split('@')[0]||'Usuário',
  role:profile.role,
  active:profile.active,
  classId:null
 }
}

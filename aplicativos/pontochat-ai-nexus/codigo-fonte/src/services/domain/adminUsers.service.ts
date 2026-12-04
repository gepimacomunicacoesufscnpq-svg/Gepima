import { domainClient } from './client'
import type { AdminProfileRow } from '../../types/domain'

type AdminUserRole=AdminProfileRow['role']

const MESSAGES:Record<string,string>={
 invalid_input:'Dados inválidos. Revise nome, e-mail, senha e papel.',
 email_exists:'Já existe uma conta com este e-mail.',
 self_lock_forbidden:'Você não pode rebaixar nem desativar a sua própria conta.',
 last_admin_forbidden:'Operação bloqueada: é necessário manter ao menos um administrador ativo.',
 unauthorized:'Sessão expirada. Entre novamente para continuar.',
 forbidden:'Apenas administradores podem executar esta operação.',
 inactive_user:'Sua conta está inativa e não pode executar operações administrativas.',
 user_not_found:'Usuário não encontrado.',
 create_failed:'Não foi possível criar a conta no Auth.',
 profile_sync_failed:'Conta criada não pôde ser sincronizada com o perfil; a operação foi revertida.',
 update_failed:'Não foi possível concluir a atualização do perfil.',
 password_reset_failed:'Não foi possível redefinir a senha.',
 server_misconfigured:'Serviço administrativo indisponível no servidor.'
}

function fromCode(code:unknown,fallback:string){
 return typeof code==='string'&&MESSAGES[code]?MESSAGES[code]:fallback
}

async function invokeAdminUsers(body:Record<string,unknown>):Promise<string>{
 const {data,error}=await domainClient().functions.invoke('pontochat-admin-users',{body})
 if(error){
  let code:unknown
  const ctx=(error as {context?:{json?:()=>Promise<unknown>}}).context
  if(ctx&&typeof ctx.json==='function'){
   try{const payload=await ctx.json() as {code?:unknown};code=payload?.code}catch{code=undefined}
  }
  throw new Error(fromCode(code,'Não foi possível concluir a operação administrativa.'))
 }
 const payload=(data||{}) as {ok?:boolean;code?:unknown;userId?:string}
 if(!payload.ok)throw new Error(fromCode(payload.code,'Não foi possível concluir a operação administrativa.'))
 return payload.userId||''
}

export async function adminCreateUser(input:{fullName:string;email:string;password:string;role:AdminUserRole}):Promise<string>{
 return invokeAdminUsers({
  action:'create_user',
  email:input.email.trim(),
  full_name:input.fullName.trim(),
  password:input.password,
  role:input.role
 })
}

export async function adminSetRole(userId:string,role:AdminUserRole):Promise<void>{
 await invokeAdminUsers({action:'set_role',userId,role})
}

export async function adminSetActive(userId:string,active:boolean):Promise<void>{
 await invokeAdminUsers({action:'set_active',userId,active})
}

export async function adminResetPassword(userId:string,password:string):Promise<void>{
 await invokeAdminUsers({action:'reset_password',userId,password})
}

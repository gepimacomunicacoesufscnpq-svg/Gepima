export function authErrorMessage(error:unknown){
 const raw=error instanceof Error?error.message:String(error||'')
 if(/invalid login credentials/i.test(raw))return 'E-mail ou senha inválidos.'
 if(/email not confirmed/i.test(raw))return 'Confirme o e-mail antes de entrar.'
 if(/perfil de aplicação não encontrado/i.test(raw))return 'Conta autenticada, mas o perfil Pontochat.ai ainda não foi configurado.'
 if(/perfil inativo/i.test(raw))return 'Este usuário está inativo no Pontochat.ai.'
 if(/supabase não configurado/i.test(raw))return 'A conexão com o Supabase não está configurada.'
 return raw||'Não foi possível entrar no Pontochat.ai.'
}

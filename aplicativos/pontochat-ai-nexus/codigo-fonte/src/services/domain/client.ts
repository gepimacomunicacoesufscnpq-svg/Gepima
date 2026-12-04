import { getSupabaseClient } from '../../lib/supabase/client'

export function domainClient(){
 const client=getSupabaseClient()
 if(!client)throw new Error('Supabase não configurado.')
 return client
}

export function assertNoError(error:{message:string}|null){
 if(error)throw new Error(error.message)
}

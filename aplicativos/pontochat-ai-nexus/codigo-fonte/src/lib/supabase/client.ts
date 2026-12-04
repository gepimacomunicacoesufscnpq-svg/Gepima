import { createClient, type SupabaseClient } from '@supabase/supabase-js'
import { isSupabaseConfigured, supabaseConfig } from './config'

let singleton:SupabaseClient|null=null
export function getSupabaseClient():SupabaseClient|null{
 if(!isSupabaseConfigured)return null
 if(!singleton)singleton=createClient(supabaseConfig.url,supabaseConfig.publishableKey,{auth:{persistSession:true,autoRefreshToken:true,detectSessionInUrl:true}})
 return singleton
}

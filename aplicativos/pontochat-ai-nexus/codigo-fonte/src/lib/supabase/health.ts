import { getSupabaseClient } from './client'
export async function checkSupabaseConnection(){
 const client=getSupabaseClient();if(!client)return {ok:false,reason:'not_configured' as const}
 const {data,error}=await client.from('app_meta').select('key,value').eq('key','schema_version').maybeSingle()
 return error?{ok:false,reason:'query_error' as const,error}:{ok:true as const,data}
}

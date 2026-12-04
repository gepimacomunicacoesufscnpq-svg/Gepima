const DEFAULT_SUPABASE_URL='https://uvloamswwbnahnnzsvjd.supabase.co'

export const supabaseConfig={
 url:(import.meta.env.VITE_SUPABASE_URL as string|undefined)?.trim()||DEFAULT_SUPABASE_URL,
 publishableKey:(import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY as string|undefined)?.trim()||'',
}

export const isSupabaseConfigured=Boolean(
 supabaseConfig.url &&
 supabaseConfig.publishableKey &&
 !supabaseConfig.publishableKey.includes('COLE_A_PUBLISHABLE_KEY')
)

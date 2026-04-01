import { createClient } from '@supabase/supabase-js'
import { Database } from '@/types/recipe'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://ewdqvznpplddhlrhnmys.supabase.co'
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_DEFAULT_KEY

if (!supabaseUrl || !supabaseKey) {
  console.warn('Supabase environment variables not set. Using mock data mode.')
}

export const supabase = supabaseUrl && supabaseKey 
  ? createClient<Database>(supabaseUrl, supabaseKey)
  : null

export const isSupabaseEnabled = !!supabase

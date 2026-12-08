import { supabase } from './supabase'

supabase.auth.getSession()
  .then(({ data, error }) => {
    if (error) {
      console.error('Supabase connection error:', error.message)
    } else {
      console.log('Supabase connection successful!')
      console.log('Session:', data.session)
    }
  })
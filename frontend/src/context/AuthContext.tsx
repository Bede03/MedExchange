import { createContext, ReactNode, useContext, useEffect, useState } from 'react'
import { AuthState, AuthUser, Profile } from '../types'
import { supabase } from '../lib/supabase'

interface AuthContextType extends AuthState {
  login: (email: string, password: string) => Promise<void>
  signup: (email: string, password: string, fullName: string, hospitalId: string, role: 'clinician' | 'hospital_staff' | 'admin') => Promise<void>
  logout: () => Promise<void>
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [authState, setAuthState] = useState<AuthState>({
    user: null,
    profile: null,
    loading: true,
    error: null
  })

  useEffect(() => {
    const initAuth = async () => {
      try {
        const { data: { session } } = await supabase.auth.getSession()
        
        if (session?.user) {
          setAuthState(prev => ({ ...prev, user: session.user as AuthUser }))
          
          // Fetch profile
          const { data: profile, error } = await supabase
            .from('profiles')
            .select('*')
            .eq('id', session.user.id)
            .single()
          
          if (error) throw error
          setAuthState(prev => ({ ...prev, profile: profile as Profile }))
        }
      } catch (error) {
        setAuthState(prev => ({ 
          ...prev, 
          error: (error as Error).message 
        }))
      } finally {
        setAuthState(prev => ({ ...prev, loading: false }))
      }
    }

    initAuth()

    // Subscribe to auth changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (_event, session) => {
      if (session?.user) {
        setAuthState(prev => ({ ...prev, user: session.user as AuthUser }))
        
        const { data: profile } = await supabase
          .from('profiles')
          .select('*')
          .eq('id', session.user.id)
          .single()
        
        setAuthState(prev => ({ ...prev, profile: profile as Profile | null }))
      } else {
        setAuthState(prev => ({ ...prev, user: null, profile: null }))
      }
    })

    return () => subscription?.unsubscribe()
  }, [])

  const login = async (email: string, password: string) => {
    try {
      setAuthState(prev => ({ ...prev, error: null }))
      const { data: { user }, error } = await supabase.auth.signInWithPassword({
        email,
        password
      })

      if (error) throw error
      
      if (user) {
        setAuthState(prev => ({ ...prev, user: user as AuthUser }))
        
        const { data: profile } = await supabase
          .from('profiles')
          .select('*')
          .eq('id', user.id)
          .single()
        
        setAuthState(prev => ({ ...prev, profile: profile as Profile | null }))
      }
    } catch (error) {
      setAuthState(prev => ({ 
        ...prev, 
        error: (error as Error).message,
        loading: false 
      }))
      throw error
    }
  }

  const signup = async (
    email: string,
    password: string,
    fullName: string,
    hospitalId: string,
    role: 'clinician' | 'hospital_staff' | 'admin'
  ) => {
    try {
      setAuthState(prev => ({ ...prev, error: null }))
      
      const { data: { user }, error: signupError } = await supabase.auth.signUp({
        email,
        password
      })

      if (signupError) throw signupError
      
      if (user) {
        // Create profile
        const { error: profileError } = await supabase
          .from('profiles')
          .insert({
            id: user.id,
            full_name: fullName,
            email,
            role,
            hospital_id: hospitalId
          })

        if (profileError) throw profileError
      }
    } catch (error) {
      setAuthState(prev => ({ 
        ...prev, 
        error: (error as Error).message 
      }))
      throw error
    }
  }

  const logout = async () => {
    try {
      const { error } = await supabase.auth.signOut()
      if (error) throw error
      setAuthState({ user: null, profile: null, loading: false, error: null })
    } catch (error) {
      setAuthState(prev => ({ 
        ...prev, 
        error: (error as Error).message 
      }))
      throw error
    }
  }

  return (
    <AuthContext.Provider value={{ ...authState, login, signup, logout }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider')
  }
  return context
}

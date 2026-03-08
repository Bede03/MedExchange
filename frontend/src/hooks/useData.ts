import { useEffect, useState } from 'react'
import { Hospital } from '../types'
import { supabase } from '../lib/supabase'

export function useHospitals() {
  const [hospitals, setHospitals] = useState<Hospital[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const fetchHospitals = async () => {
      try {
        const { data, error: fetchError } = await supabase
          .from('hospitals')
          .select('*')
          .order('name')

        if (fetchError) throw fetchError
        setHospitals(data || [])
      } catch (err) {
        setError((err as Error).message)
      } finally {
        setLoading(false)
      }
    }

    fetchHospitals()
  }, [])

  return { hospitals, loading, error }
}

export function usePatients(hospitalId?: string) {
  const [patients, setPatients] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const fetchPatients = async () => {
      try {
        let query = supabase.from('patients').select('*')
        
        if (hospitalId) {
          query = query.eq('hospital_id', hospitalId)
        }
        
        const { data, error: fetchError } = await query.order('created_at', { ascending: false })

        if (fetchError) throw fetchError
        setPatients(data || [])
      } catch (err) {
        setError((err as Error).message)
      } finally {
        setLoading(false)
      }
    }

    fetchPatients()
  }, [hospitalId])

  return { patients, loading, error }
}

export function useReferrals(hospitalId?: string) {
  const [referrals, setReferrals] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const fetchReferrals = async () => {
      try {
        let query = supabase
          .from('referrals')
          .select(`
            *,
            requesting_hospital:hospitals!requesting_hospital_id(name),
            receiving_hospital:hospitals!receiving_hospital_id(name)
          `)
        
        if (hospitalId) {
          query = query.or(`requesting_hospital_id.eq.${hospitalId},receiving_hospital_id.eq.${hospitalId}`)
        }
        
        const { data, error: fetchError } = await query.order('created_at', { ascending: false })

        if (fetchError) throw fetchError
        setReferrals(data || [])
      } catch (err) {
        setError((err as Error).message)
      } finally {
        setLoading(false)
      }
    }

    fetchReferrals()
  }, [hospitalId])

  return { referrals, loading, error }
}

export function useProfiles(hospitalId?: string) {
  const [profiles, setProfiles] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const fetchProfiles = async () => {
      try {
        let query = supabase.from('profiles').select('*')
        
        if (hospitalId) {
          query = query.eq('hospital_id', hospitalId)
        }
        
        const { data, error: fetchError } = await query.order('created_at', { ascending: false })

        if (fetchError) throw fetchError
        setProfiles(data || [])
      } catch (err) {
        setError((err as Error).message)
      } finally {
        setLoading(false)
      }
    }

    fetchProfiles()
  }, [hospitalId])

  return { profiles, loading, error }
}

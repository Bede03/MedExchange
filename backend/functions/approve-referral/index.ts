import { serve } from 'https://deno.land/std@0.132.0/http/server.ts'
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

const supabaseUrl = Deno.env.get('SUPABASE_URL')!
const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!

const supabase = createClient(supabaseUrl, supabaseServiceKey)

interface ApproveReferralRequest {
  referralId: string
  patientId: string
  userId: string
}

serve(async (req: Request) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: { 'Access-Control-Allow-Origin': '*' } })
  }

  try {
    const { referralId, patientId, userId } = (await req.json()) as ApproveReferralRequest

    if (!referralId || !patientId || !userId) {
      return new Response(
        JSON.stringify({ error: 'Referral ID, Patient ID, and User ID are required' }),
        { status: 400, headers: { 'Content-Type': 'application/json' } }
      )
    }

    // Get referral details
    const { data: referral, error: referralError } = await supabase
      .from('referrals')
      .select('*')
      .eq('id', referralId)
      .single()

    if (referralError || !referral) {
      return new Response(
        JSON.stringify({ error: 'Referral not found' }),
        { status: 404, headers: { 'Content-Type': 'application/json' } }
      )
    }

    // Get patient data
    const { data: patient, error: patientError } = await supabase
      .from('patients')
      .select('*')
      .eq('id', patientId)
      .single()

    if (patientError || !patient) {
      return new Response(
        JSON.stringify({ error: 'Patient not found' }),
        { status: 404, headers: { 'Content-Type': 'application/json' } }
      )
    }

    // Create shared patient data record
    const { error: shareError } = await supabase
      .from('shared_patient_data')
      .insert({
        referral_id: referralId,
        patient_id: patientId,
        shared_by_hospital_id: referral.receiving_hospital_id,
        shared_to_hospital_id: referral.requesting_hospital_id,
        data_categories: referral.requested_data_types,
        shared_at: new Date().toISOString()
      })

    if (shareError) {
      return new Response(
        JSON.stringify({ error: shareError.message }),
        { status: 400, headers: { 'Content-Type': 'application/json' } }
      )
    }

    // Audit log: shared patient data
    await supabase.from('audit_logs').insert({
      user_id: userId,
      action: 'SHARE_PATIENT_DATA',
      resource_type: 'patient',
      resource_id: patientId,
      details: { referral_id: referralId }
    })

    // Update referral status to completed
    const { error: updateError } = await supabase
      .from('referrals')
      .update({ status: 'completed', updated_at: new Date().toISOString() })
      .eq('id', referralId)

    if (updateError) {
      return new Response(
        JSON.stringify({ error: updateError.message }),
        { status: 400, headers: { 'Content-Type': 'application/json' } }
      )
    }

    // Record status change history
    await supabase.from('referral_status_history').insert({
      referral_id: referralId,
      status: 'completed',
      changed_by: userId
    })

    // Audit log: approved referral
    await supabase.from('audit_logs').insert({
      user_id: userId,
      action: 'APPROVE_REFERRAL',
      resource_type: 'referral',
      resource_id: referralId,
      details: { patient_id: patientId }
    })

    return new Response(
      JSON.stringify({ success: true, message: 'Referral approved and data shared' }),
      { status: 200, headers: { 'Content-Type': 'application/json' } }
    )
  } catch (error) {
    return new Response(
      JSON.stringify({ error: (error as Error).message }),
      { status: 500, headers: { 'Content-Type': 'application/json' } }
    )
  }
})

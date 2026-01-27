import { supabase } from '@/services/supabaseClient'
import { NextResponse } from 'next/server'


export async function POST(req) {
  const { authUserId } = await req.json()

  if (!authUserId) {
    return NextResponse.json({ error: 'Missing authUserId' }, { status: 400 })
  }

  const { error } = await supabase.auth.admin.deleteUser(authUserId)

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }

  return NextResponse.json({ success: true })
}

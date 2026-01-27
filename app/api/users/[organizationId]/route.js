import { NextResponse } from "next/server"
import { supabase } from "@/services/supabaseClient"

export async function GET(request, { params }) {
  const { organizationId } = await params

  if (!organizationId) {
    return NextResponse.json(
      { error: "organizationId is required" },
      { status: 400 }
    )
  }

  const { data, error } = await supabase
    .from("Users")
    .select(`
      id,
      name,
      email,
      role,
      credits,
      is_active,
      created_at,
      organizations (
        id,
        name
      )
    `)
    .eq("organization_id", organizationId)
    .eq("role", "hr")
    .order("created_at", { ascending: false })

  if (error) {
    return NextResponse.json(
      { error: error.message },
      { status: 500 }
    )
  }

  return NextResponse.json(data)
}

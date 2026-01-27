import { supabase } from "@/services/supabaseClient"
import { NextResponse } from "next/server"


/* ---------------- GET: fetch all companies ---------------- */
export async function GET() {
  const { data, error } = await supabase
    .from("organizations")
    .select("*")
    .order("created_at", { ascending: false })

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }

  return NextResponse.json(data)
}

/* ---------------- POST: create company ---------------- */
export async function POST(req) {
  const body = await req.json()

  const { data, error } = await supabase
    .from("organizations")
    .insert([
      {
        name: body.name,
        industry: body.industry,
        email: body.email,
        phone: body.phone,
        website: body.website,
        address: body.address,
        logo_url: body.logo_url ?? null,
      },
    ])
    .select()
    .single()

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }

  return NextResponse.json(data, { status: 201 })
}

/* ---------------- PUT: update company ---------------- */
export async function PATCH(req) {
  const body = await req.json()
   const { searchParams } = new URL(req.url);
  const id = searchParams.get("id");

  if (!id) {
    return NextResponse.json({ error: "Company ID is required" }, { status: 400 })
  }

  const { data, error } = await supabase
    .from("organizations")
    .update({
      name: body.name,
      industry: body.industry,
      email: body.email,
      phone: body.phone,
      website: body.website,
      address: body.address,
      logo_url: body.logo_url,
      updated_at: new Date(),
    })
    .eq("id", id)
    .select()
    .single()

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }

  return NextResponse.json(data)
}

/* ---------------- DELETE: delete company ---------------- */
export async function DELETE(req) {
  const { searchParams } = new URL(req.url)
  const id = searchParams.get("id")

  if (!id) {
    return NextResponse.json({ error: "Company ID is required" }, { status: 400 })
  }

  const { error } = await supabase
    .from("organizations")
    .update({ is_active: false })
    .eq("id", id)

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }

  return NextResponse.json({ success: true })
}

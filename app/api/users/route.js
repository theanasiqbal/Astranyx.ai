import { supabase } from "@/services/supabaseClient";
import { createClient } from "@supabase/supabase-js";
import { NextResponse } from "next/server";

const supabaseAdmin = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY // You need this!
);

/* ---------------- GET: fetch users ---------------- */
export async function GET() {
  const { data, error } = await supabase
    .from("Users")
    .select(
      `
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
    `
    )
    .in("role", ["hr", "admin"])
    .order("created_at", { ascending: false });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json(data);
}

/* ---------------- POST: create HR user ---------------- */
export async function POST(req) {
  try {
    const body = await req.json();

    if (!body.name || !body.email || !body.company || !body.role) {
      return NextResponse.json(
        { error: "Email, company and role are required" },
        { status: 400 }
      );
    }

    // First, create user in your Users table
    const { data: user, error: dbError } = await supabaseAdmin
      .from("Users")
      .insert([
        {
          name: body.name,
          email: body.email,
          role: body.role,
          organization_id: body.company,
          is_active: true, // Make sure to set this!
        },
      ])
      .select()
      .single();

    if (dbError) {
      console.error("Database error:", dbError);
      return NextResponse.json(
        { error: "Failed to create user in database" },
        { status: 500 }
      );
    }

    // Then, send invite email (this creates auth user when they click link)
    const { data: inviteData, error: inviteError } =
      await supabaseAdmin.auth.admin.inviteUserByEmail(body.email, {
        redirectTo: `${process.env.NEXT_PUBLIC_HOST_URL}/auth/callback`,
      });

    if (inviteError) {
      console.error("Invite error:", inviteError);
      // Optionally delete the user from Users table if invite fails
      // await supabaseAdmin.from("Users").delete().eq("id", user.id);

      return NextResponse.json(
        { error: "Failed to send invite email" },
        { status: 500 }
      );
    }

    return NextResponse.json(
      {
        message: "User created and invite sent",
        user: user,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Unexpected error:", error);
    return NextResponse.json(
      { error: "An unexpected error occurred" },
      { status: 500 }
    );
  }
}

/* ---------------- PUT: update user ---------------- */
export async function PATCH(req) {
  const body = await req.json();
   const { searchParams } = new URL(req.url);
  const id = searchParams.get("id");

  if (!id) {
    return NextResponse.json({ error: "User ID is required" }, { status: 400 });
  }

  const { data, error } = await supabase
    .from("Users")
    .update({
      name: body.name,
      email: body.email,
      // organization_id: body.company,
      is_active: body.is_active,
    })
    .eq("id", id)
    .select()
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json(data);
}

/* ---------------- DELETE: soft delete user ---------------- */
export async function DELETE(req) {
  const { searchParams } = new URL(req.url);
  const id = searchParams.get("id");

  if (!id) {
    return NextResponse.json({ error: "User ID is required" }, { status: 400 });
  }

  const { error } = await supabase
    .from("Users")
    .update({ is_active: false })
    .eq("id", id);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ success: true });
}

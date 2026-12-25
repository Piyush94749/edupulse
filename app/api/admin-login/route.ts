import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";

export async function POST(request: Request) {
  const { password } = await request.json();
  const adminEmail = process.env.ADMIN_EMAIL;
  const adminPassword = process.env.ADMIN_PASSWORD;
  const adminUserId = process.env.ADMIN_USER_ID;
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!adminEmail || !adminPassword || !url || !anonKey) {
    return NextResponse.json({ error: "Admin login is not configured." }, { status: 500 });
  }

  if (typeof password !== "string" || password !== adminPassword) {
    return NextResponse.json({ error: "Invalid admin credentials." }, { status: 401 });
  }

  const cookieStore = await cookies();
  const supabase = createServerClient(url, anonKey, {
    cookies: {
      getAll: () => cookieStore.getAll(),
      setAll: (cookiesToSet) => {
        cookiesToSet.forEach(({ name, value, options }) => cookieStore.set(name, value, options));
      },
    },
  });

  const { data, error } = await supabase.auth.signInWithPassword({
    email: adminEmail,
    password: adminPassword,
  });

  if (error || !data.user) {
    return NextResponse.json({ error: "Invalid admin credentials." }, { status: 401 });
  }

  const { data: profile, error: profileError } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", data.user.id)
    .single();

  if (
    adminUserId &&
    data.user.id !== adminUserId
  ) {
    console.error("Admin UUID mismatch", {
      expected: adminUserId,
      actual: data.user.id,
    });
  }

  if (profileError) {
    console.error("Admin profile lookup failed", profileError);
  }

  if (
    data.user.email?.toLowerCase() !== adminEmail.toLowerCase() ||
    (adminUserId && data.user.id !== adminUserId) ||
    profile?.role !== "admin"
  ) {
    await supabase.auth.signOut();
    return NextResponse.json({ error: "This account is not authorized." }, { status: 403 });
  }

  return NextResponse.json({ ok: true });
}

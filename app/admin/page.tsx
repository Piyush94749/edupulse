import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import Link from "next/link";

export default async function AdminPage() {
  if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY) {
    redirect("/admin/login");
  }
  const cookieStore = await cookies();
  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll: () => cookieStore.getAll(),
        setAll: () => undefined,
      },
    },
  );
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/admin/login");
  if (user.email?.toLowerCase() !== process.env.ADMIN_EMAIL?.toLowerCase()) {
    redirect("/admin/login");
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .single();

  if (!profile || profile.role !== "admin") {
    redirect("/admin/login");
  }

  return (
    <div className="container section">
      <h1>Admin panel</h1>
      <p className="muted">Manage question content and application sections.</p>
      <div className="grid grid-3">
        <Link className="glass pad" href="/admin/questions"><h3>Questions</h3><p className="muted">Add, edit, archive and delete questions.</p></Link>
        <div className="glass pad"><h3>Batches</h3><p className="muted">Review bulk imports and archives.</p></div>
        <div className="glass pad"><h3>Analytics</h3><p className="muted">Visitor and application metrics.</p></div>
      </div>
      <Link className="btn btn-ghost" href="/admin/login">Switch admin account</Link>
    </div>
  );
}

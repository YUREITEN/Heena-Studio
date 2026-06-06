import { createFileRoute, redirect, Link, Outlet } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Navbar } from "@/components/layout/Navbar";

export const Route = createFileRoute("/admin")({
  component: AdminShell,
});

function AdminShell() {
  const [ready, setReady] = useState(false);
  const [authed, setAuthed] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);

  useEffect(() => {
    const check = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) { setAuthed(false); setReady(true); return; }
      setAuthed(true);
      const { data: roles } = await supabase.from("user_roles").select("role").eq("user_id", user.id);
      setIsAdmin(!!roles?.some((r) => r.role === "admin"));
      setReady(true);
    };
    check();
    const { data: { subscription } } = supabase.auth.onAuthStateChange(() => check());
    return () => subscription.unsubscribe();
  }, []);

  if (!ready) return <div className="min-h-screen grid place-items-center text-muted-foreground">Loading…</div>;
  if (!authed) { throw redirect({ to: "/admin/login" as any }); }

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <div className="mx-auto max-w-7xl px-5 py-10 lg:px-8">
        <div className="flex items-center justify-between mb-6">
          <h1 className="font-heading text-3xl text-navy">Admin</h1>
          <div className="flex gap-2">
            <Link to="/admin" className="rounded-full border border-border bg-white px-4 py-2 text-sm font-semibold text-navy">Artworks</Link>
            <button onClick={() => supabase.auth.signOut()} className="rounded-full border border-border bg-white px-4 py-2 text-sm font-semibold text-navy">Sign out</button>
          </div>
        </div>
        {!isAdmin ? (
          <div className="rounded-2xl bg-white p-8 shadow-soft text-navy">
            <p className="font-semibold">Your account isn't an admin yet.</p>
            <p className="mt-2 text-sm text-muted-foreground">
              Sign in with the artist's account, or grant your user the <code>admin</code> role in the database
              (table <code>user_roles</code>).
            </p>
          </div>
        ) : (
          <Outlet />
        )}
      </div>
    </div>
  );
}

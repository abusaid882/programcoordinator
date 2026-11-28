"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { GraduationCap, LayoutDashboard, Plus, Users, LogOut } from "lucide-react";
import { useAuth } from "../context/AuthContext";

export default function Shell({ children }) {
  const path = usePathname();
  const router = useRouter();
  const { user, profile, loading, signOut } = useAuth();
  if (path === "/login") return children;
  if (loading) return <div className="min-h-screen grid place-items-center text-sm text-slate-500">Checking secure session…</div>;
  if (!user) return null;
  return <div className="min-h-screen bg-canvas">
    <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur print:hidden">
      <div className="mx-auto flex max-w-[1440px] items-center justify-between gap-4 px-5 py-3">
        <Link href="/" className="flex items-center gap-3"><span className="rounded-xl bg-brand p-2 text-white"><GraduationCap size={23}/></span><span><b className="block text-sm text-ink">MIMOS Academy</b><small className="text-xs text-slate-500">Programme Control & Monitoring</small></span></Link>
        <nav className="hidden items-center gap-2 sm:flex">
          <Link className={`navlink ${path === "/" ? "navactive" : ""}`} href="/"><LayoutDashboard size={16}/> Dashboard</Link>
          <Link className={`navlink ${path === "/programme/new" ? "navactive" : ""}`} href="/programme/new"><Plus size={16}/> New programme</Link>
          {profile?.role === "super_admin" && <Link className={`navlink ${path.startsWith("/admin/users") ? "navactive" : ""}`} href="/admin/users"><Users size={16}/> User management</Link>}
        </nav>
        <div className="flex items-center gap-3">
          <div className="hidden text-right sm:block"><p className="text-xs font-semibold">{profile?.full_name || user.email}</p><p className="text-[10px] uppercase tracking-wide text-brand">{profile?.role?.replaceAll("_"," ")}</p></div>
          <button className="btn btn-light" onClick={async()=>{await signOut();router.replace("/login");}}><LogOut size={15}/> Sign out</button>
        </div>
      </div>
    </header>
    <main className="mx-auto max-w-[1440px] px-5 py-7">{children}</main>
    <footer className="mx-auto max-w-[1440px] px-5 pb-8 text-xs text-slate-400 print:hidden">MIMOS Academy · Secure programme operations workspace</footer>
  </div>;
}

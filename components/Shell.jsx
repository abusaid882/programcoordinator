"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { GraduationCap, LayoutDashboard, Plus, ShieldCheck } from "lucide-react";
import { useRole } from "./Providers";
import { ROLES } from "../lib/programmes";
export default function Shell({ children }) {
  const path = usePathname();
  const { role, setRole } = useRole();
  return <div className="min-h-screen bg-canvas">
    <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur print:hidden">
      <div className="mx-auto flex max-w-[1440px] items-center justify-between gap-4 px-5 py-3">
        <Link href="/" className="flex items-center gap-3">
          <span className="rounded-xl bg-brand p-2 text-white"><GraduationCap size={23}/></span>
          <span><b className="block text-sm tracking-tight text-ink">MIMOS Academy</b><small className="text-xs text-slate-500">Programme Control & Monitoring</small></span>
        </Link>
        <nav className="hidden items-center gap-2 sm:flex">
          <Link className={`navlink ${path === "/" ? "navactive" : ""}`} href="/"><LayoutDashboard size={16}/> Dashboard</Link>
          <Link className={`navlink ${path === "/programme/new" ? "navactive" : ""}`} href="/programme/new"><Plus size={16}/> New programme</Link>
        </nav>
        <div className="flex items-center gap-2">
          <ShieldCheck size={17} className="text-brand"/>
          <select aria-label="Active role" value={role} onChange={e=>setRole(e.target.value)} className="max-w-[175px] rounded-lg border border-slate-200 bg-white px-2 py-2 text-xs font-semibold text-slate-700">
            {ROLES.map(r=><option key={r}>{r}</option>)}
          </select>
        </div>
      </div>
    </header>
    <main className="mx-auto max-w-[1440px] px-5 py-7">{children}</main>
    <footer className="mx-auto max-w-[1440px] px-5 pb-8 text-xs text-slate-400 print:hidden">MIMOS Academy · Programme operations workspace</footer>
  </div>;
}
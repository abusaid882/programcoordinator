"use client";
import Link from "next/link";
import {useEffect,useMemo,useState} from "react";
import {AlertTriangle,ArrowUpRight,CalendarDays,CheckCircle2,Plus,RefreshCw} from "lucide-react";
import {requireSupabase} from "../lib/supabase";
import {getAlerts,readiness} from "../lib/programmes";
import {useAuth} from "../context/AuthContext";
function Metric({label,value,hint,icon:Icon}){return <div className="panel p-5"><div className="flex items-center justify-between"><span className="text-xs font-semibold text-slate-500">{label}</span><span className="rounded-xl bg-blue-50 p-2 text-brand"><Icon size={18}/></span></div><div className="mt-3 text-3xl font-bold">{value}</div><p className="mt-1 text-xs text-slate-400">{hint}</p></div>;}
export default function Dashboard(){
 const {effectiveRole,actualRole}=useAuth();
 const [rows,setRows]=useState([]),[checks,setChecks]=useState([]),[commercials,setCommercials]=useState([]);
 const [loading,setLoading]=useState(true),[error,setError]=useState(""),[search,setSearch]=useState(""),[status,setStatus]=useState("All"),[mode,setMode]=useState("All");
 const canReadCommercial=["super_admin","manager","finance"].includes(actualRole)&&effectiveRole!=="coordinator";
 async function load(){
  setLoading(true);setError("");
  try{
   const db=requireSupabase();
   const requests=[db.from("programmes").select("*").order("start_date"),db.from("programme_checklists").select("programme_id,is_applicable,is_completed")];
   if(canReadCommercial)requests.push(db.from("programme_commercials").select("programme_id,po_received"));
   const results=await Promise.all(requests);
   results.forEach(x=>{if(x.error)throw x.error;});
   setRows(results[0].data||[]);setChecks(results[1].data||[]);setCommercials(canReadCommercial?(results[2].data||[]):[]);
  }catch(e){setError(e.message||"Unable to load programmes");}finally{setLoading(false);}
 }
 useEffect(()=>{load();},[]);
 const byProgramme=useMemo(()=>checks.reduce((a,c)=>{(a[c.programme_id]??=[]).push(c);return a;},{}),[checks]);
 const commercialByProgramme=useMemo(()=>Object.fromEntries(commercials.map(c=>[c.programme_id,c])),[commercials]);
 const filtered=useMemo(()=>rows.filter(p=>(status==="All"||p.status===status)&&(mode==="All"||p.delivery_mode===mode)&&[p.prog_code,p.client_name,p.programme_title].join(" ").toLowerCase().includes(search.toLowerCase())),[rows,status,mode,search]);
 const avg=rows.length?Math.round(rows.reduce((n,p)=>n+readiness(byProgramme[p.id]||[]),0)/rows.length):0;
 const alertRows=rows.map(p=>({p,alerts:getAlerts(p,canReadCommercial?commercialByProgramme[p.id]||null:null)})).filter(x=>x.alerts.length);
 return <div className="space-y-6">
  <div className="flex flex-wrap items-end justify-between gap-4"><div><p className="text-xs font-bold uppercase tracking-[.16em] text-brand">Operations overview</p><h1 className="mt-2 text-3xl font-bold">Programme dashboard</h1><p className="mt-1 text-sm text-slate-500">Live programme readiness, status and operational risks.</p></div><div className="flex gap-2"><button onClick={load} className="btn btn-light"><RefreshCw size={15}/> Refresh</button><Link href="/programme/new" className="btn btn-primary"><Plus size={16}/> New programme</Link></div></div>
  {error&&<div className="rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">{error}</div>}
  <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4"><Metric label="Total programmes" value={rows.length} hint="All registered programmes" icon={CalendarDays}/><Metric label="Confirmed" value={rows.filter(x=>x.status==="Confirmed").length} hint="Confirmed programme dates" icon={CheckCircle2}/><Metric label="Average readiness" value={avg+"%"} hint="Applicable checklist completion" icon={ArrowUpRight}/><Metric label="Programmes at risk" value={alertRows.length} hint="Missing contacts or PO risks" icon={AlertTriangle}/></div>
  {effectiveRole!=="coordinator"&&alertRows.length>0&&<section className="panel p-5"><h2 className="mb-3 flex items-center gap-2 font-bold text-rose-700"><AlertTriangle size={17}/> Programme attention required</h2><div className="space-y-3">{alertRows.map(({p,alerts})=><div key={p.id} className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-3 last:border-0 last:pb-0"><div><b className="text-sm">{p.prog_code} · {p.client_name}</b><p className="mt-1 text-xs text-slate-500">{alerts.join(" · ")}</p></div><Link href={"/programme/"+p.id} className="text-xs font-bold text-brand">Review programme →</Link></div>)}</div></section>}
  <section className="panel overflow-hidden"><div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 p-5"><div><h2 className="font-bold">Programme register</h2><p className="mt-1 text-xs text-slate-400">{filtered.length} records shown</p></div><div className="flex flex-wrap gap-2"><input className="field min-w-[190px]" placeholder="Search client, code, title…" value={search} onChange={e=>setSearch(e.target.value)}/><select className="field w-auto" value={status} onChange={e=>setStatus(e.target.value)}>{["All","Pending","Confirmed","Postponed","Completed"].map(x=><option key={x}>{x}</option>)}</select><select className="field w-auto" value={mode} onChange={e=>setMode(e.target.value)}>{["All","Physical","Online","Hybrid"].map(x=><option key={x}>{x}</option>)}</select></div></div>
  {loading?<div className="p-12 text-center text-sm text-slate-400">Loading programme register…</div>:filtered.length===0?<div className="p-12 text-center"><CalendarDays className="mx-auto text-slate-300" size={30}/><p className="mt-3 font-semibold">No programmes found</p></div>:<div className="divide-y divide-slate-100">{filtered.map(p=>{const score=readiness(byProgramme[p.id]||[]),risk=getAlerts(p,canReadCommercial?commercialByProgramme[p.id]||null:null);return <div key={p.id} className="grid gap-4 p-5 lg:grid-cols-[1.5fr_1fr_1fr_auto] lg:items-center"><div><div className="flex flex-wrap items-center gap-2"><span className="text-xs font-bold text-brand">{p.prog_code}</span><span className="rounded-full bg-slate-100 px-2.5 py-1 text-[10px] font-bold">{p.status}</span></div><h3 className="mt-2 font-bold">{p.programme_title}</h3><p className="mt-1 text-xs text-slate-500">{p.client_name} · {p.delivery_mode} · {p.total_pax||0} pax</p></div><div><p className="text-xs font-semibold text-slate-500">{p.start_date} – {p.end_date}</p><div className="mt-2 h-2 overflow-hidden rounded-full bg-slate-100"><div className="h-full rounded-full bg-brand" style={{width:score+"%"}}/></div><p className="mt-1 text-[11px] text-slate-400">{score}% readiness</p></div><div>{risk.length?risk.map(x=><p key={x} className="flex items-center gap-1 text-[11px] font-semibold text-rose-600"><AlertTriangle size={12}/>{x}</p>):<span className="text-xs font-semibold text-emerald-600">No active alerts</span>}</div><div className="flex gap-2"><Link href={"/programme/"+p.id} className="btn btn-light whitespace-nowrap">Open sheet <ArrowUpRight size={14}/></Link><Link href={"/programme/"+p.id+"/print"} className="btn btn-primary whitespace-nowrap">Print A4</Link></div></div>;})}</div>}</section>
 </div>;
}

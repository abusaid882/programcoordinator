"use client";
import {useEffect,useState} from "react";
import Link from "next/link";
import {useParams} from "next/navigation";
import {ArrowLeft,Printer} from "lucide-react";
import {requireSupabase} from "../../../../lib/supabase";
import {PHASES,readiness,money} from "../../../../lib/programmes";
import {useAuth} from "../../../../context/AuthContext";

export default function PrintPage(){
 const {id}=useParams();
 const {effectiveRole,actualRole}=useAuth();
 const isCoordinator=effectiveRole==="coordinator";
 const mayReadCommercial=["super_admin","manager","finance"].includes(actualRole)&&effectiveRole!=="coordinator";
 const mayPrintMaster=["super_admin","manager","finance"].includes(effectiveRole);
 const [p,setP]=useState(null),[commercial,setCommercial]=useState(null),[items,setItems]=useState([]);
 const [mode,setMode]=useState("ops"),[dayChecks,setDayChecks]=useState({}),[error,setError]=useState("");
 const [generatedAt]=useState(()=>new Date());
 useEffect(()=>{if(!id)return;(async()=>{try{
  const db=requireSupabase();
  const results=await Promise.all([
   db.from("programmes").select("*").eq("id",id).single(),
   db.from("programme_checklists").select("*").eq("programme_id",id).order("sort_order")
  ]);
  if(results[0].error)throw results[0].error;if(results[1].error)throw results[1].error;
  setP(results[0].data);setItems(results[1].data||[]);
  if(mayReadCommercial){const c=await db.from("programme_commercials").select("*").eq("programme_id",id).maybeSingle();if(c.error)throw c.error;setCommercial(c.data);}
 }catch(e){setError(e.message||"Unable to prepare print sheet.");}})();},[id,mayReadCommercial]);
 useEffect(()=>{if(isCoordinator)setMode("ops");},[isCoordinator]);
 if(!p)return <p className="p-10 text-sm text-slate-500">{error||"Preparing A4 sheet…"}</p>;
 const contacts=Array.isArray(p.contacts)?p.contacts:[];
 const dayCount=Math.max(1,Math.min(Number(p.duration_days)||1,7));
 const dayLabels=Array.from({length:dayCount},(_,i)=>"Day "+(i+1));
 const formatDate=value=>{if(!value)return "—";return new Date(value+"T00:00:00").toLocaleDateString("en-MY",{day:"2-digit",month:"short",year:"numeric"});};
 const dateForDay=index=>{const d=new Date(p.start_date+"T00:00:00");d.setDate(d.getDate()+index);return d.toLocaleDateString("en-MY",{day:"2-digit",month:"short"});};
 const master=mode==="master"&&mayPrintMaster&&!isCoordinator;
 const contactRoles=["Client PIC","Client Emergency","Venue PIC","Lead Trainer (On-site)","Backup Trainer"];
 const grouped=PHASES.map(ph=>({key:ph.key,title:ph.title,rows:items.filter(x=>x.phase===ph.key)})).filter(ph=>ph.rows.length);
 const checkDay=(day,label)=><label key={day+"|"+label} className="inline-flex items-center gap-1"><input type="checkbox" checked={!!dayChecks[day+"|"+label]} onChange={e=>setDayChecks(v=>({...v,[day+"|"+label]:e.target.checked}))}/>{label}</label>;
 return <div className="space-y-4">
  <style jsx global>{'@page{size:A4 portrait;margin:8mm} @media print{html,body{background:#fff!important}.print-sheet{box-shadow:none!important;border:0!important;margin:0!important;padding:0!important;max-width:none!important;width:100%!important}.print\\:hidden{display:none!important}.print-avoid{break-inside:avoid}*{-webkit-print-color-adjust:exact;print-color-adjust:exact}}'}</style>
  <div className="print:hidden flex flex-wrap items-center justify-between gap-3"><Link href={"/programme/"+id} className="btn btn-light"><ArrowLeft size={14}/> Back to workspace</Link><div className="flex items-center gap-2"><span className="text-xs font-semibold text-slate-500">Export mode</span>{isCoordinator?<span className="rounded-lg bg-slate-100 px-3 py-2 text-xs font-semibold">Mode 1 · On-Site Ops Sheet (locked)</span>:<select className="field w-auto" value={mode} onChange={e=>setMode(e.target.value)}><option value="ops">Mode 1: On-Site Ops Sheet</option>{mayPrintMaster&&<option value="master">Mode 2: Master Control Sheet</option>}</select>}<button onClick={()=>window.print()} className="btn btn-primary"><Printer size={15}/> Print / Save as PDF</button></div></div>
  <article className="print-sheet panel mx-auto max-w-[210mm] p-6 text-[9px] leading-tight">
   <header className="flex items-start justify-between border-b-2 border-brand pb-2"><div><p className="font-bold tracking-widest text-brand">MIMOS ACADEMY</p><h1 className="mt-1 text-lg font-extrabold">Programme Control Sheet</h1><p className="mt-1 text-slate-500">{p.prog_code} · {p.status} · {p.delivery_mode}</p></div><div className="text-right"><p className="text-lg font-bold">{readiness(items)}%</p><p className="text-slate-500">READINESS</p><p className="mt-1 text-[8px] text-slate-400">Generated {generatedAt.toLocaleString("en-MY")}</p></div></header>
   <section className="mt-2 grid grid-cols-3 gap-x-3 gap-y-2 print-avoid"><div><b>Programme</b><p>{p.programme_title}</p></div><div><b>Client</b><p>{p.client_name}</p></div><div><b>Participants</b><p>{p.total_pax||0} pax</p></div><div><b>Date</b><p>{formatDate(p.start_date)} – {formatDate(p.end_date)} · {dayCount} day(s)</p></div><div><b>Time</b><p>{p.start_time||"—"} – {p.end_time||"—"}</p></div><div><b>Venue</b><p>{p.venue_room||"—"}, {p.venue_address||"—"}</p></div><div><b>Lead trainer</b><p>{p.lead_trainer||"—"}</p></div><div><b>Backup trainer</b><p>{p.backup_trainer||"—"}</p></div><div><b>Coordinator</b><p>{p.coordinator_name||"—"} · {p.coordinator_phone||"—"}</p></div></section>
   <section className="mt-2 border-t pt-2 print-avoid"><b className="text-[10px]">CONTACT DIRECTORY</b><div className="mt-1 grid grid-cols-5 gap-2">{contactRoles.map(role=>{const list=contacts.filter(c=>c.role===role);return <div key={role}><b>{role}</b>{list.length?list.map((c,i)=><p key={i}>{c.name||"—"}<br/>{c.mobile||"—"}</p>):<p>—</p>}</div>;})}</div></section>
   {master&&commercial&&<section className="mt-2 border-t pt-2 print-avoid"><b className="text-[10px]">COMMERCIAL & DOCUMENTS — CONFIDENTIAL</b><div className="mt-1 grid grid-cols-4 gap-2"><p>Quotation: {commercial.quotation_no||"—"}</p><p>PO: {commercial.po_no||"—"}</p><p>PO status: {commercial.po_received?"Received":"Pending"}</p><p>Quotation: {commercial.quotation_approved?"Approved":"Pending"}</p><p>Contract value: {money(commercial.contract_value)}</p><p>SST: {money(commercial.sst_amount)}</p><p>Total: {money(commercial.total_amount)}</p><p>SST applicable: {commercial.is_sst_applicable?"Yes":"No"}</p><p>Invoice no.: {commercial.invoice_no||"—"}</p><p>Invoice date: {commercial.invoice_date||"—"}</p><p>Payment due: {commercial.payment_due||"—"}</p><p>Payment: {commercial.payment_received?"Received":"Pending"}</p><p>Invoice issued: {commercial.invoice_issued?"Yes":"No"}</p><p>HRDC grant: {p.is_hrdc_grant?"Yes":"No"}</p><p>DO required: {commercial.do_required?"Yes":"No"}</p></div></section>}
   {!master&&<section className="mt-2 rounded border border-slate-300 p-2 print-avoid"><b className="text-[10px]">ON-SITE OPERATIONS</b><div className="mt-1 grid grid-cols-3 gap-2"><p>Guest Wi-Fi SSID: {p.wifi_ssid||"________________"}</p><p>Wi-Fi password: {p.wifi_password||"________________"}</p><p>Emergency / security: __________________</p></div><div className="mt-2 grid grid-cols-2 gap-2">{dayLabels.map((day,index)=><div key={day} className="border p-2"><b>{day} · {dateForDay(index)}</b><div className="mt-1 flex flex-wrap gap-x-3 gap-y-1">{["Attendance","Meals","Photos","Issues logged","Room reset"].map(label=>checkDay(day,label))}</div></div>)}</div></section>}
   <section className="mt-2 border-t pt-2"><div className="flex items-center justify-between"><b className="text-[10px]">CHECKLIST STATUS</b><span>{items.filter(x=>x.is_completed&&x.is_applicable).length}/{items.filter(x=>x.is_applicable).length} applicable items complete · {items.filter(x=>!x.is_applicable).length} N/A</span></div><div className="mt-1 grid grid-cols-2 gap-x-4 gap-y-2">{grouped.map(phase=><div key={phase.key} className="print-avoid"><b>{phase.title}</b>{phase.rows.map(item=><p key={item.id} className="mt-[2px]">{item.is_applicable===false?"N/A":item.is_completed?"☑":"☐"} {item.item_label}{item.item_note?" — "+item.item_note:""}</p>)}</div>)}</div></section>
   <section className="mt-2 border-t pt-2 print-avoid"><b className="text-[10px]">NOTES & RISKS</b><p className="mt-1 whitespace-pre-wrap">{p.notes_and_risks||"—"}</p></section>
   <section className="mt-2 grid grid-cols-3 gap-3 border-t pt-2 print-avoid">{[["Prepared by",p.prepared_by,p.prepared_at],["Reviewed by",p.reviewed_by,p.reviewed_at],["Finance verified",p.finance_verified_by,p.finance_verified_at]].map(([label,name,date])=><div key={label}><b>{label}</b><p className="mt-4 border-t border-slate-400 pt-1">{name||"Name / signature"}</p><p className="text-[8px] text-slate-400">{date?new Date(date).toLocaleString("en-MY"):"Date: __________________"}</p></div>)}</section>
   <p className="mt-2 border-t pt-1 text-center text-[8px] text-slate-500">MIMOS Academy · Confidential · {master?"Master Control Sheet":"On-Site Ops Sheet"} · Generated {generatedAt.toLocaleString("en-MY")}</p>
  </article>
 </div>;
}

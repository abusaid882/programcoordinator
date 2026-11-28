"use client";
import {useCallback,useEffect,useMemo,useState} from "react";
import Link from "next/link";
import {useParams} from "next/navigation";
import {ArrowLeft,Printer,Save,ShieldCheck,AlertTriangle,Plus,Trash2} from "lucide-react";
import {requireSupabase} from "../../../lib/supabase";
import {PHASES,CONTACT_ROLES,readiness,getAlerts,money} from "../../../lib/programmes";
import {useAuth} from "../../../context/AuthContext";

export default function Workspace(){
 const {id}=useParams();
 const {profile,user,effectiveRole,actualRole}=useAuth();
 const [p,setP]=useState(null),[commercial,setCommercial]=useState(null),[items,setItems]=useState([]);
 const [busy,setBusy]=useState(false),[error,setError]=useState(""),[saved,setSaved]=useState("");
 const canCommercial=["super_admin","manager","finance"].includes(effectiveRole);
 const canReadCommercial=["super_admin","manager","finance"].includes(actualRole)&&effectiveRole!=="coordinator";
 const canReview=["super_admin","manager"].includes(effectiveRole);

 const load=useCallback(async()=>{
  try{
   const db=requireSupabase();
   const [{data:programme,error:pe},{data:checklists,error:ce}]=await Promise.all([
    db.from("programmes").select("*").eq("id",id).single(),
    db.from("programme_checklists").select("*").eq("programme_id",id).order("sort_order")
   ]);
   if(pe)throw pe;if(ce)throw ce;
   setP(programme);setItems(checklists||[]);
   if(canReadCommercial){
    const {data,error:commercialError}=await db.from("programme_commercials").select("*").eq("programme_id",id).maybeSingle();
    if(commercialError)throw commercialError;
    setCommercial(data);
   }else setCommercial(null);
  }catch(e){setError(e.message||"Unable to load programme.");}
 },[id,canReadCommercial]);

 useEffect(()=>{if(id)load();},[id,load]);
 useEffect(()=>{
  if(!id)return;
  const db=requireSupabase();
  const channel=db.channel("programme-checklists-"+id).on("postgres_changes",{event:"*",schema:"public",table:"programme_checklists",filter:"programme_id=eq."+id},payload=>{
   setItems(current=>{
    if(payload.eventType==="DELETE")return current.filter(x=>x.id!==payload.old.id);
    const row=payload.new;if(!row?.id)return current;
    const exists=current.some(x=>x.id===row.id);
    return (exists?current.map(x=>x.id===row.id?row:x):[...current,row]).sort((a,b)=>(a.sort_order||0)-(b.sort_order||0));
   });
  }).subscribe();
  return()=>{db.removeChannel(channel);};
 },[id]);

 const score=useMemo(()=>readiness(items),[items]);
 const alerts=p?getAlerts(p,canCommercial?commercial:null):[];
 const set=(key,value)=>setP(current=>({...current,[key]:value}));
 const setContact=(index,key,value)=>set("contacts",(p.contacts||[]).map((contact,i)=>i===index?{...contact,[key]:value}:contact));
 const addContact=role=>set("contacts",[...(p.contacts||[]),{role,name:"",position:"",mobile:"",email:""}]);
 const removeContact=index=>set("contacts",(p.contacts||[]).filter((_,i)=>i!==index));

 async function saveProgramme(){
  setBusy(true);setError("");setSaved("");
  try{
   const {error}=await requireSupabase().from("programmes").update({
    client_name:p.client_name,programme_title:p.programme_title,start_date:p.start_date,end_date:p.end_date,
    start_time:p.start_time,end_time:p.end_time,venue_room:p.venue_room,venue_address:p.venue_address,
    delivery_mode:p.delivery_mode,status:p.status,lead_trainer:p.lead_trainer,backup_trainer:p.backup_trainer,
    coordinator_name:p.coordinator_name,coordinator_phone:p.coordinator_phone,total_pax:p.total_pax,
    slide_language:p.slide_language,presentation_language:p.presentation_language,whatsapp_group_link:p.whatsapp_group_link,
    wifi_ssid:p.wifi_ssid,wifi_password:p.wifi_password,contacts:p.contacts, is_hrdc_grant:p.is_hrdc_grant,
    notes_and_risks:p.notes_and_risks,updated_at:new Date().toISOString()
   }).eq("id",id);
   if(error)throw error;
   setSaved("Programme details saved.");
   await load();
  }catch(e){setError(e.message);}finally{setBusy(false);}
 }

 async function saveCommercial(){
  if(!commercial)return;
  setBusy(true);setError("");setSaved("");
  try{
   const payload={quotation_no:commercial.quotation_no,po_no:commercial.po_no,contract_value:commercial.contract_value,
    is_sst_applicable:commercial.is_sst_applicable,invoice_no:commercial.invoice_no,invoice_date:commercial.invoice_date,
    payment_due:commercial.payment_due,quotation_approved:commercial.quotation_approved,po_received:commercial.po_received,
    invoice_issued:commercial.invoice_issued,payment_received:commercial.payment_received,do_required:commercial.do_required,
    updated_at:new Date().toISOString()};
   const {error}=await requireSupabase().from("programme_commercials").update(payload).eq("programme_id",id);
   if(error)throw error;
   setSaved("Commercial record saved.");await load();
  }catch(e){setError(e.message);}finally{setBusy(false);}
 }

 async function updateItem(item,patch){
  const next={...item,...patch};setItems(rows=>rows.map(x=>x.id===item.id?next:x));
  const update={...patch};
  if(patch.is_completed===true){update.completed_at=new Date().toISOString();update.completed_by=profile?.full_name||user?.email||"User";}
  if(patch.is_completed===false){update.completed_at=null;update.completed_by=null;}
  const {error}=await requireSupabase().from("programme_checklists").update(update).eq("id",item.id);
  if(error){setError(error.message);load();}
 }

 async function sign(stage){
  setError("");const now=new Date().toISOString(),name=profile?.full_name||user?.email||"User";
  const fields=stage==="prepared"?{prepared_by:name,prepared_at:now}:stage==="reviewed"?{reviewed_by:name,reviewed_at:now}:{finance_verified_by:name,finance_verified_at:now};
  const {error}=await requireSupabase().from("programmes").update(fields).eq("id",id);
  if(error){setError(error.message);return;}await load();setSaved("Sign-off recorded.");
 }

 if(!p)return <div className="p-12 text-center text-sm text-slate-500">{error||"Loading programme…"}</div>;
 const input=(label,key,type="text")=><label><span className="label">{label}</span><input className="field" type={type} value={p[key]??""} onChange={e=>set(key,type==="number"?Number(e.target.value):e.target.value)}/></label>;
 const toggle=(label,key)=><label className="flex items-center gap-2 text-xs font-medium text-slate-600"><input type="checkbox" checked={!!commercial?.[key]} onChange={e=>setCommercial(v=>({...v,[key]:e.target.checked}))}/>{label}</label>;

 return <div className="space-y-5">
  <div className="flex flex-wrap items-center justify-between gap-3"><div><Link href="/" className="mb-3 inline-flex items-center gap-2 text-xs font-semibold text-slate-500"><ArrowLeft size={14}/> Dashboard</Link><div className="flex flex-wrap items-center gap-2"><span className="text-xs font-bold text-brand">{p.prog_code}</span><span className="rounded-full bg-slate-100 px-2.5 py-1 text-[10px] font-bold">{p.status}</span><span className="rounded-full bg-blue-50 px-2.5 py-1 text-[10px] font-bold text-brand">{effectiveRole.replaceAll("_"," ")}</span></div><h1 className="mt-2 text-2xl font-bold">{p.programme_title}</h1><p className="mt-1 text-sm text-slate-500">{p.client_name} · {p.start_date} – {p.end_date} · {score}% readiness</p></div><div className="flex gap-2"><Link href={`/programme/${id}/print`} className="btn btn-light"><Printer size={15}/> Print A4</Link><button onClick={saveProgramme} disabled={busy} className="btn btn-primary"><Save size={15}/>{busy?"Saving…":"Save programme"}</button></div></div>
  {alerts.length>0&&<div className="rounded-xl border border-rose-200 bg-rose-50 p-4"><p className="flex items-center gap-2 text-sm font-bold text-rose-700"><AlertTriangle size={16}/> Attention required</p><ul className="mt-2 list-inside list-disc text-xs text-rose-700">{alerts.map(a=><li key={a}>{a}</li>)}</ul></div>}
  {error&&<p className="rounded-lg bg-rose-50 p-3 text-sm text-rose-700">{error}</p>}{saved&&<p className="rounded-lg bg-emerald-50 p-3 text-sm text-emerald-700">{saved}</p>}

  <section className="panel p-5"><h2 className="mb-4 font-bold">1. Programme details</h2><div className="grid gap-4 sm:grid-cols-3">{input("Client","client_name")}{input("Programme title","programme_title")}{input("Start date","start_date","date")}{input("End date","end_date","date")}{input("Start time","start_time","time")}{input("End time","end_time","time")}{input("Venue / room","venue_room")}{input("Venue address","venue_address")}{input("Lead trainer","lead_trainer")}{input("Backup trainer","backup_trainer")}{input("Coordinator","coordinator_name")}{input("Coordinator phone","coordinator_phone")}{input("Total pax","total_pax","number")}<label><span className="label">Delivery mode</span><select className="field" value={p.delivery_mode} onChange={e=>set("delivery_mode",e.target.value)}>{["Physical","Online","Hybrid"].map(x=><option key={x}>{x}</option>)}</select></label><label><span className="label">Status</span><select className="field" value={p.status} onChange={e=>set("status",e.target.value)}>{["Pending","Confirmed","Postponed","Completed"].map(x=><option key={x}>{x}</option>)}</select></label></div><div className="mt-4 grid gap-4 sm:grid-cols-3">{input("WhatsApp group link","whatsapp_group_link")}{input("Guest Wi-Fi SSID","wifi_ssid")}{input("Guest Wi-Fi password","wifi_password")}</div></section>

  <section className="panel p-5"><h2 className="mb-4 font-bold">2. Contacts directory</h2><div className="space-y-3">{(p.contacts||[]).map((c,index)=><div key={index} className="grid gap-2 rounded-xl bg-slate-50 p-3 sm:grid-cols-[1.1fr_1fr_1fr_1fr_1fr_auto]"><select className="field" value={c.role||CONTACT_ROLES[0]} onChange={e=>setContact(index,"role",e.target.value)}>{CONTACT_ROLES.map(r=><option key={r}>{r}</option>)}</select>{["name","position","mobile","email"].map(k=><input key={k} aria-label={c.role+" "+k} className="field" placeholder={k} value={c[k]||""} onChange={e=>setContact(index,k,e.target.value)}/>)}<button type="button" className="btn btn-light" aria-label="Remove contact" onClick={()=>removeContact(index)}><Trash2 size={14}/></button></div>)}<div className="flex flex-wrap gap-2">{CONTACT_ROLES.map(role=><button type="button" key={role} className="btn btn-light" onClick={()=>addContact(role)}><Plus size={13}/>{role}</button>)}</div><p className="text-xs text-slate-400">Contacts are saved with the programme record when you select Save programme.</p></div></section>

  {canCommercial&&commercial&&<section className="panel p-5"><div className="mb-4 flex items-center justify-between"><h2 className="font-bold">3. Commercial & documents</h2><span className="text-[10px] font-bold text-slate-400">CONFIDENTIAL</span></div><div className="grid gap-4 sm:grid-cols-3"><label><span className="label">Quotation no.</span><input className="field" value={commercial.quotation_no||""} onChange={e=>setCommercial(v=>({...v,quotation_no:e.target.value}))}/></label><label><span className="label">PO no.</span><input className="field" value={commercial.po_no||""} onChange={e=>setCommercial(v=>({...v,po_no:e.target.value}))}/></label><label><span className="label">Contract value (RM)</span><input className="field" type="number" min="0" step=".01" value={commercial.contract_value??0} onChange={e=>setCommercial(v=>({...v,contract_value:Number(e.target.value)}))}/></label><label><span className="label">Invoice no.</span><input className="field" value={commercial.invoice_no||""} onChange={e=>setCommercial(v=>({...v,invoice_no:e.target.value}))}/></label><label><span className="label">Invoice date</span><input className="field" type="date" value={commercial.invoice_date||""} onChange={e=>setCommercial(v=>({...v,invoice_date:e.target.value}))}/></label><label><span className="label">Payment due</span><input className="field" type="date" value={commercial.payment_due||""} onChange={e=>setCommercial(v=>({...v,payment_due:e.target.value}))}/></label></div><div className="mt-4 flex flex-wrap gap-5">{toggle("Quotation approved","quotation_approved")}{toggle("PO received","po_received")}{toggle("SST applicable","is_sst_applicable")}{toggle("Invoice issued","invoice_issued")}{toggle("Payment received","payment_received")}{toggle("DO required","do_required")}</div><div className="mt-4 grid gap-3 rounded-xl bg-blue-50 p-4 sm:grid-cols-3"><div><p className="text-xs text-slate-500">Contract value</p><b>{money(commercial.contract_value)}</b></div><div><p className="text-xs text-slate-500">SST (calculated by database)</p><b>{money(commercial.sst_amount)}</b></div><div><p className="text-xs text-slate-500">Total</p><b className="text-brand">{money(commercial.total_amount)}</b></div></div><div className="mt-4 flex justify-end"><button onClick={saveCommercial} disabled={busy} className="btn btn-primary"><Save size={14}/> Save commercial record</button></div></section>}

  <section className="panel p-5"><div className="mb-4 flex flex-wrap items-center justify-between"><div><h2 className="font-bold">4. Dynamic operational checklists</h2><p className="mt-1 text-xs text-slate-400">Live updates · completion notes · applicable / N/A per programme</p></div><b className="text-xl text-brand">{score}%</b></div><div className="h-2 overflow-hidden rounded-full bg-slate-100"><div className="h-full bg-brand" style={{width:score+"%"}}/></div><div className="mt-2 text-xs text-slate-500">{items.filter(x=>x.is_completed&&x.is_applicable).length} completed · {items.filter(x=>x.is_applicable).length} applicable · {items.filter(x=>!x.is_applicable).length} N/A</div><div className="mt-5 space-y-5">{PHASES.map(phase=>{const group=items.filter(x=>x.phase===phase.key);if(!group.length)return null;return <div key={phase.key}><div className="mb-2 flex items-center justify-between border-b border-slate-100 pb-2"><h3 className="text-sm font-bold">{phase.title}</h3><span className="text-[10px] text-slate-400">{group.filter(x=>x.is_completed&&x.is_applicable).length}/{group.filter(x=>x.is_applicable).length} done</span></div><div className="space-y-2">{group.map(item=><div key={item.id} className={`rounded-lg border p-3 ${item.is_applicable?"border-slate-100":"border-amber-200 bg-amber-50/50"}`}><div className="flex flex-wrap items-center justify-between gap-2"><label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={!!item.is_completed} disabled={!item.is_applicable} onChange={e=>updateItem(item,{is_completed:e.target.checked})}/><span className={item.is_completed?"text-slate-400 line-through":"font-medium"}>{item.item_label}</span></label><label className="flex items-center gap-1 text-[11px] text-slate-500"><input type="checkbox" checked={!item.is_applicable} onChange={e=>updateItem(item,{is_applicable:!e.target.checked,is_completed:e.target.checked?false:item.is_completed})}/> N/A</label></div><input className="field mt-2" placeholder="Action note / owner / follow-up…" value={item.item_note||""} onChange={e=>setItems(rows=>rows.map(x=>x.id===item.id?{...x,item_note:e.target.value}:x))} onBlur={e=>updateItem(item,{item_note:e.target.value})}/>{item.completed_at&&<p className="mt-1 text-[10px] text-emerald-700">Completed by {item.completed_by||"team"} · {new Date(item.completed_at).toLocaleString()}</p>}</div>)}</div></div>;})}</div></section>

  <section className="panel p-5"><h2 className="mb-3 font-bold">5. Notes & risks</h2><textarea rows="4" className="field" value={p.notes_and_risks||""} onChange={e=>set("notes_and_risks",e.target.value)}/><div className="mt-4 flex flex-wrap gap-2"><button onClick={()=>sign("prepared")} className="btn btn-light"><ShieldCheck size={14}/> Prepared by Coordinator</button>{canReview&&<button onClick={()=>sign("reviewed")} className="btn btn-light"><ShieldCheck size={14}/> Reviewed by Programme Manager</button>}{["finance","super_admin"].includes(effectiveRole)&&<button onClick={()=>sign("finance")} className="btn btn-light"><ShieldCheck size={14}/> Finance Verified</button>}</div><div className="mt-3 grid gap-2 sm:grid-cols-3">{[["Prepared",p.prepared_by,p.prepared_at],["Reviewed",p.reviewed_by,p.reviewed_at],["Finance",p.finance_verified_by,p.finance_verified_at]].map(([label,name,date])=><div key={label} className="rounded-lg bg-slate-50 p-3 text-xs"><b>{label}</b><p className="mt-1">{name||"Pending"}</p><p className="text-slate-400">{date?new Date(date).toLocaleString():""}</p></div>)}</div></section>
 </div>;
}

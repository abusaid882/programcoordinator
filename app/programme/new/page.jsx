"use client";
import {useState} from "react";
import {useRouter} from "next/navigation";
import Link from "next/link";
import {ArrowLeft,Save} from "lucide-react";
import {requireSupabase} from "../../../lib/supabase";
import {generateCode,blankContacts,buildChecklistTemplate} from "../../../lib/programmes";
import {useAuth} from "../../../context/AuthContext";
export default function NewProgramme(){
 const {profile,effectiveRole}=useAuth(),router=useRouter();
 const [form,setForm]=useState({client_name:"",programme_title:"",start_date:"",end_date:"",start_time:"09:00",end_time:"17:00",venue_room:"",venue_address:"",delivery_mode:"Physical",status:"Pending",lead_trainer:"",backup_trainer:"",coordinator_name:"",coordinator_phone:"",total_pax:0,slide_language:"English",presentation_language:"Dwi Bahasa",whatsapp_group_link:"",wifi_ssid:"",wifi_password:"",contacts:blankContacts(),is_hrdc_grant:false,notes_and_risks:""});
 const [commercial,setCommercial]=useState({contract_value:0,is_sst_applicable:false}),[saving,setSaving]=useState(false),[error,setError]=useState("");
 const canCommercial=["super_admin","manager","finance"].includes(effectiveRole);
 const change=(k,v)=>setForm(s=>({...s,[k]:v}));
 const field=(label,key,type="text",opts=null)=><label><span className="label">{label}</span>{opts?<select className="field" value={form[key]} onChange={e=>change(key,e.target.value)}>{opts.map(x=><option key={x}>{x}</option>)}</select>:<input required={["client_name","programme_title","start_date","end_date"].includes(key)} className="field" type={type} value={form[key]??""} onChange={e=>change(key,type==="number"?Number(e.target.value):e.target.value)}/>}</label>;
 async function submit(e){e.preventDefault();setSaving(true);setError("");try{
  const payload={...form,prog_code:generateCode(form.client_name,form.start_date)};
  const db=requireSupabase();
  const {data,error}=await db.from("programmes").insert(payload).select("id").single();
  if(error)throw error;
  const checklistRows=buildChecklistTemplate(form.delivery_mode,form.is_hrdc_grant).map(row=>({...row,programme_id:data.id}));
  const checklistResult=await db.from("programme_checklists").insert(checklistRows);
  if(checklistResult.error){await db.from("programmes").delete().eq("id",data.id);throw checklistResult.error;}
  if(canCommercial){const result=await db.from("programme_commercials").insert({programme_id:data.id,contract_value:commercial.contract_value,is_sst_applicable:commercial.is_sst_applicable});if(result.error){await db.from("programme_checklists").delete().eq("programme_id",data.id);await db.from("programmes").delete().eq("id",data.id);throw result.error;}}
  router.push("/programme/"+data.id);
 }catch(err){setError(err.message||"Unable to create programme");}finally{setSaving(false);}}
 return <div className="mx-auto max-w-4xl space-y-5"><Link href="/" className="inline-flex items-center gap-2 text-sm font-semibold text-slate-500"><ArrowLeft size={15}/> Dashboard</Link><div><p className="text-xs font-bold uppercase tracking-widest text-brand">Programme registration</p><h1 className="mt-2 text-3xl font-bold">Create programme</h1><p className="mt-1 text-sm text-slate-500">A standard operational checklist is created automatically for each new programme.</p></div>
 <form onSubmit={submit} className="panel space-y-6 p-6"><section><h2 className="mb-4 font-bold">1. Programme details</h2><div className="grid gap-4 sm:grid-cols-2">{field("Client / organisation","client_name")}{field("Programme title","programme_title")}{field("Start date","start_date","date")}{field("End date","end_date","date")}{field("Start time","start_time","time")}{field("End time","end_time","time")}{field("Delivery mode","delivery_mode","text",["Physical","Online","Hybrid"])}{field("Status","status","text",["Pending","Confirmed","Postponed","Completed"])}{field("Venue / room","venue_room")}{field("Venue address","venue_address")}{field("Lead trainer","lead_trainer")}{field("Backup trainer","backup_trainer")}{field("Coordinator","coordinator_name")}{field("Coordinator phone","coordinator_phone")}{field("Total participants","total_pax","number")}{field("Slide language","slide_language")}{field("Presentation language","presentation_language")}</div></section>
 <section className="border-t border-slate-100 pt-5"><h2 className="mb-4 font-bold">2. Operational setup</h2><div className="grid gap-4 sm:grid-cols-2">{field("WhatsApp group link","whatsapp_group_link")}{field("Guest Wi-Fi SSID","wifi_ssid")}{field("Guest Wi-Fi password","wifi_password")}</div><label className="mt-4 flex items-center gap-2 text-sm"><input type="checkbox" checked={form.is_hrdc_grant} onChange={e=>change("is_hrdc_grant",e.target.checked)}/> HRDC grant programme</label></section>
 {canCommercial&&<section className="border-t border-slate-100 pt-5"><h2 className="mb-4 font-bold">3. Commercial setup</h2><div className="grid gap-4 sm:grid-cols-2"><label><span className="label">Contract value (RM)</span><input className="field" type="number" min="0" step=".01" value={commercial.contract_value} onChange={e=>setCommercial(v=>({...v,contract_value:Number(e.target.value)}))}/></label><label className="flex items-center gap-2 self-end pb-3 text-sm"><input type="checkbox" checked={commercial.is_sst_applicable} onChange={e=>setCommercial(v=>({...v,is_sst_applicable:e.target.checked}))}/> SST applicable (8%)</label></div></section>}
 <section className="border-t border-slate-100 pt-5"><label><span className="label">Notes & risks</span><textarea rows="3" className="field" value={form.notes_and_risks} onChange={e=>change("notes_and_risks",e.target.value)}/></label></section>
 {error&&<p className="rounded-lg bg-rose-50 p-3 text-sm text-rose-700">{error}</p>}<div className="flex justify-end gap-2"><Link href="/" className="btn btn-light">Cancel</Link><button disabled={saving} className="btn btn-primary"><Save size={15}/>{saving?"Saving…":"Create programme"}</button></div></form></div>;
}

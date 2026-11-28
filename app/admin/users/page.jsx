"use client";
import { useEffect,useState } from "react";
import { ShieldCheck,Save,Users } from "lucide-react";
import { requireSupabase } from "../../../lib/supabase";
import { useAuth } from "../../../context/AuthContext";
const roles=["super_admin","programme_manager","coordinator","finance"];
export default function UserManagement(){
 const {profile}=useAuth(); const [users,setUsers]=useState([]),[busy,setBusy]=useState(""),[error,setError]=useState(""),[message,setMessage]=useState("");
 async function load(){setError("");const {data,error}=await requireSupabase().from("user_profiles").select("id,email,full_name,role,created_at").order("created_at");if(error)setError(error.message);else setUsers(data||[]);}
 useEffect(()=>{if(profile?.role==="super_admin")load();},[profile]);
 async function save(row){setBusy(row.id);setError("");setMessage("");const {error}=await requireSupabase().rpc("admin_update_profile",{p_user_id:row.id,p_full_name:row.full_name||null,p_role:row.role});if(error)setError(error.message);else setMessage("User profile updated.");setBusy("");}
 if(profile?.role!=="super_admin")return <div className="panel p-8 text-sm text-rose-700">You are not authorised to manage users.</div>;
 return <div className="space-y-5"><div><p className="text-xs font-bold uppercase tracking-widest text-brand">Administration</p><h1 className="mt-2 text-3xl font-bold">User management</h1><p className="mt-1 text-sm text-slate-500">Manage names and database-enforced application roles.</p></div>
 {error&&<p className="rounded-lg bg-rose-50 p-3 text-sm text-rose-700">{error}</p>}{message&&<p className="rounded-lg bg-emerald-50 p-3 text-sm text-emerald-700">{message}</p>}
 <section className="panel overflow-hidden"><div className="flex items-center gap-2 border-b p-5"><Users size={18}/><b>{users.length} registered users</b></div><div className="divide-y">{users.map(row=><div key={row.id} className="grid gap-3 p-5 md:grid-cols-[1fr_1fr_220px_auto] md:items-end"><label><span className="label">Email</span><input className="field bg-slate-50" value={row.email} disabled/></label><label><span className="label">Full name</span><input className="field" value={row.full_name||""} onChange={e=>setUsers(a=>a.map(x=>x.id===row.id?{...x,full_name:e.target.value}:x))}/></label><label><span className="label">Role</span><select className="field" value={row.role} onChange={e=>setUsers(a=>a.map(x=>x.id===row.id?{...x,role:e.target.value}:x))}>{roles.map(role=><option key={role} value={role}>{role.replaceAll("_"," ")}</option>)}</select></label><button disabled={busy===row.id} onClick={()=>save(row)} className="btn btn-primary"><Save size={14}/>{busy===row.id?"Saving…":"Save"}</button></div>)}</div></section>
 <p className="flex items-center gap-2 text-xs text-slate-500"><ShieldCheck size={14}/> Role changes are validated by a database RPC; client-side controls alone do not grant privileges.</p></div>;
}

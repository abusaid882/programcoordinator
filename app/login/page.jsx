"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { GraduationCap, LockKeyhole } from "lucide-react";
import { useAuth } from "../../context/AuthContext";

export default function LoginPage() {
  const { user, loading, signIn } = useAuth();
  const router = useRouter();
  const [email,setEmail]=useState("");
  const [password,setPassword]=useState("");
  const [busy,setBusy]=useState(false);
  const [error,setError]=useState("");
  useEffect(()=>{ if(!loading && user) router.replace("/"); },[loading,user,router]);
  async function submit(e){e.preventDefault();setBusy(true);setError("");try{await signIn(email.trim(),password);router.replace("/");}catch(err){setError(err.message||"Unable to sign in.");}finally{setBusy(false);}}
  return <div className="min-h-[78vh] grid place-items-center"><div className="panel w-full max-w-md p-8">
    <div className="mb-7 text-center"><span className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-brand text-white"><GraduationCap size={30}/></span><p className="mt-4 text-xs font-bold uppercase tracking-[.2em] text-brand">MIMOS Academy</p><h1 className="mt-2 text-2xl font-bold">Programme Control</h1><p className="mt-1 text-sm text-slate-500">Sign in with your authorised account</p></div>
    <form onSubmit={submit} className="space-y-4"><label className="block"><span className="label">Email address</span><input className="field" type="email" autoComplete="username" required value={email} onChange={e=>setEmail(e.target.value)} placeholder="name@organisation.com"/></label><label className="block"><span className="label">Password</span><input className="field" type="password" autoComplete="current-password" required value={password} onChange={e=>setPassword(e.target.value)} placeholder="Your password"/></label>
    {error&&<p role="alert" className="rounded-lg bg-rose-50 p-3 text-sm text-rose-700">{error}</p>}
    <button disabled={busy} className="btn btn-primary w-full justify-center"><LockKeyhole size={16}/>{busy?"Signing in…":"Sign in securely"}</button></form>
    <p className="mt-6 text-center text-xs text-slate-400">Access is managed by MIMOS Academy administrators.</p>
  </div></div>;
}

"use client";
import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { requireSupabase } from "../lib/supabase";

const AuthContext = createContext(null);
export function AuthProvider({children}) {
  const [user,setUser]=useState(null);
  const [profile,setProfile]=useState(null);
  const [loading,setLoading]=useState(true);
  const router=useRouter();
  const pathname=usePathname();

  const loadProfile=useCallback(async(authUser)=>{
    if(!authUser){setProfile(null);return null;}
    const {data,error}=await requireSupabase().from("user_profiles").select("id,email,full_name,role,created_at").eq("id",authUser.id).maybeSingle();
    if(error) throw error;
    setProfile(data);
    return data;
  },[]);

  useEffect(()=>{
    let alive=true;
    const db=requireSupabase();
    async function init(){
      try{
        const {data:{user:authUser},error}=await db.auth.getUser();
        if(error) throw error;
        if(!alive)return;
        setUser(authUser||null);
        if(authUser) await loadProfile(authUser);
      }catch(e){if(alive){setUser(null);setProfile(null);}}
      finally{if(alive)setLoading(false);}
    }
    init();
    const {data:{subscription}}=db.auth.onAuthStateChange((event,session)=>{
      const nextUser=session?.user||null;
      setUser(nextUser);
      if(!nextUser){setProfile(null);setLoading(false);}
      else if(event==="SIGNED_IN"||event==="TOKEN_REFRESHED"||event==="USER_UPDATED"){
        Promise.resolve().then(()=>loadProfile(nextUser)).catch(()=>setProfile(null)).finally(()=>setLoading(false));
      }
    });
    return ()=>{alive=false;subscription.unsubscribe();};
  },[loadProfile]);

  useEffect(()=>{
    if(loading)return;
    if(!user && pathname!=="/login") router.replace("/login");
    if(user && pathname==="/login") router.replace("/");
  },[loading,user,pathname,router]);

  const signIn=async(email,password)=>{
    const {data,error}=await requireSupabase().auth.signInWithPassword({email,password});
    if(error)throw error;
    setUser(data.user);
    await loadProfile(data.user);
    return data;
  };
  const signOut=async()=>{
    const {error}=await requireSupabase().auth.signOut();
    if(error)throw error;
    setUser(null);setProfile(null);
  };
  const value={user,profile,loading,signIn,signOut,refreshProfile:()=>loadProfile(user)};
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
export function useAuth(){const value=useContext(AuthContext);if(!value)throw new Error("useAuth must be used inside AuthProvider");return value;}

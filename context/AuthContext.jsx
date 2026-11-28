"use client";
import {createContext,useCallback,useContext,useEffect,useMemo,useState} from "react";
import {usePathname,useRouter} from "next/navigation";
import {requireSupabase} from "../lib/supabase";

const AuthContext=createContext(null);

export function AuthProvider({children}){
  const [user,setUser]=useState(null);
  const [profile,setProfile]=useState(null);
  const [loading,setLoading]=useState(true);
  const [simulatedRole,setSimulatedRoleState]=useState(null);
  const router=useRouter();
  const pathname=usePathname();

  const loadProfile=useCallback(async(authUser)=>{
    if(!authUser){setProfile(null);setSimulatedRoleState(null);return null;}
    const {data,error}=await requireSupabase().from("profiles").select("id,email,full_name,role,created_at").eq("id",authUser.id).maybeSingle();
    if(error)throw error;
    setProfile(data);
    if(data?.role!=="super_admin")setSimulatedRoleState(null);
    return data;
  },[]);

  useEffect(()=>{
    let alive=true;
    const db=requireSupabase();
    async function init(){
      try{
        const {data:{user:authUser},error}=await db.auth.getUser();
        if(error)throw error;
        if(!alive)return;
        setUser(authUser||null);
        if(authUser)await loadProfile(authUser);
      }catch{if(alive){setUser(null);setProfile(null);}}
      finally{if(alive)setLoading(false);}
    }
    init();
    const {data:{subscription}}=db.auth.onAuthStateChange((event,session)=>{
      const nextUser=session?.user||null;
      setUser(nextUser);
      if(!nextUser){setProfile(null);setSimulatedRoleState(null);setLoading(false);}
      else if(["SIGNED_IN","TOKEN_REFRESHED","USER_UPDATED"].includes(event)){
        Promise.resolve().then(()=>loadProfile(nextUser)).catch(()=>setProfile(null)).finally(()=>setLoading(false));
      }
    });
    return()=>{alive=false;subscription.unsubscribe();};
  },[loadProfile]);

  useEffect(()=>{
    if(loading)return;
    if(!user&&pathname!=="/login")router.replace("/login");
    if(user&&pathname==="/login")router.replace("/");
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
    setUser(null);setProfile(null);setSimulatedRoleState(null);
  };
  const setSimulatedRole=role=>{
    if(profile?.role!=="super_admin")return;
    const allowed=["manager","coordinator","finance","super_admin"];
    setSimulatedRoleState(allowed.includes(role)&&role!=="super_admin"?role:null);
  };
  const effectiveRole=profile?.role==="super_admin"?(simulatedRole||"super_admin"):(profile?.role||"coordinator");
  const value=useMemo(()=>({user,profile,loading,signIn,signOut,refreshProfile:()=>loadProfile(user),actualRole:profile?.role||null,simulatedRole,effectiveRole,setSimulatedRole}),[user,profile,loading,simulatedRole,loadProfile]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
export function useAuth(){const value=useContext(AuthContext);if(!value)throw new Error("useAuth must be used inside AuthProvider");return value;}

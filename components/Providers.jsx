"use client";
import { createContext, useContext, useEffect, useState } from "react";
import { ROLES } from "../lib/programmes";
const RoleContext = createContext(null);
export function Providers({ children }) {
  const [role, setRole] = useState("Programme Manager");
  useEffect(() => { const saved = localStorage.getItem("mimos-role"); if (ROLES.includes(saved)) setRole(saved); }, []);
  const changeRole = value => { setRole(value); localStorage.setItem("mimos-role", value); };
  return <RoleContext.Provider value={{ role, setRole: changeRole }}>{children}</RoleContext.Provider>;
}
export function useRole() { return useContext(RoleContext); }
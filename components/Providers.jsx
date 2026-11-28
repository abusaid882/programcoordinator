"use client";
import { AuthProvider, useAuth } from "../context/AuthContext";
export function Providers({ children }) { return <AuthProvider>{children}</AuthProvider>; }
export function useRole() {
  const { profile } = useAuth();
  return { role: profile?.role || "coordinator", profile };
}
export { useAuth };

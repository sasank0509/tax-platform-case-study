"use client";
import React, { createContext, useContext, useEffect, useState } from "react";
import { users } from "@/lib/mockData";
import { Role, User } from "@/lib/types";

interface SessionState {
  user: User | null;
  activeRole: Role | null;
  loginAs: (userId: string) => void;
  switchRole: (role: Role) => void;
  logout: () => void;
}

const SessionContext = createContext<SessionState>({
  user: null,
  activeRole: null,
  loginAs: () => {},
  switchRole: () => {},
  logout: () => {},
});

export function useSession() {
  return useContext(SessionContext);
}

export function SessionProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [activeRole, setActiveRole] = useState<Role | null>(null);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    const savedUserId = window.localStorage.getItem("ledger_user_id");
    const savedRole = window.localStorage.getItem("ledger_active_role") as Role | null;
    if (savedUserId) {
      const u = users.find((x) => x.id === savedUserId) || null;
      setUser(u);
      setActiveRole(savedRole || u?.roles[0] || null);
    }
    setHydrated(true);
  }, []);

  const loginAs = (userId: string) => {
    const u = users.find((x) => x.id === userId) || null;
    setUser(u);
    const role = u?.roles[0] || null;
    setActiveRole(role);
    if (u) {
      window.localStorage.setItem("ledger_user_id", u.id);
      if (role) window.localStorage.setItem("ledger_active_role", role);
    }
  };

  const switchRole = (role: Role) => {
    setActiveRole(role);
    window.localStorage.setItem("ledger_active_role", role);
  };

  const logout = () => {
    setUser(null);
    setActiveRole(null);
    window.localStorage.removeItem("ledger_user_id");
    window.localStorage.removeItem("ledger_active_role");
  };

  if (!hydrated) return null;

  return (
    <SessionContext.Provider value={{ user, activeRole, loginAs, switchRole, logout }}>
      {children}
    </SessionContext.Provider>
  );
}

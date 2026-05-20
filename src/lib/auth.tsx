import { createContext, useContext, useEffect, useState, type ReactNode } from "react";

const ADMIN_USERNAME = "admin";
const ADMIN_PASSWORD = "admin123";
const STORAGE_KEY = "portfolio_admin_auth_v1";

type AuthCtx = {
  isAdmin: boolean;
  login: (username: string, password: string) => boolean;
  logout: () => void;
};

const Ctx = createContext<AuthCtx | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [isAdmin, setIsAdmin] = useState(false);

  useEffect(() => {
    try {
      if (typeof window !== "undefined" && localStorage.getItem(STORAGE_KEY) === "1") {
        setIsAdmin(true);
      }
    } catch {}
  }, []);

  const login = (username: string, password: string) => {
    if (username.trim() === ADMIN_USERNAME && password === ADMIN_PASSWORD) {
      setIsAdmin(true);
      try { localStorage.setItem(STORAGE_KEY, "1"); } catch {}
      return true;
    }
    return false;
  };

  const logout = () => {
    setIsAdmin(false);
    try { localStorage.removeItem(STORAGE_KEY); } catch {}
  };

  return <Ctx.Provider value={{ isAdmin, login, logout }}>{children}</Ctx.Provider>;
}

export function useAuth() {
  const v = useContext(Ctx);
  if (!v) throw new Error("useAuth must be used within AuthProvider");
  return v;
}

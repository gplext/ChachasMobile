import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";

import { type ApiUser, apiSignIn, apiSignOut, apiSignUp } from "@/lib/api/auth";
import { getStoredUser } from "@/lib/api/client";

// AuthUser is now the API user (id is a UUID string, not an integer)
export type AuthUser = ApiUser;

type AuthContextValue = {
  ready: boolean;
  user: AuthUser | null;
  signIn: (email: string, password: string) => Promise<void>;
  signUp: (name: string, email: string, password: string) => Promise<void>;
  signOut: () => Promise<void>;
};

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [ready, setReady] = useState(false);
  const [user, setUser] = useState<AuthUser | null>(null);

  // On mount: restore session from AsyncStorage if a cached user exists
  useEffect(() => {
    (async () => {
      try {
        const stored = await getStoredUser<AuthUser>();
        if (stored) setUser(stored);
      } catch {
        // Nothing stored — user will see the auth screen
      }
      setReady(true);
    })();
  }, []);

  const signIn = useCallback(async (email: string, password: string) => {
    const u = await apiSignIn(email, password);
    setUser(u);
  }, []);

  const signUp = useCallback(async (name: string, email: string, password: string) => {
    const u = await apiSignUp(name, email, password);
    setUser(u);
  }, []);

  const signOut = useCallback(async () => {
    await apiSignOut();
    setUser(null);
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({ ready, user, signIn, signUp, signOut }),
    [ready, user, signIn, signUp, signOut],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}

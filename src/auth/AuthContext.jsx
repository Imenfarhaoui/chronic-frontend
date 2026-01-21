import React, { createContext, useContext, useEffect, useMemo, useState } from "react";
import { http } from "../api/http";
import { clearToken, decodeJwt, getToken, setToken } from "./token";

const AuthContext = createContext(null);

async function fetchCurrentUserByEmail(email) {
  
  const { data } = await http.get("/api/users");

  const found = data?.find((u) => u.email === email);
  if (!found) throw new Error("Utilisateur introuvable");
  return found;
}

export function AuthProvider({ children }) {
  const [token, setTokenState] = useState(getToken());
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let alive = true;

    async function init() {
      try {
        if (!token) {
          if (alive) {
            setUser(null);
            setLoading(false);
          }
          return;
        }

        const payload = decodeJwt(token);
        const email = payload?.sub; // le "sub" contient l'email dans ton JWT
        if (!email) throw new Error("Token sans email (sub)");

        const me = await fetchCurrentUserByEmail(email);
        if (alive) setUser(me);
      } catch (e) {
        // Token invalide / expiré / user introuvable
        clearToken();
        if (alive) setUser(null);
      } finally {
        if (alive) setLoading(false);
      }
    }

    setLoading(true); // important quand token change
    init();

    return () => {
      alive = false;
    };
  }, [token]);

  const auth = useMemo(
    () => ({
      token,
      user,
      loading,
      isAuthenticated: !!token && !!user,

      async login(email, password) {
        const { data: jwt } = await http.post("/api/auth/login", { email, password });
        setToken(jwt);
        setTokenState(jwt);
        // user sera chargé par useEffect
      },

      async register({ email, password, role, nom, prenom }) {
        const { data: jwt } = await http.post("/api/auth/register", {
          email,
          password,
          role,
          nom,
          prenom,
        });
        setToken(jwt);
        setTokenState(jwt);
      },

      logout() {
        clearToken();
        setTokenState(null);
        setUser(null);
      },
    }),
    [token, user, loading]
  );

  return <AuthContext.Provider value={auth}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth doit être utilisé dans AuthProvider");
  return ctx;
}

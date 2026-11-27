import { createContext, useCallback, useContext, useEffect, useState } from "react";
import * as authApi from "../api/authApi";
import { clearToken, getToken, setToken, setUnauthorizedHandler } from "../api/client";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [checking, setChecking] = useState(true); // validating a saved token

  const logout = useCallback(() => {
    clearToken();
    setUser(null);
  }, []);

  // Restore session on page load
  useEffect(() => {
    let cancelled = false;
    setUnauthorizedHandler(logout);

    if (!getToken()) {
      setChecking(false);
      return;
    }
    authApi
      .fetchMe()
      .then((data) => { if (!cancelled) setUser(data.user); })
      .catch(() => {
        // A 401 already triggers logout via the unauthorized handler.
        // On network errors the token is kept so the session survives a server restart.
      })
      .finally(() => { if (!cancelled) setChecking(false); });
    return () => { cancelled = true; };
  }, [logout]);

  const handleAuth = (data) => {
    setToken(data.token);
    setUser(data.user);
  };

  const login = async (email, password) =>
    handleAuth(await authApi.loginUser(email, password));

  const register = async (name, email, password) =>
    handleAuth(await authApi.registerUser(name, email, password));

  return (
    <AuthContext.Provider value={{ user, checking, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);

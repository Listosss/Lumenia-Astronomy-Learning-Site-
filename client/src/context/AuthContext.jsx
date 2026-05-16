import { createContext, useCallback, useEffect, useMemo, useState } from "react";
import api, { AUTH_TOKEN_KEY, AUTH_USER_KEY } from "../api/axios";

const AuthContext = createContext(null);

function parseStoredUser() {
  try {
    const raw = localStorage.getItem(AUTH_USER_KEY);
    if (!raw) return null;
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem(AUTH_TOKEN_KEY) || null);
  const [user, setUser] = useState(() => parseStoredUser());
  const [loading, setLoading] = useState(true);

  const logout = useCallback(() => {
    localStorage.removeItem(AUTH_TOKEN_KEY);
    localStorage.removeItem(AUTH_USER_KEY);
    setToken(null);
    setUser(null);
  }, []);

  const login = useCallback(async (email, password) => {
    const response = await api.post("/auth/login", { email, password });
    const nextToken = response.data?.token ?? null;
    const nextUser = response.data?.user ?? null;

    if (!nextToken || !nextUser) {
      throw new Error("Сервер вернул неполные данные авторизации");
    }

    localStorage.setItem(AUTH_TOKEN_KEY, nextToken);
    localStorage.setItem(AUTH_USER_KEY, JSON.stringify(nextUser));
    setToken(nextToken);
    setUser(nextUser);
    return nextUser;
  }, []);

  const register = useCallback(
    async ({ name, email, password }) => {
      const username = (name || "").trim() || email.split("@")[0];
      const response = await api.post("/auth/register", { email, username, password });
      const nextToken = response.data?.token ?? null;
      const nextUser = response.data?.user ?? null;
      if (!nextToken || !nextUser) {
        throw new Error("Сервер вернул неполные данные регистрации");
      }
      localStorage.setItem(AUTH_TOKEN_KEY, nextToken);
      localStorage.setItem(AUTH_USER_KEY, JSON.stringify(nextUser));
      setToken(nextToken);
      setUser(nextUser);
      return nextUser;
    },
    []
  );

  const refreshUser = useCallback(async () => {
    const response = await api.get("/auth/me");
    const me = response.data?.user ?? null;
    if (!me) throw new Error("Пустой профиль");
    localStorage.setItem(AUTH_USER_KEY, JSON.stringify(me));
    setUser(me);
    return me;
  }, []);

  const updateProfile = useCallback(async (payload) => {
    const response = await api.put("/auth/me", payload);
    const nextUser = response.data?.user ?? null;
    if (!nextUser) throw new Error("Ошибка обновления профиля");
    localStorage.setItem(AUTH_USER_KEY, JSON.stringify(nextUser));
    setUser(nextUser);
    return nextUser;
  }, []);

  const deleteAccount = useCallback(async () => {
    await api.delete("/auth/me");
    logout();
  }, [logout]);

  useEffect(() => {
    let isMounted = true;
    const restoreSession = async () => {
      const storedToken = localStorage.getItem(AUTH_TOKEN_KEY);
      if (!storedToken) {
        if (isMounted) setLoading(false);
        return;
      }

      try {
        await refreshUser();
        if (isMounted) {
          setToken(storedToken);
        }
      } catch {
        if (isMounted) logout();
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    restoreSession();
    return () => {
      isMounted = false;
    };
  }, [logout, refreshUser]);

  const value = useMemo(
    () => ({
      user,
      token,
      loading,
      isAuthenticated: Boolean(token && user),
      login,
      register,
      refreshUser,
      updateProfile,
      deleteAccount,
      logout,
    }),
    [user, token, loading, login, register, refreshUser, updateProfile, deleteAccount, logout]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export default AuthContext;

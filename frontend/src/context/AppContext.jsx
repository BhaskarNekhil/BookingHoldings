import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { api } from "../services/api.js";

const AppContext = createContext(null);

export function AppProvider({ children }) {
  const [session, setSession] = useState(() => {
    try {
      return JSON.parse(sessionStorage.getItem("travelmate-session") || sessionStorage.getItem("roam-session")) || null;
    } catch {
      return null;
    }
  });
  const [interests, setInterests] = useState([]);
  const [dashboard, setDashboard] = useState({
    groups: [], trips: [], requests: [], incoming: [], interests: [],
  });
  const [view, setView] = useState("plan");
  const [notice, setNotice] = useState("");
  const [loading, setLoading] = useState(true);

  const request = (path, options = {}) => api(path, { ...options, token: session?.token });

  async function refreshDashboard() {
    if (!session) return;
    const data = await request("/dashboard");
    setDashboard(data);
    return data;
  }

  async function authenticate(credentials, isSignup) {
    const data = await api(`/auth/${isSignup ? "signup" : "login"}`, {
      method: "POST",
      body: credentials,
    });
    setSession(data);
    sessionStorage.setItem("travelmate-session", JSON.stringify(data));
    setView("plan");
    return data;
  }

  function logout() {
    sessionStorage.removeItem("travelmate-session");
    sessionStorage.removeItem("roam-session");
    setSession(null);
    setDashboard({ groups: [], trips: [], requests: [], incoming: [], interests: [] });
    setView("plan");
    setNotice("");
  }

  useEffect(() => {
    let active = true;
    async function initialize() {
      setLoading(true);
      try {
        const list = await api("/interests");
        if (active) setInterests(list);
        if (session) {
          const data = await api("/dashboard", { token: session.token });
          if (active) setDashboard(data);
        }
      } catch (error) {
        if (active) setNotice(error.message);
      } finally {
        if (active) setLoading(false);
      }
    }
    initialize();
    return () => { active = false; };
  }, [session?.token]);

  useEffect(() => {
    if (!session?.token) return undefined;
    const timer = window.setInterval(() => {
      api("/dashboard", { token: session.token })
        .then((data) => setDashboard(data))
        .catch(() => {});
    }, 15000);
    return () => window.clearInterval(timer);
  }, [session?.token]);

  const value = useMemo(() => ({
    session, setSession, interests, dashboard, setDashboard, view, setView,
    notice, setNotice, loading, request, refreshDashboard, authenticate, logout,
  }), [session, interests, dashboard, view, notice, loading]);

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const context = useContext(AppContext);
  if (!context) throw new Error("useApp must be used inside AppProvider");
  return context;
}

import { useState, useEffect } from "react";
import axios from "axios";
import { AdminLogin } from "./AdminLogin";
import { AdminPanel } from "./AdminPanel";

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

export const Admin = () => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    checkAuth();
  }, []);

  const checkAuth = async () => {
    try {
      const { data } = await axios.get(`${API}/auth/me`, { withCredentials: true });
      setUser(data);
    } catch {
      setUser(false);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <div className="min-h-screen bg-[#e9f7ee] flex items-center justify-center">Ładowanie...</div>;

  return user ? <AdminPanel onLogout={() => setUser(false)} /> : <AdminLogin onLogin={checkAuth} />;
};

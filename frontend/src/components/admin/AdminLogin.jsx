import { useState } from "react";
import axios from "axios";
import { LogIn } from "lucide-react";

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

export const AdminLogin = ({ onLogin }) => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const fd = new FormData();
      fd.append("email", email);
      fd.append("password", password);
      await axios.post(`${API}/auth/login`, fd, { withCredentials: true });
      onLogin();
    } catch (err) {
      setError(err.response?.data?.detail || "Błąd logowania");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#e9f7ee] flex items-center justify-center px-6">
      <div className="bg-[#f7fcf9] border border-[#cfe5d6] p-8 w-full max-w-md" data-testid="admin-login-form">
        <h1 className="text-2xl font-display uppercase tracking-tight mb-6">Panel administracyjny</h1>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-[11px] font-mono uppercase tracking-widest text-[#666666] mb-1.5">E-mail</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full bg-[#f7fcf9] border border-[#b3d4bf] text-[#111111] font-mono text-sm px-4 py-3.5 focus:outline-none focus:border-[#f97316] rounded-none"
              data-testid="admin-email"
            />
          </div>
          <div>
            <label className="block text-[11px] font-mono uppercase tracking-widest text-[#666666] mb-1.5">Hasło</label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full bg-[#f7fcf9] border border-[#b3d4bf] text-[#111111] font-mono text-sm px-4 py-3.5 focus:outline-none focus:border-[#f97316] rounded-none"
              data-testid="admin-password"
            />
          </div>
          {error && <p className="text-xs font-mono text-[#dc2626]" data-testid="admin-login-error">{error}</p>}
          <button
            type="submit"
            disabled={loading}
            className="w-full inline-flex items-center justify-center gap-2 bg-[#f97316] text-[#ffffff] px-6 py-3.5 font-mono font-bold text-sm uppercase tracking-wider hover:bg-[#fb923c] transition-colors disabled:opacity-60"
            data-testid="admin-login-submit"
          >
            <LogIn className="w-4 h-4" />
            {loading ? "Logowanie..." : "Zaloguj"}
          </button>
        </form>
      </div>
    </div>
  );
};

import { useState, useEffect } from "react";
import axios from "axios";
import { LogOut, Save, Users, DollarSign, AlertTriangle, Plus } from "lucide-react";

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

export const AdminPanel = ({ onLogout }) => {
  const [activeTab, setActiveTab] = useState("team");
  const [team, setTeam] = useState([]);
  const [pricing, setPricing] = useState([]);
  const [poisons, setPoisons] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [teamRes, pricingRes, poisonsRes] = await Promise.all([
        axios.get(`${API}/admin/team`, { withCredentials: true }),
        axios.get(`${API}/admin/pricing`, { withCredentials: true }),
        axios.get(`${API}/admin/poisons`, { withCredentials: true }),
      ]);
      setTeam(teamRes.data.members);
      setPricing(pricingRes.data.items);
      setPoisons(poisonsRes.data.items);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = async () => {
    await axios.post(`${API}/auth/logout`, {}, { withCredentials: true });
    onLogout();
  };

  const saveTeam = async (member) => {
    await axios.put(`${API}/admin/team`, member, { withCredentials: true });
    alert("Zapisano");
  };

  const savePricing = async (item) => {
    await axios.put(`${API}/admin/pricing`, item, { withCredentials: true });
    alert("Zapisano");
  };

  const savePoison = async (item) => {
    await axios.put(`${API}/admin/poisons`, item, { withCredentials: true });
    alert("Zapisano");
  };

  const deletePoison = async (id) => {
    if (!confirm("Usunąć?")) return;
    await axios.delete(`${API}/admin/poisons/${id}`, { withCredentials: true });
    loadData();
  };

  const addTeamMember = () => {
    const newId = `team-${Date.now()}`;
    setTeam([...team, { id: newId, name: "", spec: "", desc: "", image: "female" }]);
  };

  const addPricingItem = () => {
    const newId = `p-${Date.now()}`;
    setPricing([...pricing, { id: newId, name: "", price: "", category: "primary" }]);
  };

  const addPoison = () => {
    const newId = `poison-${Date.now()}`;
    setPoisons([...poisons, { id: newId, name: "", nameEn: "", note: "", noteEn: "", pets: "oba", severity: "uwaga" }]);
  };

  if (loading) return <div className="min-h-screen bg-[#e9f7ee] flex items-center justify-center">Ładowanie...</div>;

  const tabBtn = (key, label, Icon) => (
    <button
      onClick={() => setActiveTab(key)}
      className={`inline-flex items-center gap-2 px-4 py-2.5 font-mono text-xs uppercase tracking-wider border transition-colors ${
        activeTab === key ? "bg-[#f97316] text-[#ffffff] border-[#f97316] font-bold" : "border-[#b3d4bf] text-[#444444] hover:border-[#f97316]"
      }`}
      data-testid={`admin-tab-${key}`}
    >
      <Icon className="w-4 h-4" />
      {label}
    </button>
  );

  return (
    <div className="min-h-screen bg-[#e9f7ee] p-6">
      <div className="max-w-6xl mx-auto">
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-3xl font-display uppercase tracking-tight">Panel administracyjny</h1>
          <button
            onClick={handleLogout}
            className="inline-flex items-center gap-2 border border-[#b3d4bf] px-4 py-2 font-mono text-xs uppercase tracking-wider hover:border-[#f97316] hover:text-[#f97316] transition-colors"
            data-testid="admin-logout"
          >
            <LogOut className="w-4 h-4" />
            Wyloguj
          </button>
        </div>

        <div className="flex gap-2 mb-8">
          {tabBtn("team", "Zespół", Users)}
          {tabBtn("pricing", "Cennik", DollarSign)}
          {tabBtn("poisons", "Baza zatruć", AlertTriangle)}
        </div>

        {activeTab === "team" && (
          <div className="space-y-4">
            <button
              onClick={addTeamMember}
              className="inline-flex items-center gap-2 border-2 border-dashed border-[#b3d4bf] px-6 py-3 font-mono text-xs uppercase tracking-wider hover:border-[#f97316] hover:text-[#f97316] transition-colors"
              data-testid="admin-team-add"
            >
              <Plus className="w-4 h-4" />
              Dodaj nowego lekarza
            </button>
            {team.map((m, i) => (
              <div key={m.id} className="bg-[#f7fcf9] border border-[#cfe5d6] p-6" data-testid={`admin-team-${m.id}`}>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                  <input
                    type="text"
                    value={m.name}
                    onChange={(e) => {
                      const updated = [...team];
                      updated[i].name = e.target.value;
                      setTeam(updated);
                    }}
                    className="bg-[#f7fcf9] border border-[#b3d4bf] px-4 py-2.5 font-mono text-sm rounded-none"
                    placeholder="Imię i nazwisko"
                  />
                  <input
                    type="text"
                    value={m.spec}
                    onChange={(e) => {
                      const updated = [...team];
                      updated[i].spec = e.target.value;
                      setTeam(updated);
                    }}
                    className="bg-[#f7fcf9] border border-[#b3d4bf] px-4 py-2.5 font-mono text-sm rounded-none"
                    placeholder="Specjalizacja"
                  />
                </div>
                <textarea
                  value={m.desc}
                  onChange={(e) => {
                    const updated = [...team];
                    updated[i].desc = e.target.value;
                    setTeam(updated);
                  }}
                  rows={3}
                  className="w-full bg-[#f7fcf9] border border-[#b3d4bf] px-4 py-2.5 font-mono text-sm rounded-none mb-4"
                  placeholder="Opis"
                />
                <button
                  onClick={() => saveTeam(m)}
                  className="inline-flex items-center gap-2 bg-[#f97316] text-[#ffffff] px-5 py-2.5 font-mono text-xs uppercase tracking-wider hover:bg-[#fb923c] transition-colors"
                  data-testid={`admin-team-save-${m.id}`}
                >
                  <Save className="w-4 h-4" />
                  Zapisz
                </button>
              </div>
            ))}
          </div>
        )}

        {activeTab === "pricing" && (
          <div className="space-y-4">
            <button
              onClick={addPricingItem}
              className="inline-flex items-center gap-2 border-2 border-dashed border-[#b3d4bf] px-6 py-3 font-mono text-xs uppercase tracking-wider hover:border-[#f97316] hover:text-[#f97316] transition-colors"
              data-testid="admin-pricing-add"
            >
              <Plus className="w-4 h-4" />
              Dodaj nową pozycję
            </button>
            {pricing.map((item, i) => (
              <div key={item.id} className="bg-[#f7fcf9] border border-[#cfe5d6] p-6 flex gap-4" data-testid={`admin-pricing-${item.id}`}>
                <input
                  type="text"
                  value={item.name}
                  onChange={(e) => {
                    const updated = [...pricing];
                    updated[i].name = e.target.value;
                    setPricing(updated);
                  }}
                  className="flex-1 bg-[#f7fcf9] border border-[#b3d4bf] px-4 py-2.5 font-mono text-sm rounded-none"
                  placeholder="Nazwa usługi"
                />
                <input
                  type="text"
                  value={item.price}
                  onChange={(e) => {
                    const updated = [...pricing];
                    updated[i].price = e.target.value;
                    setPricing(updated);
                  }}
                  className="w-40 bg-[#f7fcf9] border border-[#b3d4bf] px-4 py-2.5 font-mono text-sm rounded-none"
                  placeholder="Cena"
                />
                <button
                  onClick={() => savePricing(item)}
                  className="inline-flex items-center gap-2 bg-[#f97316] text-[#ffffff] px-5 py-2.5 font-mono text-xs uppercase tracking-wider hover:bg-[#fb923c] transition-colors"
                  data-testid={`admin-pricing-save-${item.id}`}
                >
                  <Save className="w-4 h-4" />
                  Zapisz
                </button>
              </div>
            ))}
          </div>
        )}

        {activeTab === "poisons" && (
          <div className="space-y-4">
            <button
              onClick={addPoison}
              className="inline-flex items-center gap-2 border-2 border-dashed border-[#b3d4bf] px-6 py-3 font-mono text-xs uppercase tracking-wider hover:border-[#f97316] hover:text-[#f97316] transition-colors"
              data-testid="admin-poisons-add"
            >
              <Plus className="w-4 h-4" />
              Dodaj nową substancję
            </button>
            {poisons.map((item, i) => (
              <div key={item.id} className="bg-[#f7fcf9] border border-[#cfe5d6] p-6" data-testid={`admin-poison-${item.id}`}>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                  <input
                    type="text"
                    value={item.name}
                    onChange={(e) => {
                      const updated = [...poisons];
                      updated[i].name = e.target.value;
                      setPoisons(updated);
                    }}
                    className="bg-[#f7fcf9] border border-[#b3d4bf] px-4 py-2.5 font-mono text-sm rounded-none"
                    placeholder="Nazwa (PL)"
                  />
                  <input
                    type="text"
                    value={item.nameEn}
                    onChange={(e) => {
                      const updated = [...poisons];
                      updated[i].nameEn = e.target.value;
                      setPoisons(updated);
                    }}
                    className="bg-[#f7fcf9] border border-[#b3d4bf] px-4 py-2.5 font-mono text-sm rounded-none"
                    placeholder="Name (EN)"
                  />
                  <input
                    type="text"
                    value={item.note}
                    onChange={(e) => {
                      const updated = [...poisons];
                      updated[i].note = e.target.value;
                      setPoisons(updated);
                    }}
                    className="bg-[#f7fcf9] border border-[#b3d4bf] px-4 py-2.5 font-mono text-sm rounded-none"
                    placeholder="Uwagi (PL)"
                  />
                  <input
                    type="text"
                    value={item.noteEn}
                    onChange={(e) => {
                      const updated = [...poisons];
                      updated[i].noteEn = e.target.value;
                      setPoisons(updated);
                    }}
                    className="bg-[#f7fcf9] border border-[#b3d4bf] px-4 py-2.5 font-mono text-sm rounded-none"
                    placeholder="Notes (EN)"
                  />
                </div>
                <div className="flex gap-4">
                  <button
                    onClick={() => savePoison(item)}
                    className="inline-flex items-center gap-2 bg-[#f97316] text-[#ffffff] px-5 py-2.5 font-mono text-xs uppercase tracking-wider hover:bg-[#fb923c] transition-colors"
                    data-testid={`admin-poison-save-${item.id}`}
                  >
                    <Save className="w-4 h-4" />
                    Zapisz
                  </button>
                  <button
                    onClick={() => deletePoison(item.id)}
                    className="inline-flex items-center gap-2 border border-[#dc2626] text-[#dc2626] px-5 py-2.5 font-mono text-xs uppercase tracking-wider hover:bg-[#dc2626] hover:text-[#ffffff] transition-colors"
                    data-testid={`admin-poison-delete-${item.id}`}
                  >
                    Usuń
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

import { useState, useEffect } from "react";
const PIE_COLORS = ["#f97316", "#0ea5e9", "#16a34a", "#d97706", "#dc2626", "#8b5cf6", "#0891b2", "#be185d", "#65a30d", "#0d9488"];

const CityPieChart = ({ cities }) => {
  if (!cities || cities.length === 0) {
    return <div className="text-xs font-mono text-[#666666] py-8">Brak danych do wykresu</div>;
  }
  const total = cities.reduce((s, c) => s + c.count, 0);
  let cumulative = 0;
  const slices = cities.slice(0, 10).map((c, i) => {
    const start = (cumulative / total) * 360;
    cumulative += c.count;
    const end = (cumulative / total) * 360;
    const largeArc = end - start > 180 ? 1 : 0;
    const x1 = 60 + 55 * Math.cos((Math.PI * (start - 90)) / 180);
    const y1 = 60 + 55 * Math.sin((Math.PI * (start - 90)) / 180);
    const x2 = 60 + 55 * Math.cos((Math.PI * (end - 90)) / 180);
    const y2 = 60 + 55 * Math.sin((Math.PI * (end - 90)) / 180);
    const d =
      c.count === total
        ? `M 60 5 A 55 55 0 1 1 59.99 5 Z`
        : `M 60 60 L ${x1} ${y1} A 55 55 0 ${largeArc} 1 ${x2} ${y2} Z`;
    return { ...c, d, color: PIE_COLORS[i % PIE_COLORS.length] };
  });
  return (
    <>
      <svg viewBox="0 0 120 120" className="w-48 h-48 flex-shrink-0" data-testid="stats-cities-pie">
        {slices.map((s, i) => (
          <path key={i} d={s.d} fill={s.color}>
            <title>{`${s.city}: ${s.count}`}</title>
          </path>
        ))}
      </svg>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs font-mono">
        {slices.map((s, i) => (
          <div key={i} className="flex items-center gap-2">
            <span className="w-3 h-3 flex-shrink-0" style={{ backgroundColor: s.color }}></span>
            <span className="text-[#444444]">{s.city}</span>
            <span className="font-bold text-[#111111] ml-auto pl-2">
              {s.count} ({Math.round((s.count / total) * 100)}%)
            </span>
          </div>
        ))}
      </div>
    </>
  );
};


import axios from "axios";
import { LogOut, Save, Users, DollarSign, AlertTriangle, Plus, ArrowUp, ArrowDown, Package, Check, Camera, ZoomIn, Download, X, Trash2, BarChart3 } from "lucide-react";

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

export const AdminPanel = ({ onLogout }) => {
  const [activeTab, setActiveTab] = useState("team");
  const [team, setTeam] = useState([]);
  const [pricing, setPricing] = useState([]);
  const [pricingCategories, setPricingCategories] = useState([]);
  const [newCategoryName, setNewCategoryName] = useState("");
  const [poisons, setPoisons] = useState([]);
  const [orders, setOrders] = useState([]);
  const [consultations, setConsultations] = useState([]);
  const [stats, setStats] = useState({ visits: [], days: [], cities: [], systems: [] });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [teamRes, pricingRes, poisonsRes, ordersRes, consultationsRes, visitsRes, dailyRes, citiesRes, osRes, catsRes] = await Promise.all([
        axios.get(`${API}/admin/team`, { withCredentials: true }),
        axios.get(`${API}/admin/pricing`, { withCredentials: true }),
        axios.get(`${API}/admin/poisons`, { withCredentials: true }),
        axios.get(`${API}/admin/medication-orders`, { withCredentials: true }),
        axios.get(`${API}/admin/consultations`, { withCredentials: true }),
        axios.get(`${API}/admin/stats/visits`, { withCredentials: true }),
        axios.get(`${API}/admin/stats/daily`, { withCredentials: true }),
        axios.get(`${API}/admin/stats/cities`, { withCredentials: true }),
        axios.get(`${API}/admin/stats/os`, { withCredentials: true }),
        axios.get(`${API}/admin/pricing-categories`, { withCredentials: true }),
      ]);
      setTeam(teamRes.data.members);
      setPricing(pricingRes.data.items);
      setPricingCategories(catsRes.data.categories);
      setPoisons(poisonsRes.data.items);
      setOrders(ordersRes.data.orders);
      setConsultations(consultationsRes.data.consultations);
      setStats({ visits: visitsRes.data.visits, days: dailyRes.data.days, cities: citiesRes.data.cities, systems: osRes.data.systems });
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

  const savePricingOrder = async (items) => {
    try {
      await Promise.all(items.map((item) => axios.put(`${API}/admin/pricing`, item, { withCredentials: true })));
    } catch (err) {
      console.error(err);
      alert("Błąd zapisu kolejności");
    }
  };

  const movePricing = (index, direction, list) => {
    const arr = list || pricing;
    const updated = [...arr];
    const target = index + direction;
    if (target < 0 || target >= updated.length) return;
    if (updated[index].category !== updated[target].category) return;
    [updated[index], updated[target]] = [updated[target], updated[index]];
    updated.forEach((item, idx) => { item.order = idx; });
    setPricing(updated);
    savePricingOrder(updated);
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

  const toggleOrderStatus = async (order) => {
    const newStatus = order.status === "done" ? "new" : "done";
    const completedAt = newStatus === "done" ? new Date().toISOString() : null;
    try {
      const { data } = await axios.put(`${API}/admin/medication-orders/${order.id}/status`, { status: newStatus, completed_at: completedAt }, { withCredentials: true });
      const updated = orders.map((o) =>
        o.id === order.id ? { ...o, status: newStatus, completed_at: completedAt, sms_sent: data.sms_sent ?? o.sms_sent, sms_delivery: data.sms_sent ? "pending" : o.sms_delivery } : o
      );
      setOrders(updated);
      if (newStatus === "done" && data.sms_sent) {
        // Pobierz raport doręczenia z SMSPlanet (zapisuje się w zamówieniu)
        axios.get(`${API}/admin/medication-orders/${order.id}/sms-status`, { withCredentials: true })
          .then(({ data: s }) => {
            setOrders((prev) => prev.map((o) => (o.id === order.id ? { ...o, sms_delivery: s.sms_delivery } : o)));
          })
          .catch(() => {});
      }
      if (newStatus === "done" && data.sms_sent) {
        alert(`SMS wysłany do klienta (${order.phone}):\n„${"Zamówienie czeka na odbiór. Pozdrawiamy, CZTERY ŁAPY"}”`);
      } else if (newStatus === "done" && !data.sms_sent) {
        alert("Zamówienie odhaczone, ale SMS NIE został wysłany (brak konfiguracji SMS w .env albo błąd API).");
      }
    } catch (err) {
      alert("Błąd zapisu statusu");
    }
  };

  const toggleConsultationStatus = async (consultation) => {
    const newStatus = consultation.status === "done" ? "new" : "done";
    const completedAt = newStatus === "done" ? new Date().toISOString() : null;
    try {
      await axios.put(`${API}/admin/consultations/${consultation.id}/status`, { status: newStatus, completed_at: completedAt }, { withCredentials: true });
      const updated = consultations.map((c) => (c.id === consultation.id ? { ...c, status: newStatus, completed_at: completedAt } : c));
      setConsultations(updated);
    } catch (err) {
      alert("Błąd zapisu statusu");
    }
  };

  const deleteOrder = async (id) => {
    if (!confirm("Usunąć to zamówienie?")) return;
    try {
      await axios.delete(`${API}/admin/medication-orders/${id}`, { withCredentials: true });
      setOrders(orders.filter((o) => o.id !== id));
    } catch {
      alert("Błąd usuwania");
    }
  };

  const deleteConsultation = async (id) => {
    if (!confirm("Usunąć to zgłoszenie wraz ze zdjęciem?")) return;
    try {
      await axios.delete(`${API}/admin/consultations/${id}`, { withCredentials: true });
      setConsultations(consultations.filter((c) => c.id !== id));
    } catch {
      alert("Błąd usuwania");
    }
  };

  const purgeOrders = async () => {
    if (!confirm("Usunąć WSZYSTKIE skompletowane zamówienia?")) return;
    try {
      const { data } = await axios.post(`${API}/admin/medication-orders/purge`, {}, { withCredentials: true });
      setOrders(orders.filter((o) => o.status !== "done"));
      alert(`Usunięto: ${data.deleted}`);
    } catch {
      alert("Błąd usuwania");
    }
  };

  const purgeConsultations = async () => {
    if (!confirm("Usunąć WSZYSTKIE sprawdzone zgłoszenia wraz ze zdjęciami?")) return;
    try {
      const { data } = await axios.post(`${API}/admin/consultations/purge`, {}, { withCredentials: true });
      setConsultations(consultations.filter((c) => c.status !== "done"));
      alert(`Usunięto: ${data.deleted}`);
    } catch {
      alert("Błąd usuwania");
    }
  };

  const addTeamMember = () => {
    const newId = `team-${Date.now()}`;
    setTeam([...team, { id: newId, name: "", spec: "", desc: "", image: "female" }]);
  };

  const addPricingItem = () => {
    const newId = `p-${Date.now()}`;
    setPricing([...pricing, { id: newId, name: "", price: "", category: pricingCategories[0]?.id || "primary" }]);
  };

  const deletePricingItem = async (id) => {
    if (!confirm("Usunąć tę pozycję z cennika?")) return;
    try {
      await axios.delete(`${API}/admin/pricing/${id}`, { withCredentials: true });
      setPricing(pricing.filter((p) => p.id !== id));
    } catch {
      alert("Błąd usuwania");
    }
  };

  const addPricingCategory = async () => {
    const name = newCategoryName.trim();
    if (!name) return;
    try {
      const { data } = await axios.post(`${API}/admin/pricing-categories`, { name }, { withCredentials: true });
      setPricingCategories([...pricingCategories, data.category]);
      setNewCategoryName("");
    } catch (err) {
      alert(err.response?.data?.detail || "Błąd dodawania kategorii");
    }
  };

  const savePricingCategory = async (cat) => {
    try {
      await axios.put(`${API}/admin/pricing-categories/${cat.id}`, { name: cat.name, nameEn: cat.nameEn }, { withCredentials: true });
      alert("Zapisano kategorię");
    } catch {
      alert("Błąd zapisu kategorii");
    }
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

        <div className="flex gap-2 mb-8 flex-wrap">
          {tabBtn("team", "Zespół", Users)}
          {tabBtn("pricing", "Cennik", DollarSign)}
          {tabBtn("poisons", "Baza zatruć", AlertTriangle)}
          {tabBtn("orders", "Zamówienia leków", Package)}
          {tabBtn("consultations", "Zgłoszenia", Camera)}
          {tabBtn("stats", "Statystyki", BarChart3)}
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
          <div className="space-y-8">
            {/* Kategorie cennika — odpowiadają kolumnom na stronie */}
            <div className="bg-[#f7fcf9] border border-[#cfe5d6] p-6 space-y-4" data-testid="admin-pricing-categories">
              <h3 className="text-sm font-mono uppercase tracking-widest text-[#666666]">Kategorie cennika (kolumny na stronie)</h3>
              {pricingCategories.map((cat) => (
                <div key={cat.id} className="flex gap-3 items-center">
                  <input
                    type="text"
                    value={cat.name}
                    onChange={(e) => {
                      const updated = pricingCategories.map((c) => (c.id === cat.id ? { ...c, name: e.target.value } : c));
                      setPricingCategories(updated);
                    }}
                    className="flex-1 bg-[#f7fcf9] border border-[#b3d4bf] px-4 py-2.5 font-mono text-sm rounded-none"
                    placeholder="Nazwa kategorii (PL)"
                    data-testid={`admin-cat-name-${cat.id}`}
                  />
                  <button
                    onClick={() => savePricingCategory(cat)}
                    className="inline-flex items-center gap-2 bg-[#f97316] text-[#ffffff] px-4 py-2.5 font-mono text-xs uppercase tracking-wider hover:bg-[#fb923c] transition-colors"
                    data-testid={`admin-cat-save-${cat.id}`}
                  >
                    <Save className="w-4 h-4" />
                    Zapisz
                  </button>
                </div>
              ))}
              <div className="flex gap-3 items-center border-t border-[#ddf0e4] pt-4">
                <input
                  type="text"
                  value={newCategoryName}
                  onChange={(e) => setNewCategoryName(e.target.value)}
                  className="flex-1 bg-[#f7fcf9] border-2 border-dashed border-[#b3d4bf] px-4 py-2.5 font-mono text-sm rounded-none focus:border-[#f97316] focus:outline-none"
                  placeholder="Nowa kategoria, np. Groomer"
                  data-testid="admin-pricing-new-category"
                />
                <button
                  onClick={addPricingCategory}
                  className="inline-flex items-center gap-2 border-2 border-dashed border-[#b3d4bf] px-5 py-2.5 font-mono text-xs uppercase tracking-wider hover:border-[#f97316] hover:text-[#f97316] transition-colors"
                  data-testid="admin-pricing-category-add"
                >
                  <Plus className="w-4 h-4" />
                  Dodaj kategorię
                </button>
              </div>
            </div>

            {/* Pozycje pogrupowane wg kategorii */}
            {pricingCategories.map((cat) => {
              const items = pricing.filter((p) => p.category === cat.id);
              return (
                <div key={cat.id} className="space-y-4">
                  <h3 className="text-lg font-bold font-mono uppercase tracking-wider text-[#f97316] border-b border-[#cfe5d6] pb-3">
                    {cat.name}
                  </h3>
                  <button
                    onClick={() => {
                      const newId = `p-${Date.now()}`;
                      setPricing([...pricing, { id: newId, name: "", price: "", category: cat.id }]);
                    }}
                    className="inline-flex items-center gap-2 border-2 border-dashed border-[#b3d4bf] px-6 py-3 font-mono text-xs uppercase tracking-wider hover:border-[#f97316] hover:text-[#f97316] transition-colors"
                    data-testid={`admin-pricing-add-${cat.id}`}
                  >
                    <Plus className="w-4 h-4" />
                    Dodaj pozycję
                  </button>
                  {items.map((item, i) => (
                    <div key={item.id} className="bg-[#f7fcf9] border border-[#cfe5d6] p-6 flex flex-wrap gap-4 items-center" data-testid={`admin-pricing-${item.id}`}>
                      <div className="flex flex-col gap-1">
                        <button
                          onClick={() => movePricing(pricing.indexOf(item), -1)}
                          className="border border-[#b3d4bf] p-1.5 hover:border-[#f97316] hover:text-[#f97316] transition-colors"
                          data-testid={`admin-pricing-up-${item.id}`}
                          aria-label="Przesuń w górę"
                        >
                          <ArrowUp className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => movePricing(pricing.indexOf(item), 1)}
                          className="border border-[#b3d4bf] p-1.5 hover:border-[#f97316] hover:text-[#f97316] transition-colors"
                          data-testid={`admin-pricing-down-${item.id}`}
                          aria-label="Przesuń w dół"
                        >
                          <ArrowDown className="w-4 h-4" />
                        </button>
                      </div>
                      <input
                        type="text"
                        value={item.name}
                        onChange={(e) => {
                          const updated = [...pricing];
                          updated[pricing.indexOf(item)].name = e.target.value;
                          setPricing(updated);
                        }}
                        className="flex-1 min-w-[180px] bg-[#f7fcf9] border border-[#b3d4bf] px-4 py-2.5 font-mono text-sm rounded-none"
                        placeholder="Nazwa usługi"
                        data-testid={`admin-pricing-name-${item.id}`}
                      />
                      <input
                        type="text"
                        value={item.price}
                        onChange={(e) => {
                          const updated = [...pricing];
                          updated[pricing.indexOf(item)].price = e.target.value;
                          setPricing(updated);
                        }}
                        className="w-36 bg-[#f7fcf9] border border-[#b3d4bf] px-4 py-2.5 font-mono text-sm rounded-none"
                        placeholder="Cena"
                        data-testid={`admin-pricing-price-${item.id}`}
                      />
                      <select
                        value={item.category}
                        onChange={(e) => {
                          const updated = [...pricing];
                          updated[pricing.indexOf(item)].category = e.target.value;
                          setPricing(updated);
                        }}
                        className="bg-[#f7fcf9] border border-[#b3d4bf] px-3 py-2.5 font-mono text-xs rounded-none"
                        data-testid={`admin-pricing-cat-${item.id}`}
                      >
                        {pricingCategories.map((c) => (
                          <option key={c.id} value={c.id}>{c.name}</option>
                        ))}
                      </select>
                      <button
                        onClick={() => savePricing(item)}
                        className="inline-flex items-center gap-2 bg-[#f97316] text-[#ffffff] px-5 py-2.5 font-mono text-xs uppercase tracking-wider hover:bg-[#fb923c] transition-colors"
                        data-testid={`admin-pricing-save-${item.id}`}
                      >
                        <Save className="w-4 h-4" />
                        Zapisz
                      </button>
                      <button
                        onClick={() => deletePricingItem(item.id)}
                        className="text-[#666666] hover:text-[#dc2626] transition-colors"
                        data-testid={`admin-pricing-delete-${item.id}`}
                        aria-label="Usuń pozycję"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              );
            })}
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
                <div className="flex items-center gap-3 mb-4" data-testid={`admin-poison-severity-${item.id}`}>
                  <span className="text-[10px] font-mono uppercase tracking-widest text-[#666666]">Poziom niebezpieczeństwa:</span>
                  {[
                    { key: "pilne", color: "#dc2626", label: "Czerwony — pilne" },
                    { key: "uwaga", color: "#d97706", label: "Żółty — uwaga" },
                    { key: "niskie", color: "#16a34a", label: "Zielony — niskie" },
                  ].map((s) => (
                    <button
                      key={s.key}
                      type="button"
                      title={s.label}
                      aria-label={s.label}
                      onClick={() => {
                        const updated = [...poisons];
                        updated[i] = { ...updated[i], severity: s.key };
                        setPoisons(updated);
                        savePoison(updated[i]);
                      }}
                      className={`w-7 h-7 rounded-full border-2 transition-all ${
                        item.severity === s.key ? "scale-110 border-[#111111]" : "border-transparent opacity-40 hover:opacity-100"
                      }`}
                      style={{ backgroundColor: s.color }}
                      data-testid={`admin-poison-severity-${s.key}-${item.id}`}
                    />
                  ))}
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

        {activeTab === "orders" && (
          <div>
            {orders.length === 0 ? (
              <div className="bg-[#f7fcf9] border border-dashed border-[#b3d4bf] p-10 text-center text-sm font-mono text-[#666666]" data-testid="admin-orders-empty">
                Brak zamówień
              </div>
            ) : (
              <div className="bg-[#f7fcf9] border border-[#cfe5d6] overflow-x-auto" data-testid="admin-orders-table">
                <div className="flex justify-end p-3 border-b border-[#cfe5d6]">
                  <button
                    onClick={purgeOrders}
                    className="inline-flex items-center gap-2 border border-[#dc2626] text-[#dc2626] px-4 py-2 font-mono text-xs uppercase tracking-wider hover:bg-[#dc2626] hover:text-[#ffffff] transition-colors"
                    data-testid="admin-orders-purge"
                  >
                    <Trash2 className="w-4 h-4" />
                    Usuń skompletowane
                  </button>
                </div>
                <table className="w-full text-xs font-mono">
                  <thead>
                    <tr className="border-b border-[#cfe5d6] text-[10px] uppercase tracking-widest text-[#666666] text-left">
                      <th className="p-4 w-10"></th>
                      <th className="p-4">Data</th>
                      <th className="p-4">Zwierzak</th>
                      <th className="p-4">Opiekun</th>
                      <th className="p-4">Telefon</th>
                      <th className="p-4">Nazwa leku</th>
                      <th className="p-4">Dawka</th>
                      <th className="p-4">Ilość</th>
                      <th className="p-4 text-right">Status</th>
                      <th className="p-4 w-10"></th>
                    </tr>
                  </thead>
                  <tbody>
                    {orders.map((order) => {
                      const meds = order.needs
                        .split("\n")
                        .filter((line) => line.trim())
                        .map((line) => {
                          const match = line.match(/^(.+?)\s*(?:(\d+(?:,\d+)?)\s*mg)?\s*—\s*(\d+)\s+blistr/);
                          if (match) {
                            const [, name, dose, qty] = match;
                            return { name: name.trim(), dose: dose ? `${dose.trim()} mg` : "—", qty: `${qty} bl.` };
                          }
                          return { name: line.trim(), dose: "—", qty: "—" };
                        });
                      return (
                        <tr
                          key={order.id}
                          className={`border-b border-[#ddf0e4] last:border-0 align-top ${
                            order.status === "done" ? "opacity-60" : ""
                          }`}
                          data-testid={`admin-order-${order.id}`}
                        >
                          <td className="p-4">
                            <button
                              onClick={() => toggleOrderStatus(order)}
                              className={`w-6 h-6 border-2 flex items-center justify-center transition-colors ${
                                order.status === "done"
                                  ? "bg-[#f97316] border-[#f97316]"
                                  : "border-[#b3d4bf] hover:border-[#f97316]"
                              }`}
                              data-testid={`admin-order-toggle-${order.id}`}
                              aria-label={order.status === "done" ? "Oznacz jako nowe" : "Oznacz jako skompletowane"}
                            >
                              {order.status === "done" && <Check className="w-4 h-4 text-[#ffffff]" />}
                            </button>
                            {(order.sms_ready_sent || order.sms_delivery) && (
                              <div
                                className="mt-2 flex items-center gap-1 text-[9px] font-mono uppercase tracking-wide whitespace-nowrap"
                                data-testid={`admin-order-sms-${order.id}`}
                              >
                                {order.sms_delivery === "delivered" ? (
                                  <span className="text-[#16a34a]">✓ SMS doręczony</span>
                                ) : order.sms_delivery === "undelivered" ? (
                                  <span className="text-[#dc2626]">✗ SMS niedoręczony</span>
                                ) : order.sms_delivery === "pending" ? (
                                  <span className="text-[#d97706]">… SMS w drodze</span>
                                ) : order.sms_ready_sent ? (
                                  <span className="text-[#0ea5e9]">→ SMS wysłany</span>
                                ) : null}
                              </div>
                            )}
                          </td>
                          <td className="p-4 whitespace-nowrap text-[#666666]">
                            {new Date(order.created_at).toLocaleString("pl-PL")}
                            {order.status === "done" && order.completed_at && (
                              <div className="text-[#f97316] font-bold mt-0.5">
                                Skompl.: {new Date(order.completed_at).toLocaleString("pl-PL")}
                              </div>
                            )}
                          </td>
                          <td className="p-4 font-bold uppercase font-display text-sm">{order.pet_name}</td>
                          <td className="p-4">{order.owner_name}</td>
                          <td className="p-4 whitespace-nowrap">{order.phone || "—"}</td>
                          <td className="p-4 font-bold text-[#111111]" data-testid={`admin-order-meds-${order.id}`}>
                            {meds.map((m, i) => (
                              <div key={i} className="py-0.5">{m.name}</div>
                            ))}
                          </td>
                          <td className="p-4 text-[#666666]">
                            {meds.map((m, i) => (
                              <div key={i} className="py-0.5">{m.dose}</div>
                            ))}
                          </td>
                          <td className="p-4 text-[#f97316] font-bold">
                            {meds.map((m, i) => (
                              <div key={i} className="py-0.5">{m.qty}</div>
                            ))}
                          </td>
                          <td className="p-4 text-right">
                            <span className={`inline-block text-[10px] uppercase tracking-widest px-3 py-1.5 border ${
                              order.status === "done"
                                ? "border-[#b3d4bf] text-[#666666]"
                                : "border-[#f97316] text-[#f97316] font-bold"
                            }`}>
                              {order.status === "done" ? "Skompletowane" : "Nowe"}
                            </span>
                          </td>
                          <td className="p-4">
                            <button
                              onClick={() => deleteOrder(order.id)}
                              className="text-[#666666] hover:text-[#dc2626] transition-colors"
                              data-testid={`admin-order-delete-${order.id}`}
                              aria-label="Usuń zamówienie"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {activeTab === "consultations" && (
          <div className="space-y-4">
            {consultations.length > 0 && (
              <div className="flex justify-end">
                <button
                  onClick={purgeConsultations}
                  className="inline-flex items-center gap-2 border border-[#dc2626] text-[#dc2626] px-4 py-2 font-mono text-xs uppercase tracking-wider hover:bg-[#dc2626] hover:text-[#ffffff] transition-colors"
                  data-testid="admin-consultations-purge"
                >
                  <Trash2 className="w-4 h-4" />
                  Usuń sprawdzone
                </button>
              </div>
            )}
            {consultations.length === 0 ? (
              <div className="bg-[#f7fcf9] border border-dashed border-[#b3d4bf] p-10 text-center text-sm font-mono text-[#666666]" data-testid="admin-consultations-empty">
                Brak zgłoszeń
              </div>
            ) : (
              consultations.map((consultation) => (
                <div
                  key={consultation.id}
                  className={`bg-[#f7fcf9] border p-6 ${
                    consultation.status === "done" ? "border-[#b3d4bf] opacity-60" : "border-[#cfe5d6]"
                  }`}
                  data-testid={`admin-consultation-${consultation.id}`}
                >
                  <div className="flex flex-col md:flex-row gap-6">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <button
                          onClick={() => toggleConsultationStatus(consultation)}
                          className={`w-6 h-6 border-2 flex items-center justify-center transition-colors ${
                            consultation.status === "done"
                              ? "bg-[#f97316] border-[#f97316]"
                              : "border-[#b3d4bf] hover:border-[#f97316]"
                          }`}
                          data-testid={`admin-consultation-toggle-${consultation.id}`}
                          aria-label={consultation.status === "done" ? "Oznacz jako nowe" : "Oznacz jako sprawdzone"}
                        >
                          {consultation.status === "done" && <Check className="w-4 h-4 text-[#ffffff]" />}
                        </button>
                        <div>
                          <div className="text-sm font-bold font-display uppercase">{consultation.pet_name}</div>
                          <div className="text-[10px] font-mono text-[#666666]">
                            {new Date(consultation.created_at).toLocaleString("pl-PL")}
                          </div>
                          {consultation.status === "done" && consultation.completed_at && (
                            <div className="text-[10px] font-mono text-[#f97316] font-bold mt-0.5">
                              Sprawdzone: {new Date(consultation.completed_at).toLocaleString("pl-PL")}
                            </div>
                          )}
                        </div>
                      </div>
                      <div className="text-xs font-mono text-[#444444] space-y-1">
                        <div><strong>Opiekun:</strong> {consultation.owner_name}</div>
                        <div><strong>Uwagi:</strong> {consultation.notes || "(brak)"}</div>
                      </div>
                    </div>
                    {consultation.storage_path && (
                      <div className="flex-shrink-0">
                        <ConsultationPhoto consultationId={consultation.id} />
                      </div>
                    )}
                  </div>
                  <div className="mt-4 flex justify-between items-center">
                    <button
                      onClick={() => deleteConsultation(consultation.id)}
                      className="inline-flex items-center gap-1.5 text-[#666666] hover:text-[#dc2626] transition-colors font-mono text-[10px] uppercase tracking-widest"
                      data-testid={`admin-consultation-delete-${consultation.id}`}
                    >
                      <Trash2 className="w-4 h-4" />
                      Usuń
                    </button>
                    <div className={`text-[10px] font-mono uppercase tracking-widest px-3 py-1.5 border ${
                      consultation.status === "done"
                        ? "border-[#b3d4bf] text-[#666666]"
                        : "border-[#f97316] text-[#f97316] font-bold"
                    }`}>
                      {consultation.status === "done" ? "Sprawdzone" : "Nowe"}
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {activeTab === "stats" && (
          <div className="space-y-6" data-testid="admin-stats">
            <div className="bg-[#f7fcf9] border border-[#cfe5d6] p-6" data-testid="stats-daily-chart">
              <h3 className="text-sm font-mono uppercase tracking-widest text-[#f97316] mb-6">Odwiedziny dzienne — ostatnie 14 dni</h3>
              <div className="flex items-end gap-2 h-40">
                {stats.days.map((d) => {
                  const max = Math.max(...stats.days.map((x) => x.count), 1);
                  const height = d.count === 0 ? 4 : Math.max(8, Math.round((d.count / max) * 100));
                  return (
                    <div key={d.date} className="flex-1 flex flex-col items-center gap-1 min-w-0">
                      <span className="text-[10px] font-mono font-bold text-[#111111]">{d.count || ""}</span>
                      <div
                        className={`w-full ${d.count > 0 ? "bg-[#f97316]" : "bg-[#ddf0e4]"}`}
                        style={{ height: `${height}%` }}
                        title={`${d.date}: ${d.count}`}
                      ></div>
                      <span className="text-[9px] font-mono text-[#666666] truncate w-full text-center">{d.date.slice(5)}</span>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="bg-[#f7fcf9] border border-[#cfe5d6] p-6" data-testid="stats-os-chart">
              <h3 className="text-sm font-mono uppercase tracking-widest text-[#f97316] mb-6">Systemy — liczba połączeń</h3>
              <div className="space-y-3">
                {stats.systems.map((s) => {
                  const max = Math.max(...stats.systems.map((x) => x.count), 1);
                  const width = Math.max(2, Math.round((s.count / max) * 100));
                  return (
                    <div key={s.os} className="flex items-center gap-3">
                      <span className="w-24 text-xs font-mono text-[#444444] text-right">{s.os}</span>
                      <div className="flex-1 bg-[#ddf0e4] h-6 relative">
                        <div className="bg-[#0ea5e9] h-6" style={{ width: `${width}%` }}></div>
                      </div>
                      <span className="w-12 text-xs font-mono font-bold text-[#111111]">{s.count}</span>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="bg-[#f7fcf9] border border-[#cfe5d6] overflow-x-auto" data-testid="stats-visits-table">
              <div className="p-4 border-b border-[#cfe5d6]">
                <h3 className="text-sm font-mono uppercase tracking-widest text-[#f97316]">Lista odwiedzin (ostatnie 100)</h3>
              </div>
              <table className="w-full text-xs font-mono">
                <thead>
                  <tr className="border-b border-[#cfe5d6] text-[10px] uppercase tracking-widest text-[#666666] text-left">
                    <th className="p-3">Czas odwiedzin</th>
                    <th className="p-3">Strona</th>
                    <th className="p-3">Miasto</th>
                    <th className="p-3">Kraj</th>
                    <th className="p-3">Przeglądarka</th>
                    <th className="p-3">System</th>
                  </tr>
                </thead>
                <tbody>
                  {stats.visits.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="p-6 text-center text-[#666666]">Brak odwiedzin — statystyki pojawią się po pierwszych wejściach na stronę</td>
                    </tr>
                  ) : (
                    stats.visits.map((v, i) => (
                      <tr key={v.id || i} className="border-b border-[#ddf0e4] last:border-0">
                        <td className="p-3 whitespace-nowrap text-[#666666]">{new Date(v.created_at).toLocaleString("pl-PL")}</td>
                        <td className="p-3">{v.path}</td>
                        <td className="p-3 font-bold text-[#111111]">{v.city || "Nieznane"}</td>
                        <td className="p-3">{v.country || "—"}</td>
                        <td className="p-3">{v.browser}</td>
                        <td className="p-3">{v.os}</td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>

            <div className="bg-[#f7fcf9] border border-[#cfe5d6] overflow-x-auto" data-testid="stats-cities-table">
              <div className="p-4 border-b border-[#cfe5d6]">
                <h3 className="text-sm font-mono uppercase tracking-widest text-[#f97316]">Odwiedziny wg miast</h3>
              </div>
              <div className="p-6 flex flex-col md:flex-row items-center gap-8">
                <CityPieChart cities={stats.cities} />
              </div>
              <table className="w-full text-xs font-mono">
                <thead>
                  <tr className="border-b border-[#cfe5d6] text-[10px] uppercase tracking-widest text-[#666666] text-left">
                    <th className="p-3">Miasto</th>
                    <th className="p-3">Kraj</th>
                    <th className="p-3 text-right">Odwiedziny</th>
                  </tr>
                </thead>
                <tbody>
                  {stats.cities.length === 0 ? (
                    <tr>
                      <td colSpan={3} className="p-6 text-center text-[#666666]">Brak danych</td>
                    </tr>
                  ) : (
                    stats.cities.map((c, i) => (
                      <tr key={i} className="border-b border-[#ddf0e4] last:border-0">
                        <td className="p-3 font-bold text-[#111111]">{c.city}</td>
                        <td className="p-3">{c.country}</td>
                        <td className="p-3 text-right text-[#f97316] font-bold">{c.count}</td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

const ConsultationPhoto = ({ consultationId }) => {
  const [photoUrl, setPhotoUrl] = useState(null);
  const [error, setError] = useState(false);
  const [enlarged, setEnlarged] = useState(false);

  useEffect(() => {
    const loadPhoto = async () => {
      try {
        const response = await axios.get(`${API}/admin/consultations/${consultationId}/photo`, {
          withCredentials: true,
          responseType: "blob",
        });
        const blobUrl = URL.createObjectURL(response.data);
        setPhotoUrl(blobUrl);
      } catch (err) {
        setError(true);
      }
    };
    loadPhoto();
    return () => {
      if (photoUrl) URL.revokeObjectURL(photoUrl);
    };
  }, [consultationId]);

  const handleDownload = async () => {
    try {
      const response = await axios.get(`${API}/admin/consultations/${consultationId}/photo`, {
        withCredentials: true,
        responseType: "blob",
      });
      const url = URL.createObjectURL(response.data);
      const a = document.createElement("a");
      a.href = url;
      a.download = `zgloszenie-${consultationId}.jpg`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } catch (err) {
      alert("Błąd pobierania zdjęcia");
    }
  };

  if (error) return <div className="text-[10px] font-mono text-[#dc2626]">Błąd ładowania zdjęcia</div>;
  if (!photoUrl) return <div className="text-[10px] font-mono text-[#666666]">Ładowanie...</div>;

  return (
    <>
      <div className="relative group">
        <img
          src={photoUrl}
          alt="Zdjęcie od opiekuna"
          className="w-full md:w-48 h-auto border border-[#cfe5d6] cursor-pointer"
          data-testid={`admin-consultation-photo-${consultationId}`}
          onClick={() => setEnlarged(true)}
        />
        <div className="absolute bottom-2 right-2 flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
          <button
            onClick={() => setEnlarged(true)}
            className="bg-[#f97316] text-[#ffffff] p-2 hover:bg-[#fb923c] transition-colors"
            data-testid={`admin-consultation-zoom-${consultationId}`}
            aria-label="Powiększ"
          >
            <ZoomIn className="w-4 h-4" />
          </button>
          <button
            onClick={handleDownload}
            className="bg-[#0ea5e9] text-[#ffffff] p-2 hover:bg-[#0284c7] transition-colors"
            data-testid={`admin-consultation-download-${consultationId}`}
            aria-label="Pobierz"
          >
            <Download className="w-4 h-4" />
          </button>
        </div>
      </div>

      {enlarged && (
        <div
          className="fixed inset-0 bg-black/90 z-50 flex items-center justify-center p-4"
          onClick={() => setEnlarged(false)}
          data-testid={`admin-consultation-modal-${consultationId}`}
        >
          <button
            onClick={() => setEnlarged(false)}
            className="absolute top-4 right-4 bg-[#f97316] text-[#ffffff] p-3 hover:bg-[#fb923c] transition-colors"
            aria-label="Zamknij"
          >
            <X className="w-6 h-6" />
          </button>
          <img
            src={photoUrl}
            alt="Zdjęcie od opiekuna — powiększone"
            className="max-w-full max-h-full object-contain"
            onClick={(e) => e.stopPropagation()}
          />
        </div>
      )}
    </>
  );
};

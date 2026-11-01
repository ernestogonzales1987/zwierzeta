import { useMemo, useState, useEffect } from "react";
import { Search, Phone, AlertTriangle, AlertCircle, Info } from "lucide-react";
import { POISONS, POPULAR } from "./poisonData";
import { useLanguage } from "@/i18n/LanguageContext";
import axios from "axios";

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

export const PoisonChecker = () => {
  const { t, lang } = useLanguage();
  const [query, setQuery] = useState("");
  const [pet, setPet] = useState("wszystkie");
  const [allPoisons, setAllPoisons] = useState(POISONS);

  useEffect(() => {
    axios.get(`${API}/content/poisons`)
      .then(({ data }) => { if (data.items?.length) setAllPoisons(data.items); })
      .catch(() => {});
  }, []);

  const active = query.trim() !== "" || pet !== "wszystkie";

  const results = useMemo(() => {
    if (query.trim() === "" && pet === "wszystkie") return [];
    const q = query.trim().toLowerCase();
    return allPoisons.filter((p) => {
      const matchesPet = pet === "wszystkie" || p.pets === pet || p.pets === "oba";
      const matchesQuery =
        q === "" ||
        p.name.toLowerCase().includes(q) ||
        p.note.toLowerCase().includes(q) ||
        (p.nameEn && p.nameEn.toLowerCase().includes(q)) ||
        (p.noteEn && p.noteEn.toLowerCase().includes(q));
      return matchesPet && matchesQuery;
    });
  }, [query, pet, allPoisons]);

  const FILTERS = [
    { key: "wszystkie", label: t("poison.filters.wszystkie") },
    { key: "pies", label: t("poison.filters.pies") },
    { key: "kot", label: t("poison.filters.kot") },
  ];

  return (
    <section id="trujace" className="bg-[#f7fcf9] text-[#111111] py-12 md:py-16 border-b border-[#cfe5d6]" data-testid="poison-section">
      <div className="max-w-6xl mx-auto px-6">
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 gap-4">
          <div>
            <span className="text-xs font-mono uppercase tracking-widest text-[#f97316]">{t("poison.eyebrow")}</span>
            <h2 className="text-3xl sm:text-4xl md:text-5xl font-display uppercase tracking-tight mt-2 text-balance" data-testid="poison-heading">
              {t("poison.title")}
            </h2>
          </div>
          <p className="text-sm font-mono text-[#666666] max-w-xs">{t("poison.side")}</p>
        </div>

        <div className="bg-[#e9f7ee] border border-[#cfe5d6] p-6 sm:p-8 mb-8">
          <div className="flex flex-col md:flex-row gap-4 md:items-center">
            <div className="relative flex-1">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-[#666666]" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={t("poison.searchPlaceholder")}
                className="w-full bg-[#f7fcf9] border border-[#b3d4bf] text-[#111111] font-mono text-sm pl-11 pr-4 py-3.5 placeholder:text-[#666666] focus:outline-none focus:border-[#f97316] transition-colors rounded-none"
                data-testid="poison-search-input"
              />
            </div>
            <div className="flex gap-2" data-testid="poison-pet-filters">
              {FILTERS.map((f) => (
                <button
                  key={f.key}
                  onClick={() => setPet(f.key)}
                  className={`px-4 py-2.5 font-mono text-xs uppercase tracking-wider border transition-colors rounded-none ${
                    pet === f.key
                      ? "bg-[#f97316] text-[#ffffff] border-[#f97316] font-bold"
                      : "border-[#b3d4bf] text-[#444444] hover:border-[#f97316] hover:text-[#111111]"
                  }`}
                  data-testid={`poison-filter-${f.key}`}
                >
                  {f.label}
                </button>
              ))}
            </div>
          </div>

          <div className="mt-5 flex flex-wrap items-center gap-2" data-testid="poison-popular">
            <span className="text-[11px] font-mono uppercase tracking-widest text-[#666666] mr-1">{t("poison.popular")}</span>
            {POPULAR.map((name) => {
              const item = POISONS.find((p) => p.name === name);
              return (
                <button
                  key={name}
                  onClick={() => setQuery(name.split(",")[0])}
                  className="px-3 py-1.5 border border-[#b3d4bf] text-xs font-mono text-[#444444] hover:border-[#f97316] hover:text-[#f97316] transition-colors rounded-none"
                  data-testid={`poison-chip-${name.split(",")[0].toLowerCase().replace(/\s+/g, "-")}`}
                >
                  {lang === "en" && item ? item.nameEn : name}
                </button>
              );
            })}
          </div>
        </div>

        {!active ? (
          <div className="bg-[#e9f7ee] border border-dashed border-[#b3d4bf] p-10 text-center" data-testid="poison-idle-state">
            <p className="text-sm font-mono text-[#666666] max-w-md mx-auto">{t("poison.idle")}</p>
          </div>
        ) : (
          <>
            <div className="text-xs font-mono text-[#666666] uppercase tracking-widest mb-4" data-testid="poison-results-count">
              {results.length === 0
                ? (lang === "en" ? "No results" : "Brak wyników")
                : lang === "en"
                  ? `${results.length} ${results.length === 1 ? "result" : "results"}`
                  : `${results.length} ${results.length === 1 ? "wynik" : results.length < 5 ? "wyniki" : "wyników"}`}
            </div>

            {results.length === 0 ? (
              <div className="bg-[#e9f7ee] border border-[#cfe5d6] p-10 text-center" data-testid="poison-no-results">
                <p className="text-sm font-mono text-[#444444] max-w-md mx-auto">{t("poison.noResults")}</p>
                <a
                  href="tel:+48326457655"
                  className="inline-flex items-center gap-2 mt-6 bg-[#f97316] text-[#ffffff] px-6 py-3 font-mono font-bold text-xs uppercase tracking-wider hover:bg-[#fb923c] transition-colors"
                  data-testid="poison-no-results-call"
                >
                  <Phone className="w-4 h-4" />
                  {t("poison.noResultsCall")}
                </a>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4" data-testid="poison-results">
                {results.map((p) => (
                  <div
                    key={p.name}
                    className="bg-[#f7fcf9] border border-[#cfe5d6] p-5 hover:border-[#f97316] transition-colors"
                    data-testid={`poison-card-${p.name.split(",")[0].toLowerCase().replace(/[^a-ząćęłńóśźż0-9]+/g, "-")}`}
                  >
                    <div className="flex items-start justify-between gap-3 mb-2">
                      <h3 className="text-base font-bold uppercase font-display leading-tight">
                        {lang === "en" ? p.nameEn : p.name}
                      </h3>
                      {p.severity === "pilne" ? (
                        <span className="flex items-center gap-1 text-[10px] font-mono uppercase tracking-wider text-[#dc2626] whitespace-nowrap">
                          <AlertTriangle className="w-3.5 h-3.5" />
                          {t("poison.pilne")}
                        </span>
                      ) : p.severity === "niskie" ? (
                        <span className="flex items-center gap-1 text-[10px] font-mono uppercase tracking-wider text-[#16a34a] whitespace-nowrap">
                          <Info className="w-3.5 h-3.5" />
                          {t("poison.niskie")}
                        </span>
                      ) : (
                        <span className="flex items-center gap-1 text-[10px] font-mono uppercase tracking-wider text-[#d97706] whitespace-nowrap">
                          <AlertCircle className="w-3.5 h-3.5" />
                          {t("poison.uwaga")}
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-[#444444] leading-relaxed mb-3">{lang === "en" ? p.noteEn : p.note}</p>
                    <span className="text-[10px] font-mono uppercase tracking-widest text-[#666666] border-t border-[#ddf0e4] pt-3 block">
                      {t("poison.appliesTo")} {t(`poison.petLabels.${p.pets}`)}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </>
        )}

        <div className="mt-10 bg-[#f7fcf9] border border-[#f97316]/40 p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6" data-testid="poison-emergency-banner">
          <div>
            <h3 className="text-xl font-bold uppercase font-display mb-2">{t("poison.emergencyTitle")}</h3>
            <p className="text-xs font-mono text-[#444444] max-w-lg leading-relaxed">{t("poison.emergencyText")}</p>
          </div>
          <a
            href="tel:+48326457655"
            className="inline-flex items-center justify-center gap-3 bg-[#f97316] text-[#ffffff] px-7 py-4 font-mono font-bold text-sm uppercase tracking-wider hover:bg-[#fb923c] transition-colors whitespace-nowrap"
            data-testid="poison-emergency-call"
          >
            <Phone className="w-5 h-5" />
            {t("poison.emergencyCall")}
          </a>
        </div>
      </div>
    </section>
  );
};

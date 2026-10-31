import { useMemo, useState } from "react";
import { Search, Phone, AlertTriangle, AlertCircle } from "lucide-react";
import { POISONS, POPULAR } from "./poisonData";

const FILTERS = [
  { key: "wszystkie", label: "Wszystkie" },
  { key: "pies", label: "Pies" },
  { key: "kot", label: "Kot" },
];

const PET_LABEL = { pies: "Pies", kot: "Kot", oba: "Pies i kot" };

export const PoisonChecker = () => {
  const [query, setQuery] = useState("");
  const [pet, setPet] = useState("wszystkie");

  const active = query.trim() !== "" || pet !== "wszystkie";

  const results = useMemo(() => {
    if (query.trim() === "" && pet === "wszystkie") return [];
    const q = query.trim().toLowerCase();
    return POISONS.filter((p) => {
      const matchesPet = pet === "wszystkie" || p.pets === pet || p.pets === "oba";
      const matchesQuery =
        q === "" || p.name.toLowerCase().includes(q) || p.note.toLowerCase().includes(q);
      return matchesPet && matchesQuery;
    });
  }, [query, pet]);

  return (
    <section id="trujace" className="bg-[#0b1311] text-[#e8f0ec] py-24 md:py-32 border-b border-[#1d2f2b]" data-testid="poison-section">
      <div className="max-w-6xl mx-auto px-6">
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 gap-4">
          <div>
            <span className="text-xs font-mono uppercase tracking-widest text-[#34d399]">Baza zatruć</span>
            <h2 className="text-3xl sm:text-4xl md:text-5xl font-display uppercase tracking-tight mt-2 text-balance" data-testid="poison-heading">
              Zjadł coś, czego nie powinien?
            </h2>
          </div>
          <p className="text-sm font-mono text-[#8da59c] max-w-xs">
            Sprawdź w bazie {POISONS.length} produktów i roślin. Jeśli to coś groźnego — nie czekaj, dzwoń.
          </p>
        </div>

        <div className="bg-[#0f1917] border border-[#233c36] p-6 sm:p-8 mb-8">
          <div className="flex flex-col md:flex-row gap-4 md:items-center">
            <div className="relative flex-1">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-[#8da59c]" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Co zjadł Twój pupil?"
                className="w-full bg-[#0b1311] border border-[#2f4a43] text-[#e8f0ec] font-mono text-sm pl-11 pr-4 py-3.5 placeholder:text-[#6b857b] focus:outline-none focus:border-[#34d399] transition-colors rounded-none"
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
                      ? "bg-[#34d399] text-[#062419] border-[#34d399] font-bold"
                      : "border-[#2f4a43] text-[#9cb5ab] hover:border-[#34d399] hover:text-[#e8f0ec]"
                  }`}
                  data-testid={`poison-filter-${f.key}`}
                >
                  {f.label}
                </button>
              ))}
            </div>
          </div>

          <div className="mt-5 flex flex-wrap items-center gap-2" data-testid="poison-popular">
            <span className="text-[11px] font-mono uppercase tracking-widest text-[#8da59c] mr-1">Często sprawdzane:</span>
            {POPULAR.map((name) => (
              <button
                key={name}
                onClick={() => setQuery(name.split(",")[0])}
                className="px-3 py-1.5 border border-[#2f4a43] text-xs font-mono text-[#9cb5ab] hover:border-[#34d399] hover:text-[#34d399] transition-colors rounded-none"
                data-testid={`poison-chip-${name.split(",")[0].toLowerCase().replace(/\s+/g, "-")}`}
              >
                {name}
              </button>
            ))}
          </div>
        </div>

        {!active ? (
          <div className="bg-[#0f1917] border border-dashed border-[#2f4a43] p-10 text-center" data-testid="poison-idle-state">
            <p className="text-sm font-mono text-[#8da59c] max-w-md mx-auto">
              Wpisz nazwę produktu, wybierz z listy często sprawdzanych albo filtruj po zwierzęciu.
            </p>
          </div>
        ) : (
          <>
            <div className="text-xs font-mono text-[#8da59c] uppercase tracking-widest mb-4" data-testid="poison-results-count">
              {results.length === 0 ? "Brak wyników" : `${results.length} ${results.length === 1 ? "wynik" : results.length < 5 ? "wyniki" : "wyników"}`}
            </div>

            {results.length === 0 ? (
              <div className="bg-[#0f1917] border border-[#233c36] p-10 text-center" data-testid="poison-no-results">
                <p className="text-sm font-mono text-[#9cb5ab] max-w-md mx-auto">
                  Nie znaleziono w bazie. To nie znaczy, że jest bezpieczne — zadzwoń i zapytaj.
                </p>
                <a
                  href="tel:+48123456789"
                  className="inline-flex items-center gap-2 mt-6 bg-[#34d399] text-[#062419] px-6 py-3 font-mono font-bold text-xs uppercase tracking-wider hover:bg-[#6ee7b7] transition-colors"
                  data-testid="poison-no-results-call"
                >
                  <Phone className="w-4 h-4" />
                  Zadzwoń: 12 345 67 89
                </a>
              </div>
            ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4" data-testid="poison-results">
            {results.map((p) => (
              <div
                key={p.name}
                className="bg-[#132320] border border-[#233c36] p-5 hover:border-[#34d399] transition-colors"
                data-testid={`poison-card-${p.name.split(",")[0].toLowerCase().replace(/[^a-ząćęłńóśźż0-9]+/g, "-")}`}
              >
                <div className="flex items-start justify-between gap-3 mb-2">
                  <h3 className="text-base font-bold uppercase font-display leading-tight">{p.name}</h3>
                  {p.severity === "pilne" ? (
                    <span className="flex items-center gap-1 text-[10px] font-mono uppercase tracking-wider text-[#f87171] whitespace-nowrap">
                      <AlertTriangle className="w-3.5 h-3.5" />
                      Pilne
                    </span>
                  ) : (
                    <span className="flex items-center gap-1 text-[10px] font-mono uppercase tracking-wider text-[#fbbf24] whitespace-nowrap">
                      <AlertCircle className="w-3.5 h-3.5" />
                      Uwaga
                    </span>
                  )}
                </div>
                <p className="text-xs text-[#9cb5ab] leading-relaxed mb-3">{p.note}</p>
                <span className="text-[10px] font-mono uppercase tracking-widest text-[#8da59c] border-t border-[#1f3630] pt-3 block">
                  Dotyczy: {PET_LABEL[p.pets]}
                </span>
              </div>
            ))}
          </div>
            )}
          </>
        )}

        <div className="mt-10 bg-[#132320] border border-[#34d399]/40 p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6" data-testid="poison-emergency-banner">
          <div>
            <h3 className="text-xl font-bold uppercase font-display mb-2">Coś z listy? Nie czekaj na objawy.</h3>
            <p className="text-xs font-mono text-[#9cb5ab] max-w-lg leading-relaxed">
              W zatruciach liczy się każda godzina. Zadzwoń, powiedz co i ile zjadł pupil — podpowiemy, co robić po
              drodze. Nie wywołuj wymiotów na własną rękę.
            </p>
          </div>
          <a
            href="tel:+48123456789"
            className="inline-flex items-center justify-center gap-3 bg-[#34d399] text-[#062419] px-7 py-4 font-mono font-bold text-sm uppercase tracking-wider hover:bg-[#6ee7b7] transition-colors whitespace-nowrap"
            data-testid="poison-emergency-call"
          >
            <Phone className="w-5 h-5" />
            Zadzwoń: 12 345 67 89
          </a>
        </div>
      </div>
    </section>
  );
};

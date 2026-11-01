import { useState } from "react";
import { Phone } from "lucide-react";

const SYMPTOMS = {
  pies: [
    { key: "oczy", label: "Oczy", service: "Konsultacja internistyczna", price: "90 zł", note: "Łzawienie, zaczerwienienie, mrużenie — urazów oka nie odkładaj." },
    { key: "uszy", label: "Uszy", service: "Konsultacja internistyczna", price: "90 zł", note: "Drapanie, potrząsanie głową, nieprzyjemny zapach — sprawdzimy uszy i wydzielinę." },
    { key: "zeby", label: "Zęby", service: "Sanacja zębów", price: "od 362 zł", note: "Kamień nazębny, brązowy osad, nieświeży oddech — wycenimy po oględzinach." },
    { key: "brzuch", label: "Brzuch", service: "Badanie USG całej jamy brzusznej", price: "160 zł", note: "Wymioty, biegunka, wzdęcie — USG pokaże, co się dzieje w środku." },
    { key: "skora", label: "Skóra i sierść", service: "Konsultacja internistyczna", price: "90 zł", note: "Świąd, wypadanie sierści, zmiany na skórze — dobierzemy diagnostykę." },
    { key: "stawy", label: "Stawy i łapy", service: "Konsultacja internistyczna", price: "90 zł", note: "Kulawizna, niechęć do ruchu — ocenimy stawy i w razie potrzeby skierujemy na RTG." },
  ],
  kot: [
    { key: "oczy", label: "Oczy", service: "Konsultacja internistyczna", price: "90 zł", note: "Łzawienie, zmrużone oko, trzecia powieka — warto zbadać szybko." },
    { key: "zeby", label: "Zęby", service: "Sanacja zębów", price: "od 362 zł", note: "Niechęć do jedzenia, ślinienie, nieświeży oddech — koty często ukrywają ból zębów." },
    { key: "brzuch", label: "Brzuch", service: "Badanie USG całej jamy brzusznej", price: "160 zł", note: "Wymioty, zaparcia, brak apetytu — USG to pierwszy krok diagnostyki." },
    { key: "pecherz", label: "Pęcherz", service: "Konsultacja internistyczna", price: "90 zł", note: "Częste siusianie, siusianie poza kuwetą, krew w moczu — u kocura to nagły przypadek." },
    { key: "skora", label: "Sierść", service: "Konsultacja internistyczna", price: "90 zł", note: "Wylizane miejsca, matowa sierść, zmiany skórne — sprawdzimy przyczynę." },
    { key: "nerki", label: "Nerki", service: "Badanie USG całej jamy brzusznej", price: "160 zł", note: "Starszy kot pije więcej i chudnie? Warto sprawdzić nerki i tarczycę." },
  ],
};

export const SymptomChecker = () => {
  const [pet, setPet] = useState("pies");
  const [part, setPart] = useState(SYMPTOMS.pies[0].key);
  const current = SYMPTOMS[pet].find((s) => s.key === part) || SYMPTOMS[pet][0];

  return (
    <section id="gdzie-boli" className="bg-[#e9f7ee] text-[#111111] py-24 md:py-32 border-b border-[#cfe5d6]" data-testid="symptom-section">
      <div className="max-w-6xl mx-auto px-6">
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 gap-4">
          <div>
            <span className="text-xs font-mono uppercase tracking-widest text-[#f97316]">Szybka podpowiedź</span>
            <h2 className="text-3xl sm:text-4xl md:text-5xl font-display uppercase tracking-tight mt-2 text-balance" data-testid="symptom-heading">
              Gdzie boli?
            </h2>
          </div>
          <p className="text-sm font-mono text-[#666666] max-w-xs">
            Wskaż miejsce, które Cię niepokoi — podpowiemy, czym się zajmiemy i ile to kosztuje.
          </p>
        </div>

        <div className="flex gap-2 mb-8" data-testid="symptom-pet-toggle">
          {["pies", "kot"].map((p) => (
            <button
              key={p}
              onClick={() => { setPet(p); setPart(SYMPTOMS[p][0].key); }}
              className={`px-6 py-3 font-mono text-xs uppercase tracking-wider border transition-colors rounded-none ${
                pet === p
                  ? "bg-[#f97316] text-[#ffffff] border-[#f97316] font-bold"
                  : "border-[#b3d4bf] text-[#444444] hover:border-[#f97316] hover:text-[#f97316]"
              }`}
              data-testid={`symptom-pet-${p}`}
            >
              {p === "pies" ? "Pies" : "Kot"}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-5 flex flex-wrap gap-2 content-start" data-testid="symptom-parts">
            {SYMPTOMS[pet].map((s) => (
              <button
                key={s.key}
                onClick={() => setPart(s.key)}
                className={`px-4 py-2.5 font-mono text-xs uppercase tracking-wider border transition-colors rounded-none ${
                  part === s.key
                    ? "bg-[#0ea5e9] text-[#ffffff] border-[#0ea5e9] font-bold"
                    : "border-[#b3d4bf] text-[#444444] hover:border-[#0ea5e9] hover:text-[#0ea5e9]"
                }`}
                data-testid={`symptom-part-${s.key}`}
              >
                {s.label}
              </button>
            ))}
          </div>

          <div className="lg:col-span-7 bg-[#f7fcf9] border border-[#cfe5d6] p-6 sm:p-8" data-testid="symptom-result">
            <div className="text-xs font-mono text-[#0ea5e9] uppercase tracking-widest mb-1">{current.label}</div>
            <h3 className="text-xl font-bold uppercase font-display mb-2">{current.service}</h3>
            <p className="text-xs text-[#444444] leading-relaxed mb-4">{current.note}</p>
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-t border-[#ddf0e4] pt-4">
              <span className="text-sm font-mono font-bold tabular-nums" data-testid="symptom-price">
                Koszt: {current.price}
              </span>
              <a
                href="tel:+48326457655"
                className="inline-flex items-center gap-2 bg-[#f97316] text-[#ffffff] px-5 py-3 font-mono font-bold text-xs uppercase tracking-wider hover:bg-[#fb923c] transition-colors"
                data-testid="symptom-call-button"
              >
                <Phone className="w-4 h-4" />
                Umów: 32 645 76 55
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

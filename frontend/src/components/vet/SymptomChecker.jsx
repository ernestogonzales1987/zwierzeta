import { useState } from "react";
import { Phone } from "lucide-react";
import { useLanguage } from "@/i18n/LanguageContext";

export const SymptomChecker = () => {
  const { t } = useLanguage();
  const [pet, setPet] = useState("pies");
  const data = t("symptoms.data");
  const [part, setPart] = useState("oczy");
  const current = data[pet].find((s) => s.key === part) || data[pet][0];

  return (
    <section id="gdzie-boli" className="bg-[#e9f7ee] text-[#111111] py-12 md:py-16 border-b border-[#cfe5d6]" data-testid="symptom-section">
      <div className="max-w-6xl mx-auto px-6">
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 gap-4">
          <div>
            <span className="text-xs font-mono uppercase tracking-widest text-[#f97316]">{t("symptoms.eyebrow")}</span>
            <h2 className="text-3xl sm:text-4xl md:text-5xl font-display uppercase tracking-tight mt-2 text-balance" data-testid="symptom-heading">
              {t("symptoms.title")}
            </h2>
          </div>
          <p className="text-sm font-mono text-[#666666] max-w-xs">{t("symptoms.side")}</p>
        </div>

        <div className="flex gap-2 mb-8" data-testid="symptom-pet-toggle">
          {["pies", "kot"].map((p) => (
            <button
              key={p}
              onClick={() => { setPet(p); setPart(data[p][0].key); }}
              className={`px-6 py-3 font-mono text-xs uppercase tracking-wider border transition-colors rounded-none ${
                pet === p
                  ? "bg-[#f97316] text-[#ffffff] border-[#f97316] font-bold"
                  : "border-[#b3d4bf] text-[#444444] hover:border-[#f97316] hover:text-[#f97316]"
              }`}
              data-testid={`symptom-pet-${p}`}
            >
              {t(`symptoms.pets.${p}`)}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-5 flex flex-wrap gap-2 content-start" data-testid="symptom-parts">
            {data[pet].map((s) => (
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
                {t("symptoms.cost")} {current.price}
              </span>
              <a
                href="tel:+48326457655"
                className="inline-flex items-center gap-2 bg-[#f97316] text-[#ffffff] px-5 py-3 font-mono font-bold text-xs uppercase tracking-wider hover:bg-[#fb923c] transition-colors"
                data-testid="symptom-call-button"
              >
                <Phone className="w-4 h-4" />
                {t("symptoms.book")}
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

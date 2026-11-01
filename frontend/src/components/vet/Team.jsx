import { useLanguage } from "@/i18n/LanguageContext";

const FemaleIcon = () => (
  <svg viewBox="0 0 120 120" className="absolute inset-0 w-full h-full" fill="none">
    <circle cx="60" cy="60" r="58" fill="#e2f3e8" />
    <circle cx="60" cy="44" r="22" fill="#f9d9c4" />
    <path d="M38 40 Q38 18 60 18 Q82 18 82 40 L82 52 Q76 30 60 30 Q44 30 38 52 Z" fill="#5b3a1e" />
    <path d="M30 120 Q30 82 60 82 Q90 82 90 120 Z" fill="#0ea5e9" />
    <path d="M52 82 L60 98 L68 82" stroke="#f7fcf9" strokeWidth="3" fill="none" />
    <circle cx="52" cy="42" r="2.5" fill="#111" />
    <circle cx="68" cy="42" r="2.5" fill="#111" />
    <path d="M54 52 Q60 56 66 52" stroke="#111" strokeWidth="2" fill="none" strokeLinecap="round" />
    <path d="M38 44 Q34 58 38 68" stroke="#5b3a1e" strokeWidth="6" fill="none" strokeLinecap="round" />
    <path d="M82 44 Q86 58 82 68" stroke="#5b3a1e" strokeWidth="6" fill="none" strokeLinecap="round" />
    <path d="M48 96 Q60 104 72 96" stroke="#f7fcf9" strokeWidth="3" fill="none" strokeLinecap="round" opacity="0.6" />
    <circle cx="60" cy="92" r="7" stroke="#f7fcf9" strokeWidth="2.5" fill="none" />
  </svg>
);

const MaleIcon = () => (
  <svg viewBox="0 0 120 120" className="absolute inset-0 w-full h-full" fill="none">
    <circle cx="60" cy="60" r="58" fill="#e2f3e8" />
    <circle cx="60" cy="44" r="22" fill="#f0c8a8" />
    <path d="M38 38 Q40 20 60 20 Q80 20 82 38 L82 44 Q74 26 60 26 Q46 26 38 44 Z" fill="#2b2b2b" />
    <path d="M30 120 Q30 82 60 82 Q90 82 90 120 Z" fill="#f97316" />
    <path d="M52 82 L60 98 L68 82" stroke="#f7fcf9" strokeWidth="3" fill="none" />
    <circle cx="52" cy="42" r="2.5" fill="#111" />
    <circle cx="68" cy="42" r="2.5" fill="#111" />
    <path d="M46 50 Q60 60 74 50 L74 58 Q60 70 46 58 Z" fill="#2b2b2b" opacity="0.25" />
    <path d="M54 52 Q60 56 66 52" stroke="#111" strokeWidth="2" fill="none" strokeLinecap="round" />
    <path d="M48 96 Q60 104 72 96" stroke="#f7fcf9" strokeWidth="3" fill="none" strokeLinecap="round" opacity="0.6" />
    <circle cx="60" cy="92" r="7" stroke="#f7fcf9" strokeWidth="2.5" fill="none" />
  </svg>
);

const ICONS = {
  "team-sylwia": FemaleIcon,
  "team-magdalena": FemaleIcon,
  "team-pawel": MaleIcon,
};

export const Team = () => {
  const { t } = useLanguage();
  const members = t("team.members");

  return (
    <section id="zespol" className="bg-[#e9f7ee] text-[#111111] py-12 md:py-16 border-b border-[#cfe5d6]" data-testid="team-section">
      <div className="max-w-6xl mx-auto px-6">
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-16 gap-4">
          <div>
            <span className="text-xs font-mono uppercase tracking-widest text-[#f97316]">{t("team.eyebrow")}</span>
            <h2 className="text-3xl sm:text-4xl md:text-5xl font-display uppercase tracking-tight mt-2 text-balance">{t("team.title")}</h2>
          </div>
          <p className="text-sm font-mono text-[#666666] max-w-xs">{t("team.side")}</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {members.map((m) => {
            const Icon = ICONS[m.id];
            return (
              <div
                key={m.id}
                className="bg-[#f7fcf9] border border-[#cfe5d6] p-6 flex flex-col sm:flex-row gap-6 items-center sm:items-start"
                data-testid={m.id}
              >
                <figure className="w-36 h-44 flex-shrink-0 bg-[#e2f3e8] border border-[#cfe5d6] relative overflow-hidden">
                  <div className="absolute inset-0 flex items-center justify-center p-4">
                    <div className="relative w-28 h-28">
                      <Icon />
                    </div>
                  </div>
                  <figcaption className="absolute bottom-0 left-0 right-0 p-2 text-[9px] font-mono uppercase text-[#0284c7] bg-[#e2f3e8]/90 text-center">
                    {t("team.figcaption")}
                  </figcaption>
                </figure>
                <div>
                  <div className="text-xs font-mono text-[#f97316] uppercase mb-1">{m.spec}</div>
                  <h3 className="text-xl font-bold uppercase font-display mb-2">{m.name}</h3>
                  <p className="text-xs text-[#444444] leading-relaxed">{m.desc}</p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};

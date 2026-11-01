import { useLanguage } from "@/i18n/LanguageContext";

const FemaleIcon = () => (
  <svg viewBox="0 0 120 120" className="absolute inset-0 w-full h-full" fill="none">
    <path d="M60 12 C40 12 28 28 28 48 L28 70 C28 82 32 92 38 98 L38 78 C38 68 42 58 60 58 C78 58 82 68 82 78 L82 98 C88 92 92 82 92 70 L92 48 C92 28 80 12 60 12 Z" stroke="#111111" strokeWidth="3" fill="none" />
    <circle cx="60" cy="46" r="22" stroke="#111111" strokeWidth="3" fill="#f7fcf9" />
    <path d="M38 40 Q42 24 60 24 Q78 24 82 40" stroke="#111111" strokeWidth="3" fill="none" />
    <path d="M30 118 Q30 80 60 80 Q90 80 90 118 Z" stroke="#111111" strokeWidth="3" fill="#f7fcf9" />
    <path d="M48 80 L60 98 L72 80" stroke="#111111" strokeWidth="3" fill="none" />
    <path d="M44 96 Q52 106 52 114" stroke="#111111" strokeWidth="2.5" fill="none" strokeLinecap="round" />
    <path d="M76 96 Q68 106 68 114" stroke="#111111" strokeWidth="2.5" fill="none" strokeLinecap="round" />
    <circle cx="52" cy="114" r="4" stroke="#111111" strokeWidth="2.5" fill="#f7fcf9" />
    <circle cx="68" cy="114" r="4" stroke="#111111" strokeWidth="2.5" fill="#f7fcf9" />
    <path d="M52 114 Q60 120 68 114" stroke="#111111" strokeWidth="2.5" fill="none" strokeLinecap="round" />
  </svg>
);

const MaleIcon = () => (
  <svg viewBox="0 0 120 120" className="absolute inset-0 w-full h-full" fill="none">
    <circle cx="60" cy="46" r="22" stroke="#111111" strokeWidth="3" fill="#f7fcf9" />
    <path d="M38 44 Q36 20 60 20 Q84 20 82 44 Q74 26 60 26 Q46 26 38 44 Z" stroke="#111111" strokeWidth="3" fill="none" />
    <path d="M30 118 Q30 80 60 80 Q90 80 90 118 Z" stroke="#111111" strokeWidth="3" fill="#f7fcf9" />
    <path d="M48 80 L60 98 L72 80" stroke="#111111" strokeWidth="3" fill="none" />
    <path d="M44 96 Q52 106 52 114" stroke="#111111" strokeWidth="2.5" fill="none" strokeLinecap="round" />
    <path d="M76 96 Q68 106 68 114" stroke="#111111" strokeWidth="2.5" fill="none" strokeLinecap="round" />
    <circle cx="52" cy="114" r="4" stroke="#111111" strokeWidth="2.5" fill="#f7fcf9" />
    <circle cx="68" cy="114" r="4" stroke="#111111" strokeWidth="2.5" fill="#f7fcf9" />
    <path d="M52 114 Q60 120 68 114" stroke="#111111" strokeWidth="2.5" fill="none" strokeLinecap="round" />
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
                <figure className="w-36 h-44 flex-shrink-0 bg-[#f7fcf9] border border-[#cfe5d6] relative overflow-hidden">
                  <div className="absolute inset-0 flex items-center justify-center p-6">
                    <div className="relative w-24 h-24">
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

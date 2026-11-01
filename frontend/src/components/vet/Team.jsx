import { useLanguage } from "@/i18n/LanguageContext";

const IMGS = {
  "team-sylwia": {
    src: "https://images.unsplash.com/photo-1559839734-2b71ea197ec2?crop=entropy&cs=srgb&fm=jpg&ixid=M3w3NDk1NzZ8MHwxfHNlYXJjaHwzfHxmZW1hbGUlMjBkb2N0b3IlMjBwb3J0cmFpdHxlbnwwfHx8fDE3OTMyOTQyMzB8MA&ixlib=rb-4.1.0&q=85&w=600&auto=format",
    alt: "Lekarka weterynarii",
  },
  "team-magdalena": {
    src: "https://images.unsplash.com/photo-1594824476967-48c8b964273f?crop=entropy&cs=srgb&fm=jpg&ixid=M3w3NDk1NzZ8MHwxfHNlYXJjaHwxfHxmZW1hbGUlMjBkb2N0b3IlMjBwb3J0cmFpdHxlbnwwfHx8fDE3OTMyOTQyMzB8MA&ixlib=rb-4.1.0&q=85&w=600&auto=format",
    alt: "Lekarka weterynarii",
  },
  "team-pawel": {
    src: "https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?crop=entropy&cs=srgb&fm=jpg&ixid=M3w3NDQ2NDN8MHwxfHNlYXJjaHwxfHxtYWxlJTIwZG9jdG9yJTIwcG9ydHJhaXR8ZW58MHx8fHwxNzkzMjk0MjMwfDA&ixlib=rb-4.1.0&q=85&w=600&auto=format",
    alt: "Lekarz weterynarii",
  },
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
          {members.map((m) => (
            <div
              key={m.id}
              className="bg-[#f7fcf9] border border-[#cfe5d6] p-6 flex flex-col sm:flex-row gap-6 items-center sm:items-start"
              data-testid={m.id}
            >
              <figure className="w-36 h-44 flex-shrink-0 bg-[#e2f3e8] border border-[#cfe5d6] relative overflow-hidden">
                <img src={IMGS[m.id].src} alt={IMGS[m.id].alt} className="absolute inset-0 w-full h-full object-cover" loading="lazy" />
                <figcaption className="absolute bottom-0 left-0 right-0 p-2 text-[9px] font-mono uppercase text-[#0284c7] bg-[#e2f3e8]/90">
                  {t("team.figcaption")}
                </figcaption>
              </figure>
              <div>
                <div className="text-xs font-mono text-[#f97316] uppercase mb-1">{m.spec}</div>
                <h3 className="text-xl font-bold uppercase font-display mb-2">{m.name}</h3>
                <p className="text-xs text-[#444444] leading-relaxed">{m.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

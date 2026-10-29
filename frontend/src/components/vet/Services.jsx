const SERVICES = [
  {
    id: "service-profylaktyka",
    num: "01 / PROFILAKTYKA",
    title: "Szczepienia i Przeglądy",
    desc: "Okresowe kontrole, szczepienia ochronne, odrobaczanie oraz chipowanie zwierząt.",
    price: "Od 90 zł",
    img: "https://images.unsplash.com/photo-1725409796872-8b41e8eca929?crop=entropy&cs=srgb&fm=jpg&ixid=M3w4NjA2MDV8MHwxfHNlYXJjaHwzfHx2ZXRlcmluYXJpYW4lMjBjYXR8ZW58MHx8fHwxNzkzMjkxODQyfDA&ixlib=rb-4.1.0&q=85&w=800&auto=format",
    caption: "Profilaktyka i interna",
    alt: "Badanie profilaktyczne kota na stole weterynaryjnym",
  },
  {
    id: "service-diagnostyka",
    num: "02 / DIAGNOSTYKA",
    title: "USG, RTG i Krew",
    desc: "Wyniki badań krwi w 20 minut na miejscu oraz precyzyjna aparatura USG.",
    price: "Od 140 zł",
    img: "https://images.unsplash.com/photo-1770836037183-e0b4471fe2c0?crop=entropy&cs=srgb&fm=jpg&ixid=M3w4NjA1MDZ8MHwxfHNlYXJjaHwzfHx2ZXRlcmluYXJpYW4lMjB0cmFzb3VuZCUyMGRvZ3xlbnwwfHx8fDE3OTMyOTE4MzR8MA&ixlib=rb-4.1.0&q=85&w=800&auto=format",
    caption: "Diagnostyka obrazowa",
    alt: "Aparat USG podczas badania psa",
  },
  {
    id: "service-zabiegi",
    num: "03 / ZABIEGI",
    title: "Chirurgia i Zęby",
    desc: "Sanacja jamy ustnej, ekstrakcje oraz planowe zabiegi chirurgii miękkiej.",
    price: "Od 220 zł",
    img: "https://images.unsplash.com/photo-1770836037949-c5e8db65aa86?crop=entropy&cs=srgb&fm=jpg&ixid=M3w3NDQ2NDF8MHwxfHNlYXJjaHwxfHxkb2clMjB0ZWV0aCUyMGNsZWFuaW5nJTIwdmV0ZXJpbmFyeXxlbnwwfHx8fDE3OTMyOTE4MzR8MA&ixlib=rb-4.1.0&q=85&w=800&auto=format",
    caption: "Stomatologia i chirurgia",
    alt: "Czyszczenie zębów psa w klinice weterynaryjnej",
  },
];

export const Services = () => {
  return (
    <section id="uslugi" className="bg-[#0f1917] text-[#e8f0ec] py-24 md:py-32 border-b border-[#1d2f2b]" data-testid="services-section">
      <div className="max-w-6xl mx-auto px-6">
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-16 gap-4">
          <div>
            <span className="text-xs font-mono uppercase tracking-widest text-[#34d399]">Oddziały i zabiegi</span>
            <h2 className="text-3xl sm:text-4xl md:text-5xl font-display uppercase tracking-tight mt-2 text-balance">Nasze Usługi</h2>
          </div>
          <p className="text-sm font-mono text-[#8da59c] max-w-xs">
            Pełen zakres opieki internistycznej, chirurgicznej i profilaktycznej dla psów i kotów.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {SERVICES.map((s) => (
            <div
              key={s.id}
              className="bg-[#132320] border border-[#233c36] p-6 hover:border-[#34d399] transition-colors"
              data-testid={s.id}
            >
              <figure className="aspect-[16/10] bg-[#0c1815] mb-5 border border-[#1f3630] relative overflow-hidden">
                <img src={s.img} alt={s.alt} className="absolute inset-0 w-full h-full object-cover" loading="lazy" />
                <figcaption className="absolute bottom-0 left-0 right-0 p-3 text-[10px] font-mono uppercase tracking-wider text-[#34d399] bg-[#0c1815]/80">
                  {s.caption}
                </figcaption>
              </figure>
              <div className="text-xs font-mono text-[#34d399] mb-1">{s.num}</div>
              <h3 className="text-xl font-bold uppercase font-display mb-2">{s.title}</h3>
              <p className="text-xs text-[#9cb5ab] leading-relaxed mb-4">{s.desc}</p>
              <span className="text-xs font-mono text-[#e8f0ec] border-t border-[#1f3630] pt-3 block font-bold">{s.price}</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

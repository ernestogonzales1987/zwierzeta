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
    <section id="uslugi" className="bg-[#e9f7ee] text-[#111111] py-24 md:py-32 border-b border-[#cfe5d6]" data-testid="services-section">
      <div className="max-w-6xl mx-auto px-6">
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-16 gap-4">
          <div>
            <span className="text-xs font-mono uppercase tracking-widest text-[#f97316]">Oddziały i zabiegi</span>
            <h2 className="text-3xl sm:text-4xl md:text-5xl font-display uppercase tracking-tight mt-2 text-balance">Nasze Usługi</h2>
          </div>
          <p className="text-sm font-mono text-[#666666] max-w-xs">
            Pełen zakres opieki internistycznej, chirurgicznej i profilaktycznej dla psów i kotów.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {SERVICES.map((s) => (
            <div
              key={s.id}
              className="bg-[#f7fcf9] border border-[#cfe5d6] p-6 hover:border-[#f97316] transition-colors"
              data-testid={s.id}
            >
              <figure className="aspect-[16/10] bg-[#e2f3e8] mb-5 border border-[#cfe5d6] relative overflow-hidden">
                <img src={s.img} alt={s.alt} className="absolute inset-0 w-full h-full object-cover" loading="lazy" />
                <figcaption className="absolute bottom-0 left-0 right-0 p-3 text-[10px] font-mono uppercase tracking-wider text-[#0284c7] bg-[#e2f3e8]/90">
                  {s.caption}
                </figcaption>
              </figure>
              <div className="text-xs font-mono text-[#f97316] mb-1">{s.num}</div>
              <h3 className="text-xl font-bold uppercase font-display mb-2">{s.title}</h3>
              <p className="text-xs text-[#444444] leading-relaxed mb-4">{s.desc}</p>
              <span className="text-xs font-mono text-[#111111] border-t border-[#cfe5d6] pt-3 block font-bold">{s.price}</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

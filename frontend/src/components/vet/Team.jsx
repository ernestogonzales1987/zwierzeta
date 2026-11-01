const TEAM = [
  {
    id: "team-sylwia",
    spec: "Interna, diagnostyka obrazowa, chirurgia",
    name: "lek. wet. Sylwia Borycka",
    desc: "Certyfikowana specjalistka diagnostyki obrazowej. Prowadzi internę, diagnostykę USG i RTG oraz zabiegi chirurgiczne.",
    img: "https://images.unsplash.com/photo-1741707039536-113e200f9e0d?crop=entropy&cs=srgb&fm=jpg&ixid=M3w3NDk1NzZ8MHwxfHNlYXJjaHw0fHxmZW1hbGUlMjB2ZXRlcmluYXJpYW4lMjBwb3J0cmFpdCUyMHNtaWxpbmd8ZW58MHx8fHwxNzkzMjkxODM0fDA&ixlib=rb-4.1.0&q=85&w=600&auto=format",
    alt: "Portret lekarki weterynarii w kitlu",
  },
  {
    id: "team-magdalena",
    spec: "Interna, zwierzęta egzotyczne",
    name: "lek. wet. Magdalena Pabis-Rakiel",
    desc: "Nieoficjalna specjalistka gryzoni, zajęczowatych oraz zwierząt egzotycznych. Prowadzi internę małych ssaków domowych.",
    img: "https://images.unsplash.com/photo-1725409796872-8b41e8eca929?crop=entropy&cs=srgb&fm=jpg&ixid=M3w4NjA2MDV8MHwxfHNlYXJjaHwzfHx2ZXRlcmluYXJpYW4lMjBjYXR8ZW58MHx8fHwxNzkzMjkxODQyfDA&ixlib=rb-4.1.0&q=85&w=600&auto=format",
    alt: "Lekarka weterynarii podczas badania małego pacjenta",
  },
  {
    id: "team-pawel",
    spec: "Interna",
    name: "lek. wet. Paweł Nowotarski",
    desc: "Prowadzi internę psów i kotów — diagnostykę, leczenie oraz opiekę nad pacjentami przewlekłymi.",
    img: "https://images.unsplash.com/photo-1622253692010-333f2da6031d?crop=entropy&cs=srgb&fm=jpg&ixid=M3w3NDQ2NDN8MHwxfHNlYXJjaHwxfHxtYWxlJTIwdmV0ZXJpbmFyaWFuJTIwcG9ydHJhaXQlMjBzdGV0aG9zY29wZXxlbnwwfHx8fDE3OTMyOTE4MzR8MA&ixlib=rb-4.1.0&q=85&w=600&auto=format",
    alt: "Portret lekarza weterynarii ze stetoskopem",
  },
];

export const Team = () => {
  return (
    <section id="zespol" className="bg-[#e9f7ee] text-[#111111] py-24 md:py-32 border-b border-[#cfe5d6]" data-testid="team-section">
      <div className="max-w-6xl mx-auto px-6">
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-16 gap-4">
          <div>
            <span className="text-xs font-mono uppercase tracking-widest text-[#f97316]">Lekarze prowadzący</span>
            <h2 className="text-3xl sm:text-4xl md:text-5xl font-display uppercase tracking-tight mt-2 text-balance">Nasz Zespół</h2>
          </div>
          <p className="text-sm font-mono text-[#666666] max-w-xs">
            Doświadczenie, empatia i stałe podnoszenie kwalifikacji medycznych.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {TEAM.map((m) => (
            <div
              key={m.id}
              className="bg-[#f7fcf9] border border-[#cfe5d6] p-6 flex flex-col sm:flex-row gap-6 items-center sm:items-start"
              data-testid={m.id}
            >
              <figure className="w-36 h-44 flex-shrink-0 bg-[#e2f3e8] border border-[#cfe5d6] relative overflow-hidden">
                <img src={m.img} alt={m.alt} className="absolute inset-0 w-full h-full object-cover" loading="lazy" />
                <figcaption className="absolute bottom-0 left-0 right-0 p-2 text-[9px] font-mono uppercase text-[#0284c7] bg-[#e2f3e8]/90">
                  Lek. weterynarii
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

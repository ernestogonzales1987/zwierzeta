const TEAM = [
  {
    id: "team-anna",
    spec: "Interna i chirurgia",
    name: "lek. wet. Anna Kowalska",
    desc: "Specjalizuje się w diagnostyce internistycznej psów i kotów oraz nowoczesnych terapiach przewlekłych.",
    img: "https://images.unsplash.com/photo-1741707039536-113e200f9e0d?crop=entropy&cs=srgb&fm=jpg&ixid=M3w3NDk1NzZ8MHwxfHNlYXJjaHw0fHxmZW1hbGUlMjB2ZXRlcmluYXJpYW4lMjBwb3J0cmFpdCUyMHNtaWxpbmd8ZW58MHx8fHwxNzkzMjkxODM0fDA&ixlib=rb-4.1.0&q=85&w=600&auto=format",
    alt: "Portret lekarki weterynarii w kitlu",
  },
  {
    id: "team-piotr",
    spec: "Diagnostyka obrazowa",
    name: "lek. wet. Piotr Nowak",
    desc: "Certyfikowany ultrasonografista z wieloletnią praktyką w kardiologii i radiologii małych zwierząt.",
    img: "https://images.unsplash.com/photo-1622253692010-333f2da6031d?crop=entropy&cs=srgb&fm=jpg&ixid=M3w3NDQ2NDN8MHwxfHNlYXJjaHwxfHxtYWxlJTIwdmV0ZXJpbmFyaWFuJTIwcG9ydHJhaXQlMjBzdGV0aG9zY29wZXxlbnwwfHx8fDE3OTMyOTE4MzR8MA&ixlib=rb-4.1.0&q=85&w=600&auto=format",
    alt: "Portret lekarza weterynarii ze stetoskopem",
  },
];

export const Team = () => {
  return (
    <section id="zespol" className="bg-[#0f1917] text-[#e8f0ec] py-24 md:py-32 border-b border-[#1d2f2b]" data-testid="team-section">
      <div className="max-w-6xl mx-auto px-6">
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-16 gap-4">
          <div>
            <span className="text-xs font-mono uppercase tracking-widest text-[#34d399]">Lekarze prowadzący</span>
            <h2 className="text-3xl sm:text-4xl md:text-5xl font-display uppercase tracking-tight mt-2 text-balance">Nasz Zespół</h2>
          </div>
          <p className="text-sm font-mono text-[#8da59c] max-w-xs">
            Doświadczenie, empatia i stałe podnoszenie kwalifikacji medycznych.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {TEAM.map((m) => (
            <div
              key={m.id}
              className="bg-[#132320] border border-[#233c36] p-6 flex flex-col sm:flex-row gap-6 items-center sm:items-start"
              data-testid={m.id}
            >
              <figure className="w-36 h-44 flex-shrink-0 bg-[#0c1815] border border-[#1f3630] relative overflow-hidden">
                <img src={m.img} alt={m.alt} className="absolute inset-0 w-full h-full object-cover" loading="lazy" />
                <figcaption className="absolute bottom-0 left-0 right-0 p-2 text-[9px] font-mono uppercase text-[#34d399] bg-[#0c1815]/80">
                  Lek. weterynarii
                </figcaption>
              </figure>
              <div>
                <div className="text-xs font-mono text-[#34d399] uppercase mb-1">{m.spec}</div>
                <h3 className="text-xl font-bold uppercase font-display mb-2">{m.name}</h3>
                <p className="text-xs text-[#9cb5ab] leading-relaxed">{m.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

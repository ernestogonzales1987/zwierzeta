const HERO_IMG =
  "https://images.unsplash.com/photo-1700665537650-1bf37979aae0?crop=entropy&cs=srgb&fm=jpg&ixid=M3w3NTY2NzB8MHwxfHNlYXJjaHwzfHx2ZXRlcmluYXJpYW4lMjBkb2d8ZW58MHx8fHwxNzkzMjkxODQyfDA&ixlib=rb-4.1.0&q=85&w=1200&auto=format";

export const Hero = () => {
  return (
    <section id="start" className="bg-[#0f1917] text-[#e8f0ec] py-20 md:py-28 border-b border-[#1d2f2b] overflow-hidden" data-testid="hero-section">
      <div className="max-w-6xl mx-auto px-6 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
        <div className="lg:col-span-7">
          <div className="inline-flex items-center gap-2 text-xs font-mono uppercase tracking-[.18em] text-[#34d399] mb-6">
            <span className="w-2 h-2 bg-[#34d399]"></span>
            <span data-testid="hero-tagline">Klinika weterynaryjna dla psów i kotów</span>
          </div>
          <h1
            className="text-5xl sm:text-6xl md:text-7xl font-display uppercase tracking-tight leading-[0.92] text-balance mb-6"
            style={{ fontSize: "clamp(40px,5.5vw,88px)" }}
            data-testid="hero-heading"
          >
            <span className="ln"><span>Zdrowie Twojego</span></span>
            <span className="ln"><span>Zwierzaka Bez</span></span>
            <span className="ln"><span className="text-[#34d399]">Kompromisów.</span></span>
          </h1>
          <p className="text-base md:text-lg text-[#9cb5ab] max-w-xl d1-fade mb-8 leading-relaxed" data-testid="hero-subline">
            Kompleksowa opieka medyczna, przejrzysty cennik i spokojna atmosfera podczas każdej wizyty.
          </p>
          <div className="d1-fade flex flex-wrap items-center gap-4">
            <a
              href="tel:+48123456789"
              className="bg-[#34d399] text-[#062419] px-7 py-3.5 font-bold font-mono text-sm uppercase tracking-wider hover:bg-[#6ee7b7] transition-colors"
              data-testid="hero-call-button"
            >
              Zadzwoń teraz
            </a>
            <a
              href="#cennik"
              className="border border-[#2f4a43] text-[#e8f0ec] px-6 py-3.5 font-mono text-sm uppercase tracking-wider hover:border-[#34d399] transition-colors"
              data-testid="hero-pricing-link"
            >
              Zobacz cennik
            </a>
          </div>
        </div>
        <div className="lg:col-span-5 relative">
          <div className="relative aspect-square bg-[#132320] border border-[#233c36] p-4 flex flex-col justify-between overflow-hidden">
            <div className="absolute -right-12 -top-12 w-48 h-48 bg-[#34d399]/10 rounded-full blur-2xl d1-pulse pointer-events-none"></div>
            <div className="flex justify-between items-start text-xs font-mono text-[#8da59c]">
              <span>GABINET ZABIEGOWY</span>
              <span className="text-[#34d399]">01 / 04</span>
            </div>
            <figure className="my-auto aspect-[4/3] bg-[#0c1815] border border-[#1f3630] relative overflow-hidden">
              <img
                src={HERO_IMG}
                alt="Weterynarz podczas badania psa w nowoczesnym gabinecie"
                className="absolute inset-0 w-full h-full object-cover"
                loading="eager"
              />
              <figcaption className="absolute bottom-0 left-0 right-0 p-3 text-[11px] font-mono uppercase tracking-wider text-[#34d399] bg-[#0c1815]/80">
                Nowoczesny gabinet zabiegowy
              </figcaption>
            </figure>
            <div className="text-[11px] font-mono text-[#8da59c] border-t border-[#1f3630] pt-3 flex justify-between">
              <span>STANOWISKO DIAGNOSTYCZNE</span>
              <span className="text-[#e8f0ec]">RTG / USG / KREW</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

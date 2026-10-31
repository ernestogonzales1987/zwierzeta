import { Phone } from "lucide-react";

export const Contact = () => {
  return (
    <section id="kontakt" className="bg-[#0f1917] text-[#e8f0ec] py-24 md:py-32" data-testid="contact-section">
      <div className="max-w-6xl mx-auto px-6 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
        <div className="lg:col-span-7">
          <span className="text-xs font-mono uppercase tracking-widest text-[#34d399]">Kontakt bezpośredni</span>
          <h2
            className="text-4xl sm:text-5xl md:text-6xl font-display uppercase tracking-tight mt-2 mb-6 text-balance"
            style={{ fontSize: "clamp(32px,4vw,56px)" }}
          >
            Umów Wizytę Dla Pupila
          </h2>
          <p className="text-sm font-mono text-[#8da59c] max-w-lg mb-8 leading-relaxed" data-testid="contact-differentiator">
            Przyjmujemy pacjentów po wcześniejszym kontakcie telefonicznym, co pozwala uniknąć stresujących kolejek w
            poczekalni.
          </p>

          <div className="flex flex-col sm:flex-row gap-4">
            <a
              href="tel:+48123456789"
              className="inline-flex items-center justify-center gap-3 bg-[#34d399] text-[#062419] px-8 py-4 font-mono font-bold text-base uppercase tracking-wider hover:bg-[#6ee7b7] transition-colors"
              data-testid="contact-call-button"
            >
              <Phone className="w-5 h-5" />
              <span>Zadzwoń: 12 345 67 89</span>
            </a>
          </div>
        </div>

        <div className="lg:col-span-5 bg-[#132320] border border-[#233c36] p-8" data-testid="clinic-info-card">
          <h3 className="text-sm font-mono uppercase tracking-widest text-[#34d399] mb-6">Informacje o przychodni</h3>
          <div className="space-y-6 text-xs font-mono text-[#cfded7]">
            <div>
              <span className="text-[#8da59c] block uppercase tracking-wider mb-1">Lokalizacja</span>
              <span className="text-sm font-bold text-[#e8f0ec]" data-testid="clinic-location">
                ul. Mieszka I 9c
                <br />
                32-500 Chrzanów
              </span>
            </div>
            <div>
              <span className="text-[#8da59c] block uppercase tracking-wider mb-1">Godziny przyjęć</span>
              <span className="text-sm text-[#e8f0ec]" data-testid="clinic-hours">
                Poniedziałek - Piątek: 08:00 - 20:00
                <br />
                Sobota: 09:00 - 15:00
              </span>
            </div>
            <div>
              <span className="text-[#8da59c] block uppercase tracking-wider mb-1">Pacjenci</span>
              <span className="text-sm text-[#e8f0ec]" data-testid="clinic-patients">
                Psy, koty i małe ssaki domowe
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

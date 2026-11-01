import { Phone, Navigation } from "lucide-react";

const MAPS_DIRECTIONS_URL =
  "https://www.google.com/maps/dir/?api=1&destination=" +
  encodeURIComponent("Cztery Łapy Przychodnia Weterynaryjna Sylwia Borycka, Mieszka I 9c, 32-500 Chrzanów");

const MAPS_EMBED_URL =
  "https://www.google.com/maps?q=" +
  encodeURIComponent("Cztery Łapy przychodnia weterynaryjna, ul. Mieszka I 9c, 32-500 Chrzanów") +
  "&z=16&output=embed";

export const Contact = () => {
  return (
    <section id="kontakt" className="bg-[#e9f7ee] text-[#111111] py-24 md:py-32" data-testid="contact-section">
      <div className="max-w-6xl mx-auto px-6 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
        <div className="lg:col-span-7">
          <span className="text-xs font-mono uppercase tracking-widest text-[#f97316]">Kontakt bezpośredni</span>
          <h2
            className="text-4xl sm:text-5xl md:text-6xl font-display uppercase tracking-tight mt-2 mb-6 text-balance"
            style={{ fontSize: "clamp(32px,4vw,56px)" }}
          >
            Umów Wizytę Dla Pupila
          </h2>
          <p className="text-sm font-mono text-[#666666] max-w-lg mb-8 leading-relaxed" data-testid="contact-differentiator">
            Przyjmujemy pacjentów po wcześniejszym kontakcie telefonicznym, co pozwala uniknąć stresujących kolejek w
            poczekalni.
          </p>

          <div className="flex flex-col sm:flex-row gap-4">
            <a
              href="tel:+48326457655"
              className="inline-flex items-center justify-center gap-3 bg-[#f97316] text-[#ffffff] px-8 py-4 font-mono font-bold text-base uppercase tracking-wider hover:bg-[#fb923c] transition-colors"
              data-testid="contact-call-button"
            >
              <Phone className="w-5 h-5" />
              <span>Zadzwoń: 32 645 76 55</span>
            </a>
          </div>
        </div>

        <div className="lg:col-span-5 bg-[#f7fcf9] border border-[#cfe5d6] p-8" data-testid="clinic-info-card">
          <h3 className="text-sm font-mono uppercase tracking-widest text-[#f97316] mb-6">Informacje o przychodni</h3>
          <div className="space-y-6 text-xs font-mono text-[#333333]">
            <div>
              <span className="text-[#666666] block uppercase tracking-wider mb-1">Lokalizacja</span>
              <span className="text-sm font-bold text-[#111111]" data-testid="clinic-location">
                ul. Mieszka I 9c
                <br />
                32-500 Chrzanów
              </span>
              <div className="mt-4 border border-[#cfe5d6]" data-testid="clinic-map">
                <iframe
                  title="Mapa dojazdu — CZTERY ŁAPY, ul. Mieszka I 9c, Chrzanów"
                  src={MAPS_EMBED_URL}
                  className="w-full aspect-[4/3] block"
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                />
              </div>
              <a
                href={MAPS_DIRECTIONS_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-3 inline-flex items-center gap-2 border border-[#b3d4bf] px-4 py-2.5 font-mono text-xs uppercase tracking-wider hover:border-[#f97316] hover:text-[#f97316] transition-colors"
                data-testid="clinic-directions-button"
              >
                <Navigation className="w-4 h-4" />
                Nawiguj do przychodni
              </a>
            </div>
            <div>
              <span className="text-[#666666] block uppercase tracking-wider mb-1">Godziny przyjęć</span>
              <span className="text-sm text-[#111111]" data-testid="clinic-hours">
                Poniedziałek - Piątek: 9:00 - 19:00
                <br />
                Sobota: 9:00 - 14:00
              </span>
            </div>
            <div>
              <span className="text-[#666666] block uppercase tracking-wider mb-1">Pacjenci</span>
              <span className="text-sm text-[#111111]" data-testid="clinic-patients">
                Psy, koty i małe ssaki domowe
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

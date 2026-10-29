import { useState } from "react";
import { Phone, Menu, X } from "lucide-react";

const NAV = [
  { href: "#uslugi", label: "Usługi" },
  { href: "#trujace", label: "Baza zatruć" },
  { href: "#cennik", label: "Cennik" },
  { href: "#zespol", label: "Zespół" },
  { href: "#opinie", label: "Opinie" },
];

export const Header = () => {
  const [open, setOpen] = useState(false);

  return (
    <header className="bg-[#0b1311] text-[#e8f0ec] border-b border-[#1d2f2b] sticky top-0 z-40" data-testid="site-header">
      <div className="max-w-6xl mx-auto px-6 h-20 flex items-center justify-between">
        <nav aria-label="Nawigacja główna" className="flex items-center gap-4">
          <a href="#start" className="flex items-center gap-3" data-testid="brand-link">
            <svg className="w-8 h-8 text-[#34d399] flex-shrink-0" viewBox="0 0 32 32" fill="none">
              <path d="M16 3L28 15L16 27L4 15L16 3Z" stroke="currentColor" strokeWidth="2.5" strokeLinejoin="round" />
              <circle cx="16" cy="15" r="4" fill="currentColor" />
            </svg>
            <span className="text-xl font-bold tracking-tight uppercase font-display" data-testid="brand-name">Klinika VET•CORE</span>
          </a>
          <div className="hidden md:flex items-center gap-6 ml-8 text-xs font-mono uppercase tracking-widest text-[#8da59c]">
            {NAV.map((n) => (
              <a key={n.href} href={n.href} className="hover:text-[#34d399] transition-colors" data-testid={`nav-${n.href.slice(1)}`}>
                {n.label}
              </a>
            ))}
          </div>
        </nav>
        <div className="flex items-center gap-3">
          <a
            href="tel:+48123456789"
            className="hidden sm:inline-flex items-center gap-2 bg-[#34d399] text-[#062419] px-5 py-2.5 rounded-none font-bold text-xs uppercase tracking-wider font-mono hover:bg-[#6ee7b7] transition-colors"
            data-testid="header-call-button"
          >
            <Phone className="w-4 h-4" />
            <span>Zadzwoń do nas</span>
          </a>
          <button
            className="md:hidden p-2 text-[#e8f0ec]"
            onClick={() => setOpen(!open)}
            aria-label="Menu"
            data-testid="mobile-menu-toggle"
          >
            {open ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>
      {open && (
        <div className="md:hidden border-t border-[#1d2f2b] bg-[#0b1311]" data-testid="mobile-menu">
          <div className="px-6 py-4 flex flex-col gap-4 text-xs font-mono uppercase tracking-widest text-[#8da59c]">
            {NAV.map((n) => (
              <a key={n.href} href={n.href} onClick={() => setOpen(false)} className="hover:text-[#34d399] transition-colors">
                {n.label}
              </a>
            ))}
            <a href="tel:+48123456789" className="text-[#34d399] font-bold" data-testid="mobile-call-button">
              Zadzwoń: 12 345 67 89
            </a>
          </div>
        </div>
      )}
    </header>
  );
};

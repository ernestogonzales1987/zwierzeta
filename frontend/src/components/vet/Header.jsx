import { useState } from "react";
import { Phone, Menu, X } from "lucide-react";
import { useLocation } from "react-router-dom";
import { useLanguage } from "@/i18n/LanguageContext";

const NAV_KEYS = [
  { href: "#uslugi", key: "uslugi" },
  { href: "#gdzie-boli", key: "gdzie-boli" },
  { href: "#trujace", key: "trujace" },
  { href: "#formularz", key: "formularz" },
  { href: "/leki", key: "leki" },
  { href: "#cennik", key: "cennik" },
  { href: "#zespol", key: "zespol" },
  { href: "#opinie", key: "opinie" },
];

export const Header = () => {
  const [open, setOpen] = useState(false);
  const { lang, setLang, t } = useLanguage();
  const { pathname } = useLocation();
  const anchor = (href) => (pathname !== "/" && href.startsWith("#") ? `/${href}` : href);

  const langBtn = (l) =>
    `px-2 py-1 text-[11px] font-mono uppercase tracking-wider transition-colors rounded-none ${
      lang === l ? "bg-[#0ea5e9] text-[#ffffff] font-bold" : "text-[#666666] hover:text-[#0ea5e9]"
    }`;

  return (
    <header className="bg-[#f7fcf9] text-[#111111] border-b border-[#cfe5d6] sticky top-0 z-40" data-testid="site-header">
      <div className="max-w-6xl mx-auto px-6 h-20 flex items-center justify-between">
        <nav aria-label="Nawigacja główna" className="flex items-center gap-4">
          <a href="#start" className="flex items-center gap-3" data-testid="brand-link">
            <svg className="w-8 h-8 text-[#f97316] flex-shrink-0" viewBox="0 0 32 32" fill="none">
              <path d="M16 3L28 15L16 27L4 15L16 3Z" stroke="currentColor" strokeWidth="2.5" strokeLinejoin="round" />
              <circle cx="16" cy="15" r="4" fill="currentColor" />
            </svg>
            <span className="text-xl font-bold tracking-tight uppercase font-display" data-testid="brand-name">CZTERY ŁAPY</span>
          </a>
          <div className="hidden lg:flex items-center gap-5 ml-6 text-xs font-mono uppercase tracking-widest text-[#666666]">
            {NAV_KEYS.map((n) => (
              <a key={n.href} href={anchor(n.href)} className="hover:text-[#f97316] transition-colors" data-testid={`nav-${n.href.slice(1)}`}>
                {t(`nav.${n.key}`)}
              </a>
            ))}
            <a href="/poradnik" className="hover:text-[#f97316] transition-colors" data-testid="nav-poradnik">
              {t("nav.poradnik")}
            </a>
          </div>
        </nav>
        <div className="flex items-center gap-3">
          <div className="hidden sm:flex items-center border border-[#b3d4bf]" data-testid="lang-switcher">
            <button onClick={() => setLang("pl")} className={langBtn("pl")} data-testid="lang-pl">PL</button>
            <button onClick={() => setLang("en")} className={langBtn("en")} data-testid="lang-en">EN</button>
          </div>
          <a
            href="tel:+48326457655"
            className="hidden sm:inline-flex items-center gap-2 bg-[#f97316] text-[#ffffff] px-5 py-2.5 rounded-none font-bold text-xs uppercase tracking-wider font-mono hover:bg-[#fb923c] transition-colors"
            data-testid="header-call-button"
          >
            <Phone className="w-4 h-4" />
            <span>{t("header.call")}</span>
          </a>
          <button
            className="lg:hidden p-2 text-[#111111]"
            onClick={() => setOpen(!open)}
            aria-label="Menu"
            data-testid="mobile-menu-toggle"
          >
            {open ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>
      {open && (
        <div className="lg:hidden border-t border-[#cfe5d6] bg-[#f7fcf9]" data-testid="mobile-menu">
          <div className="px-6 py-4 flex flex-col gap-4 text-xs font-mono uppercase tracking-widest text-[#666666]">
            {NAV_KEYS.map((n) => (
              <a key={n.href} href={anchor(n.href)} onClick={() => setOpen(false)} className="hover:text-[#f97316] transition-colors">
                {t(`nav.${n.key}`)}
              </a>
            ))}
            <a href="/poradnik" onClick={() => setOpen(false)} className="hover:text-[#f97316] transition-colors">
              {t("nav.poradnik")}
            </a>
            <div className="flex gap-2 border-t border-[#cfe5d6] pt-4">
              <button onClick={() => setLang("pl")} className={langBtn("pl")} data-testid="lang-pl-mobile">PL</button>
              <button onClick={() => setLang("en")} className={langBtn("en")} data-testid="lang-en-mobile">EN</button>
            </div>
            <a href="tel:+48326457655" className="text-[#f97316] font-bold" data-testid="mobile-call-button">
              {t("header.callMobile")}
            </a>
          </div>
        </div>
      )}
    </header>
  );
};

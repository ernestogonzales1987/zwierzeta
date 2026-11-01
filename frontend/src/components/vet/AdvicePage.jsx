import { useLanguage } from "@/i18n/LanguageContext";
import { ARTICLES } from "@/articlesData";
import { ArrowLeft, ExternalLink, BookOpen, Phone } from "lucide-react";

export const AdvicePage = () => {
  const { lang } = useLanguage();
  const pl = lang === "pl";

  return (
    <div className="dir-1 bg-[#e9f7ee] text-[#111111] antialiased min-h-screen font-sans selection:bg-[#0ea5e9] selection:text-[#ffffff]" data-testid="advice-page">
      <header className="bg-[#f7fcf9] border-b border-[#cfe5d6] sticky top-0 z-40">
        <div className="max-w-6xl mx-auto px-6 h-20 flex items-center justify-between">
          <a href="/" className="flex items-center gap-3" data-testid="advice-brand-link">
            <svg className="w-8 h-8 text-[#f97316] flex-shrink-0" viewBox="0 0 32 32" fill="none">
              <path d="M16 3L28 15L16 27L4 15L16 3Z" stroke="currentColor" strokeWidth="2.5" strokeLinejoin="round" />
              <circle cx="16" cy="15" r="4" fill="currentColor" />
            </svg>
            <span className="text-xl font-bold tracking-tight uppercase font-display">CZTERY ŁAPY</span>
          </a>
          <a
            href="/"
            className="inline-flex items-center gap-2 border border-[#b3d4bf] px-5 py-2.5 font-mono text-xs uppercase tracking-wider hover:border-[#f97316] hover:text-[#f97316] transition-colors"
            data-testid="advice-back-link"
          >
            <ArrowLeft className="w-4 h-4" />
            {pl ? "Wróć na stronę główną" : "Back to home page"}
          </a>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-6 py-24 md:py-32">
        <span className="text-xs font-mono uppercase tracking-widest text-[#f97316]">
          {pl ? "Poradniki do czytania" : "Reading guides"}
        </span>
        <h1 className="text-3xl sm:text-4xl md:text-5xl font-display uppercase tracking-tight mt-2 mb-6 text-balance" data-testid="advice-heading">
          {pl ? "Artykuły i poradniki" : "Articles and guides"}
        </h1>
        <p className="text-sm font-mono text-[#666666] max-w-lg mb-12 leading-relaxed">
          {pl
            ? "Wybrane przez nas artykuły o zdrowiu psów i kotów — od żywienia po pierwszą pomoc."
            : "Articles we recommend about dog and cat health — from nutrition to first aid."}
        </p>

        {ARTICLES.length === 0 ? (
          <div className="bg-[#f7fcf9] border border-dashed border-[#b3d4bf] p-10 text-center" data-testid="advice-empty">
            <BookOpen className="w-12 h-12 mx-auto mb-4 text-[#f97316]" />
            <h2 className="text-xl font-display uppercase tracking-wide mb-2">
              {pl ? "Wkrótce pojawią się pierwsze poradniki" : "First guides coming soon"}
            </h2>
            <p className="text-xs font-mono text-[#666666] max-w-md mx-auto">
              {pl
                ? "Przygotowujemy dla Was sprawdzone artykuły. Tymczasem — w razie wątpliwości zadzwoń: 32 645 76 55."
                : "We are preparing trusted articles for you. Meanwhile — if in doubt, call: 32 645 76 55."}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6" data-testid="advice-grid">
            {ARTICLES.map((a, i) => (
              <a
                key={i}
                href={a.url}
                target="_blank"
                rel="noopener noreferrer"
                className="bg-[#f7fcf9] border border-[#cfe5d6] p-6 flex flex-col hover:border-[#f97316] transition-colors group"
                data-testid={`advice-article-${i}`}
              >
                <div className="text-xs font-mono text-[#0ea5e9] uppercase tracking-widest mb-2">
                  {pl ? "Artykuł" : "Article"}
                </div>
                <h2 className="text-xl font-bold uppercase font-display mb-2 leading-tight group-hover:text-[#f97316] transition-colors">
                  {pl ? a.title : a.titleEn || a.title}
                </h2>
                <p className="text-xs text-[#444444] leading-relaxed mb-4 flex-1">
                  {pl ? a.desc : a.descEn || a.desc}
                </p>
                <span className="inline-flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-[#f97316] border-t border-[#ddf0e4] pt-3">
                  {pl ? "Czytaj dalej" : "Read more"}
                  <ExternalLink className="w-3.5 h-3.5" />
                </span>
              </a>
            ))}
          </div>
        )}

        <div className="mt-12">
          <a
            href="tel:+48326457655"
            className="inline-flex items-center gap-3 bg-[#f97316] text-[#ffffff] px-7 py-4 font-mono font-bold text-sm uppercase tracking-wider hover:bg-[#fb923c] transition-colors"
            data-testid="advice-call-button"
          >
            <Phone className="w-5 h-5" />
            {pl ? "Pytanie? Zadzwoń: 32 645 76 55" : "Question? Call: 32 645 76 55"}
          </a>
        </div>
      </main>
    </div>
  );
};

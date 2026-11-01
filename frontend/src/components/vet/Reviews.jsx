import { Star, ExternalLink } from "lucide-react";
import { useLanguage } from "@/i18n/LanguageContext";

export const Reviews = () => {
  const { t } = useLanguage();
  const reviews = t("reviews.items");

  return (
    <section id="opinie" className="bg-[#f7fcf9] text-[#111111] py-24 md:py-32 border-b border-[#cfe5d6]" data-testid="reviews-section">
      <div className="max-w-6xl mx-auto px-6">
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-14 gap-4">
          <div>
            <span className="text-xs font-mono uppercase tracking-widest text-[#f97316]">{t("reviews.eyebrow")}</span>
            <h2 className="text-3xl sm:text-4xl md:text-5xl font-display uppercase tracking-tight mt-2 text-balance">
              {t("reviews.title")}
            </h2>
          </div>
          <div className="flex items-center gap-2 font-mono text-sm" data-testid="google-rating">
            <Star className="w-4 h-4 text-[#f97316] fill-[#f97316]" />
            <span className="font-bold">4,8 / 5</span>
            <span className="text-[#666666]">{t("reviews.rating")}</span>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8" data-testid="reviews-grid">
          {reviews.map((r) => (
            <figure key={r.id} className="bg-[#e9f7ee] border border-[#cfe5d6] p-6 flex flex-col hover:border-[#f97316] transition-colors" data-testid={r.id}>
              <div className="flex gap-1 mb-4" aria-label={t("reviews.starsLabel")}>
                {[0, 1, 2, 3, 4].map((i) => (
                  <Star key={i} className="w-3.5 h-3.5 text-[#f97316] fill-[#f97316]" />
                ))}
              </div>
              <blockquote className="text-xs text-[#333333] leading-relaxed mb-4 flex-1">„{r.text}"</blockquote>
              <figcaption className="text-[10px] font-mono uppercase tracking-widest text-[#666666] border-t border-[#ddf0e4] pt-3">
                <span className="text-[#111111] font-bold">{r.author}</span> · {r.source}
              </figcaption>
            </figure>
          ))}
        </div>

        <div className="text-center">
          <a
            href="https://www.google.com/maps/search/?api=1&query=przychodnia+weterynaryjna+cztery+lapy+chrzanow"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 border border-[#b3d4bf] px-6 py-3 font-mono text-xs uppercase tracking-wider hover:border-[#f97316] hover:text-[#f97316] transition-colors"
            data-testid="reviews-google-link"
          >
            {t("reviews.googleLink")}
            <ExternalLink className="w-3.5 h-3.5" />
          </a>
        </div>
      </div>
    </section>
  );
};

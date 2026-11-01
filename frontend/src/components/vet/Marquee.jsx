import { useLanguage } from "@/i18n/LanguageContext";

export const Marquee = () => {
  const { t } = useLanguage();
  const items = t("marquee");

  return (
    <div className="bg-[#f7fcf9] text-[#666666] border-b border-[#cfe5d6] py-4 overflow-hidden" data-testid="services-marquee">
      <div className="mq text-xs font-mono uppercase tracking-[0.2em] font-semibold">
        {[0, 1].map((copy) => (
          <div key={copy} className="flex items-center gap-8 px-4">
            {items.map((item, i) => (
              <span key={i} className={item.accent ? "text-[#f97316]" : ""}>
                {item.text}
              </span>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
};

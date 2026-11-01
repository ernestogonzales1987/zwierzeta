import { useLanguage } from "@/i18n/LanguageContext";

const PriceList = ({ title, items, testId }) => (
  <div className="bg-[#e9f7ee] border border-[#cfe5d6] p-6 sm:p-8" data-testid={testId}>
    <h3 className="text-lg font-bold font-mono uppercase tracking-wider text-[#f97316] border-b border-[#cfe5d6] pb-3 mb-6">
      {title}
    </h3>
    <ul className="space-y-4 text-sm font-mono">
      {items.map((item, i) => (
        <li
          key={item.name}
          className={`flex justify-between items-center gap-4 ${i < items.length - 1 ? "border-b border-[#ddf0e4] pb-3" : ""}`}
        >
          <span className="text-[#333333]">{item.name}</span>
          <span className="font-bold text-[#111111] tabular-nums whitespace-nowrap">{item.price}</span>
        </li>
      ))}
    </ul>
  </div>
);

export const Pricing = () => {
  const { t } = useLanguage();

  return (
    <section id="cennik" className="bg-[#f7fcf9] text-[#111111] py-24 md:py-32 border-b border-[#cfe5d6]" data-testid="pricing-section">
      <div className="max-w-6xl mx-auto px-6">
        <div className="mb-14">
          <span className="text-xs font-mono uppercase tracking-widest text-[#f97316]">{t("pricing.eyebrow")}</span>
          <h2 className="text-3xl sm:text-4xl md:text-5xl font-display uppercase tracking-tight mt-2 text-balance">
            {t("pricing.title")}
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <PriceList title={t("pricing.primaryTitle")} items={t("pricing.primary")} testId="price-list-primary" />
          <PriceList title={t("pricing.secondaryTitle")} items={t("pricing.secondary")} testId="price-list-secondary" />
        </div>
      </div>
    </section>
  );
};

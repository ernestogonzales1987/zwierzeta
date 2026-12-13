import { useLanguage } from "@/i18n/LanguageContext";
import { useState, useEffect } from "react";
import axios from "axios";

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

const PriceList = ({ title, items, testId }) => (
  <div className="bg-[#e9f7ee] border border-[#cfe5d6] p-6 sm:p-8" data-testid={testId}>
    <h3 className="text-lg font-bold font-mono uppercase tracking-wider text-[#f97316] border-b border-[#cfe5d6] pb-3 mb-6">
      {title}
    </h3>
    <ul className="space-y-4 text-sm font-mono">
      {items.map((item, i) => (
        <li
          key={item.id || item.name}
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
  const { t, lang } = useLanguage();
  const [categories, setCategories] = useState([
    { id: "primary", name: t("pricing.primaryTitle"), nameEn: "", items: t("pricing.primary") },
    { id: "secondary", name: t("pricing.secondaryTitle"), nameEn: "", items: t("pricing.secondary") },
  ]);

  useEffect(() => {
    axios.get(`${API}/content/pricing`)
      .then(({ data }) => {
        if (data.categories?.length) {
          setCategories(data.categories.filter((c) => c.items?.length));
        }
      })
      .catch(() => {});
  }, []);

  return (
    <section id="cennik" className="bg-[#f7fcf9] text-[#111111] py-12 md:py-16 border-b border-[#cfe5d6]" data-testid="pricing-section">
      <div className="max-w-6xl mx-auto px-6">
        <div className="mb-14">
          <span className="text-xs font-mono uppercase tracking-widest text-[#f97316]">{t("pricing.eyebrow")}</span>
          <h2 className="text-3xl sm:text-4xl md:text-5xl font-display uppercase tracking-tight mt-2 text-balance">
            {t("pricing.title")}
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {categories.map((cat) => (
            <PriceList
              key={cat.id}
              title={lang === "en" && cat.nameEn ? cat.nameEn : cat.name}
              items={cat.items}
              testId={`price-list-${cat.id}`}
            />
          ))}
        </div>
      </div>
    </section>
  );
};

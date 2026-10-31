const PRIMARY = [
  { name: "Konsultacja internistyczna", price: "90 zł" },
  { name: "Wizyta kontrolna (w trakcie leczenia)", price: "45 zł" },
  { name: "Szczepienie psa / kota", price: "70 zł" },
  { name: "Elektroniczne znakowanie (czip)", price: "160 zł" },
  { name: "Czip z pomiarem temperatury", price: "190 zł" },
];

const SECONDARY = [
  { name: "Badanie USG całej jamy brzusznej", price: "160 zł" },
  { name: "Badanie USG skupione na 1 organie", price: "80 zł" },
  { name: "Sanacja zębów", price: "od 362 zł" },
  { name: "Kastracja kota", price: "285 zł" },
  { name: "Sterylizacja kotki", price: "405 zł" },
  { name: "Kastracja psa", price: "cena zależna od wagi" },
  { name: "Sterylizacja suki", price: "cena zależna od wagi" },
];

const PriceList = ({ title, items, testId }) => (
  <div className="bg-[#0f1917] border border-[#1d2f2b] p-6 sm:p-8" data-testid={testId}>
    <h3 className="text-lg font-bold font-mono uppercase tracking-wider text-[#34d399] border-b border-[#1d2f2b] pb-3 mb-6">
      {title}
    </h3>
    <ul className="space-y-4 text-sm font-mono">
      {items.map((item, i) => (
        <li
          key={item.name}
          className={`flex justify-between items-center gap-4 ${i < items.length - 1 ? "border-b border-[#182824] pb-3" : ""}`}
        >
          <span className="text-[#cfded7]">{item.name}</span>
          <span className="font-bold text-[#e8f0ec] tabular-nums whitespace-nowrap">{item.price}</span>
        </li>
      ))}
    </ul>
  </div>
);

export const Pricing = () => {
  return (
    <section id="cennik" className="bg-[#0b1311] text-[#e8f0ec] py-24 md:py-32 border-b border-[#1d2f2b]" data-testid="pricing-section">
      <div className="max-w-6xl mx-auto px-6">
        <div className="mb-14">
          <span className="text-xs font-mono uppercase tracking-widest text-[#34d399]">Transparentne stawki</span>
          <h2 className="text-3xl sm:text-4xl md:text-5xl font-display uppercase tracking-tight mt-2 text-balance">
            Przejrzysty Cennik Usług
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <PriceList title="Wizyty i Konsultacje" items={PRIMARY} testId="price-list-primary" />
          <PriceList title="Diagnostyka i Zabiegi" items={SECONDARY} testId="price-list-secondary" />
        </div>
      </div>
    </section>
  );
};

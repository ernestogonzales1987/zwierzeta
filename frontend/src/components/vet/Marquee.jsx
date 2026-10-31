const ITEMS = [
  { text: "✦ DIAGNOSTYKA USG/RTG", accent: true },
  { text: "•", accent: false },
  { text: "SZCZEPIENIA I PROFILAKTYKA", accent: false },
  { text: "•", accent: false },
  { text: "✦ CHIRURGIA MIĘKKA", accent: true },
  { text: "•", accent: false },
  { text: "STOMATOLOGIA ZWIERZĄT", accent: false },
  { text: "•", accent: false },
  { text: "✦ BADANIA KRWI NA MIEJSCU", accent: true },
  { text: "•", accent: false },
];

export const Marquee = () => {
  return (
    <div className="bg-[#f7fcf9] text-[#666666] border-b border-[#cfe5d6] py-4 overflow-hidden" data-testid="services-marquee">
      <div className="mq text-xs font-mono uppercase tracking-[0.2em] font-semibold">
        {[0, 1].map((copy) => (
          <div key={copy} className="flex items-center gap-8 px-4">
            {ITEMS.map((item, i) => (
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

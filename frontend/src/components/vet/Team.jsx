import { useLanguage } from "@/i18n/LanguageContext";
import { useState, useEffect } from "react";
import axios from "axios";

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

const IMGS = {
  "team-sylwia": {
    src: "https://customer-assets-agu9un31.emergentagent.net/job_zwierzeta--3ihgn1mz/artifacts/e8a61ebc1dbc74b2_lekarz%20kobieta.jpg",
    alt: "lek. wet. Sylwia Borycka",
  },
  "team-magdalena": {
    src: "https://customer-assets-agu9un31.emergentagent.net/job_zwierzeta--3ihgn1mz/artifacts/e8a61ebc1dbc74b2_lekarz%20kobieta.jpg",
    alt: "lek. wet. Magdalena Pabis-Rakiel",
  },
  "team-pawel": {
    src: "https://customer-assets-agu9un31.emergentagent.net/job_zwierzeta--3ihgn1mz/artifacts/fc593067d1722e9f_lekarz%20mezczyzna.jpg",
    alt: "lek. wet. Paweł Nowotarski",
  },
};

export const Team = () => {
  const { t } = useLanguage();
  const [members, setMembers] = useState(t("team.members"));

  useEffect(() => {
    axios.get(`${API}/content/team`)
      .then(({ data }) => { if (data.members?.length) setMembers(data.members); })
      .catch(() => {});
  }, []);

  return (
    <section id="zespol" className="bg-[#e9f7ee] text-[#111111] py-12 md:py-16 border-b border-[#cfe5d6]" data-testid="team-section">
      <div className="max-w-6xl mx-auto px-6">
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-16 gap-4">
          <div>
            <span className="text-xs font-mono uppercase tracking-widest text-[#f97316]">{t("team.eyebrow")}</span>
            <h2 className="text-3xl sm:text-4xl md:text-5xl font-display uppercase tracking-tight mt-2 text-balance">{t("team.title")}</h2>
          </div>
          <p className="text-sm font-mono text-[#666666] max-w-xs">{t("team.side")}</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {members.map((m) => (
            <div
              key={m.id}
              className="bg-[#f7fcf9] border border-[#cfe5d6] p-6 flex flex-col sm:flex-row gap-6 items-center sm:items-start"
              data-testid={m.id}
            >
              <figure className="w-36 h-44 flex-shrink-0 bg-[#f7fcf9] border border-[#cfe5d6] relative overflow-hidden">
                <img src={IMGS[m.id]?.src} alt={IMGS[m.id]?.alt || m.name} className="absolute inset-0 w-full h-full object-contain p-4" />
                <figcaption className="absolute bottom-0 left-0 right-0 p-2 text-[9px] font-mono uppercase text-[#0284c7] bg-[#e2f3e8]/90 text-center">
                  {t("team.figcaption")}
                </figcaption>
              </figure>
              <div>
                <div className="text-xs font-mono text-[#f97316] uppercase mb-1">{m.spec}</div>
                <h3 className="text-xl font-bold uppercase font-display mb-2">{m.name}</h3>
                <p className="text-xs text-[#444444] leading-relaxed">{m.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

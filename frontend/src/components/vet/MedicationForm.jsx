import { useState } from "react";
import axios from "axios";
import { Pill, Send, CheckCircle } from "lucide-react";
import { useLanguage } from "@/i18n/LanguageContext";

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

export const MedicationForm = () => {
  const { t } = useLanguage();
  const [ownerName, setOwnerName] = useState("");
  const [petName, setPetName] = useState("");
  const [needs, setNeeds] = useState("");
  const [status, setStatus] = useState("idle"); // idle | sending | success | error

  const handleSubmit = async (e) => {
    e.preventDefault();
    setStatus("sending");
    try {
      const fd = new FormData();
      fd.append("owner_name", ownerName);
      fd.append("pet_name", petName);
      fd.append("needs", needs);
      await axios.post(`${API}/medication-order`, fd);
      setStatus("success");
    } catch {
      setStatus("error");
    }
  };

  const inputCls =
    "w-full bg-[#f7fcf9] border border-[#b3d4bf] text-[#111111] font-mono text-sm px-4 py-3.5 placeholder:text-[#666666] focus:outline-none focus:border-[#f97316] transition-colors rounded-none";

  return (
    <section id="leki" className="bg-[#e9f7ee] text-[#111111] py-24 md:py-32 border-b border-[#cfe5d6]" data-testid="med-form-section">
      <div className="max-w-6xl mx-auto px-6 grid grid-cols-1 lg:grid-cols-12 gap-12">
        <div className="lg:col-span-5">
          <span className="text-xs font-mono uppercase tracking-widest text-[#f97316]">{t("medForm.eyebrow")}</span>
          <h2 className="text-3xl sm:text-4xl md:text-5xl font-display uppercase tracking-tight mt-2 mb-6 text-balance" data-testid="med-form-heading">
            {t("medForm.title")}
          </h2>
          <p className="text-sm font-mono text-[#666666] max-w-md leading-relaxed">{t("medForm.side")}</p>
        </div>

        <div className="lg:col-span-7 bg-[#f7fcf9] border border-[#cfe5d6] p-6 sm:p-8">
          {status === "success" ? (
            <div className="text-center py-10" data-testid="med-form-success">
              <CheckCircle className="w-12 h-12 mx-auto mb-4 text-[#f97316]" />
              <h3 className="text-xl font-display uppercase tracking-wide mb-2">{t("medForm.successTitle")}</h3>
              <p className="text-xs font-mono text-[#666666] max-w-md mx-auto">
                {t("medForm.successText")}{" "}
                <a href="tel:+48326457655" className="text-[#f97316] font-bold">32 645 76 55</a>
              </p>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4" data-testid="med-form">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="med-owner" className="block text-[11px] font-mono uppercase tracking-widest text-[#666666] mb-1.5">
                    {t("medForm.ownerLabel")}
                  </label>
                  <input
                    id="med-owner"
                    type="text"
                    required
                    value={ownerName}
                    onChange={(e) => setOwnerName(e.target.value)}
                    placeholder={t("medForm.ownerPlaceholder")}
                    className={inputCls}
                    data-testid="med-form-owner"
                  />
                </div>
                <div>
                  <label htmlFor="med-pet" className="block text-[11px] font-mono uppercase tracking-widest text-[#666666] mb-1.5">
                    {t("medForm.petLabel")}
                  </label>
                  <input
                    id="med-pet"
                    type="text"
                    required
                    value={petName}
                    onChange={(e) => setPetName(e.target.value)}
                    placeholder={t("medForm.petPlaceholder")}
                    className={inputCls}
                    data-testid="med-form-pet"
                  />
                </div>
              </div>
              <div>
                <label htmlFor="med-needs" className="block text-[11px] font-mono uppercase tracking-widest text-[#666666] mb-1.5">
                  {t("medForm.needsLabel")}
                </label>
                <textarea
                  id="med-needs"
                  rows={5}
                  required
                  value={needs}
                  onChange={(e) => setNeeds(e.target.value)}
                  placeholder={t("medForm.needsPlaceholder")}
                  className={`${inputCls} resize-y`}
                  data-testid="med-form-needs"
                />
              </div>
              {status === "error" && (
                <p className="text-xs font-mono text-[#dc2626]" data-testid="med-form-error">
                  {t("medForm.error")}
                </p>
              )}
              <button
                type="submit"
                disabled={status === "sending"}
                className="inline-flex items-center justify-center gap-3 bg-[#f97316] text-[#ffffff] px-8 py-4 font-mono font-bold text-sm uppercase tracking-wider hover:bg-[#fb923c] transition-colors disabled:opacity-60"
                data-testid="med-form-submit"
              >
                <Pill className="w-4 h-4" />
                {status === "sending" ? t("medForm.sending") : t("medForm.submit")}
              </button>
            </form>
          )}
        </div>
      </div>
    </section>
  );
};

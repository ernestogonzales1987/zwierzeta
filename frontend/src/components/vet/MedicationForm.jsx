import { useState } from "react";
import axios from "axios";
import { Pill, Send, CheckCircle, Plus, X, HelpCircle } from "lucide-react";
import { useLanguage } from "@/i18n/LanguageContext";
import { getVisitorGeo } from "@/utils/geo";
import { Header } from "@/components/vet/Header";
import { Footer } from "@/components/vet/Footer";

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

const SUGGESTED_MEDS = [
  { name: "Amylcativ Max blister", dose: "" },
  { name: "Apelka", dose: "" },
  { name: "Cardisure", dose: "1,25" },
  { name: "Cardisure", dose: "2,5" },
  { name: "Cardisure", dose: "5" },
  { name: "Cardisure", dose: "10" },
  { name: "Carobin Pet Forte tabletka", dose: "" },
  { name: "Diadog", dose: "" },
  { name: "Flora Balance blister", dose: "" },
  { name: "Forthyron", dose: "200" },
  { name: "Forthyron", dose: "400" },
  { name: "Forthyron", dose: "600" },
  { name: "Forthyron", dose: "800" },
];

const FieldHint = ({ text }) => (
  <span className="relative inline-flex align-middle group ml-1.5">
    <HelpCircle className="w-3.5 h-3.5 text-[#666666] cursor-help" aria-hidden="true" />
    <span
      role="tooltip"
      className="pointer-events-none absolute left-1/2 -translate-x-1/2 bottom-full mb-2 w-56 bg-[#111111] text-[#ffffff] text-[11px] font-mono normal-case tracking-normal leading-relaxed px-3 py-2 opacity-0 group-hover:opacity-100 group-focus-within:opacity-100 transition-opacity z-20"
    >
      {text}
    </span>
  </span>
);

// Czerwony dymek walidacyjny pojawiający się NAD polem
const FieldError = ({ text, testId }) =>
  text ? (
    <div className="relative mb-2" data-testid={testId}>
      <div className="bg-[#dc2626] text-[#ffffff] text-[11px] font-mono leading-relaxed px-3 py-2">
        {text}
      </div>
      <div
        className="absolute left-6 top-full w-0 h-0 border-l-[6px] border-r-[6px] border-t-[6px] border-l-transparent border-r-transparent border-t-[#dc2626]"
        aria-hidden="true"
      />
    </div>
  ) : null;

export const MedicationForm = () => {
  const { t } = useLanguage();
  const [ownerName, setOwnerName] = useState("");
  const [phone, setPhone] = useState("");
  const [petName, setPetName] = useState("");
  const [errors, setErrors] = useState({ owner: "", phone: "", pet: "" });
  const [meds, setMeds] = useState([{ name: "", dose: "", quantity: "" }]);
  const [status, setStatus] = useState("idle");

  const addMedRow = () => {
    setMeds([...meds, { name: "", dose: "", quantity: "" }]);
  };

  const removeMedRow = (index) => {
    if (meds.length > 1) {
      setMeds(meds.filter((_, i) => i !== index));
    }
  };

  const updateMed = (index, field, value) => {
    const updated = [...meds];
    updated[index][field] = value;
    setMeds(updated);
  };

  // Telefon ma mieć dokładnie 9 cyfr (opcjonalnie przed nim +48)
  const validateMobile = (value) => {
    const digits = value.replace(/[\s-]/g, "").replace(/^\+48/, "");
    return /^[4-8]\d{8}$/.test(digits);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const newErrors = {
      owner: ownerName.trim().length >= 2 ? "" : t("medForm.ownerError"),
      phone: validateMobile(phone) ? "" : t("medForm.phoneError"),
      pet: petName.trim() ? "" : t("medForm.petError"),
    };
    setErrors(newErrors);
    if (newErrors.owner || newErrors.phone || newErrors.pet) {
      return;
    }
    // Wciągnij ewentualny lek wpisany w polu "Inny lek", ale jeszcze nie dodany
    const customInput = document.getElementById("custom-med");
    const pendingCustom = customInput?.value.trim();
    const effectiveMeds = pendingCustom
      ? [...meds.filter((m) => m.name.trim()), { name: pendingCustom, dose: "", quantity: "" }]
      : meds.filter((m) => m.name.trim());

    if (effectiveMeds.length === 0) {
      setStatus("empty");
      return;
    }
    setStatus("sending");
    try {
      const medsText = effectiveMeds
        .map((m) => `${m.name} ${m.dose ? m.dose + "mg " : ""}— ${m.quantity || "?"} blistrów`)
        .join("\n");
      const fd = new FormData();
      fd.append("owner_name", ownerName);
      fd.append("phone", phone);
      fd.append("pet_name", petName);
      fd.append("needs", medsText);
      const geo = await getVisitorGeo();
      fd.append("city", geo.city);
      fd.append("country", geo.country);
      await axios.post(`${API}/medication-order`, fd);
      setStatus("success");
    } catch (err) {
      console.error(err.response?.data || err);
      setStatus("error");
    }
  };

  const inputCls =
    "w-full bg-[#f7fcf9] border border-[#b3d4bf] text-[#111111] font-mono text-sm px-4 py-3.5 placeholder:text-[#666666] focus:outline-none focus:border-[#f97316] transition-colors rounded-none";
  const rowCls =
    "bg-[#f7fcf9] border border-[#b3d4bf] text-[#111111] font-mono text-sm px-4 py-3.5 placeholder:text-[#666666] focus:outline-none focus:border-[#f97316] transition-colors rounded-none";

  return (
    <div className="dir-1 bg-[#e9f7ee] text-[#111111] antialiased min-h-screen font-sans selection:bg-[#0ea5e9] selection:text-[#ffffff]">
      <Header />
      <main className="py-12 md:py-16" data-testid="med-form-page">
        <div className="max-w-4xl mx-auto px-6">
          <div className="mb-12">
            <span className="text-xs font-mono uppercase tracking-widest text-[#f97316]">{t("medForm.eyebrow")}</span>
            <h1 className="text-3xl sm:text-4xl md:text-5xl font-display uppercase tracking-tight mt-2 mb-6 text-balance" data-testid="med-form-heading">
              {t("medForm.title")}
            </h1>
            <p className="text-sm font-mono text-[#666666] max-w-2xl leading-relaxed">{t("medForm.side")}</p>
          </div>

          {status === "success" ? (
            <div className="bg-[#f7fcf9] border border-[#cfe5d6] p-10 text-center" data-testid="med-form-success">
              <CheckCircle className="w-12 h-12 mx-auto mb-4 text-[#f97316]" />
              <h3 className="text-xl font-display uppercase tracking-wide mb-2">{t("medForm.successTitle")}</h3>
              <p className="text-xs font-mono text-[#666666] max-w-md mx-auto">
                {t("medForm.successText")}{" "}
                <a href="tel:+48326457655" className="text-[#f97316] font-bold">32 645 76 55</a>
              </p>
            </div>
          ) : (
            <form onSubmit={handleSubmit} noValidate className="bg-[#f7fcf9] border border-[#cfe5d6] p-6 sm:p-8 space-y-6" data-testid="med-form">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <FieldError text={errors.owner} testId="med-form-owner-error" />
                  <label htmlFor="med-owner" className="block text-[11px] font-mono uppercase tracking-widest text-[#666666] mb-1.5">
                    {t("medForm.ownerLabel")}
                    <FieldHint text={t("medForm.ownerHint")} />
                  </label>
                  <input
                    id="med-owner"
                    type="text"
                    value={ownerName}
                    onChange={(e) => {
                      setOwnerName(e.target.value);
                      if (errors.owner) setErrors((prev) => ({ ...prev, owner: "" }));
                    }}
                    placeholder={t("medForm.ownerPlaceholder")}
                    className={`${inputCls} ${errors.owner ? "border-[#dc2626]" : ""}`}
                    data-testid="med-form-owner"
                    aria-invalid={!!errors.owner}
                  />
                </div>
                <div>
                  <FieldError text={errors.phone} testId="med-form-phone-error" />
                  <label htmlFor="med-phone" className="block text-[11px] font-mono uppercase tracking-widest text-[#666666] mb-1.5">
                    {t("medForm.phoneLabel")}
                    <FieldHint text={t("medForm.phoneHint")} />
                  </label>
                  <input
                    id="med-phone"
                    type="tel"
                    value={phone}
                    onChange={(e) => {
                      setPhone(e.target.value);
                      if (errors.phone) setErrors((prev) => ({ ...prev, phone: "" }));
                    }}
                    onBlur={() => {
                      if (phone && !validateMobile(phone)) {
                        setErrors((prev) => ({ ...prev, phone: t("medForm.phoneError") }));
                      }
                    }}
                    placeholder={t("medForm.phonePlaceholder")}
                    className={`${inputCls} ${errors.phone ? "border-[#dc2626]" : ""}`}
                    data-testid="med-form-phone"
                    aria-invalid={!!errors.phone}
                  />
                </div>
                <div>
                  <FieldError text={errors.pet} testId="med-form-pet-error" />
                  <label htmlFor="med-pet" className="block text-[11px] font-mono uppercase tracking-widest text-[#666666] mb-1.5">
                    {t("medForm.petLabel")}
                    <FieldHint text={t("medForm.petHint")} />
                  </label>
                  <input
                    id="med-pet"
                    type="text"
                    value={petName}
                    onChange={(e) => {
                      setPetName(e.target.value);
                      if (errors.pet) setErrors((prev) => ({ ...prev, pet: "" }));
                    }}
                    placeholder={t("medForm.petPlaceholder")}
                    className={`${inputCls} ${errors.pet ? "border-[#dc2626]" : ""}`}
                    data-testid="med-form-pet"
                    aria-invalid={!!errors.pet}
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-mono uppercase tracking-widest text-[#666666] mb-3">
                  {t("medForm.suggestedLabel")}
                </label>
                <div className="flex flex-wrap gap-2 mb-4">
                  {SUGGESTED_MEDS.map((med) => {
                    const label = med.dose ? `${med.name} ${med.dose}mg` : med.name;
                    return (
                      <button
                        key={label}
                        type="button"
                        onClick={() => {
                          const firstEmpty = meds.findIndex((m) => !m.name.trim());
                          if (firstEmpty !== -1) {
                            updateMed(firstEmpty, "name", med.name);
                            if (med.dose) updateMed(firstEmpty, "dose", med.dose);
                          } else {
                            setMeds([...meds, { name: med.name, dose: med.dose, quantity: "" }]);
                          }
                        }}
                        className="px-3 py-1.5 border border-[#b3d4bf] text-xs font-mono hover:border-[#f97316] hover:text-[#f97316] transition-colors rounded-none"
                        data-testid={`med-suggestion-${label.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`}
                      >
                        {label}
                      </button>
                    );
                  })}
                </div>

                <div className="mb-6">
                  <label htmlFor="custom-med" className="block text-[11px] font-mono uppercase tracking-widest text-[#666666] mb-1.5">
                    {t("medForm.customLabel")}
                  </label>
                  <div className="flex gap-2">
                    <input
                      id="custom-med"
                      type="text"
                      placeholder={t("medForm.customPlaceholder")}
                      className={inputCls}
                      data-testid="med-custom-name"
                      onKeyDown={(e) => {
                        if (e.key === "Enter") {
                          e.preventDefault();
                          const val = e.target.value.trim();
                          if (val) {
                            const firstEmpty = meds.findIndex((m) => !m.name.trim());
                            if (firstEmpty !== -1) {
                              updateMed(firstEmpty, "name", val);
                            } else {
                              setMeds([...meds, { name: val, dose: "", quantity: "" }]);
                            }
                            e.target.value = "";
                          }
                        }
                      }}
                    />
                    <button
                      type="button"
                      onClick={() => {
                        const input = document.getElementById("custom-med");
                        const val = input.value.trim();
                        if (val) {
                          const firstEmpty = meds.findIndex((m) => !m.name.trim());
                          if (firstEmpty !== -1) {
                            updateMed(firstEmpty, "name", val);
                          } else {
                            setMeds([...meds, { name: val, dose: "", quantity: "" }]);
                          }
                          input.value = "";
                        }
                      }}
                      className="px-4 py-2.5 border border-[#b3d4bf] font-mono text-xs uppercase tracking-wider hover:border-[#f97316] hover:text-[#f97316] transition-colors"
                      data-testid="med-custom-add"
                    >
                      {t("medForm.customAdd")}
                    </button>
                  </div>
                </div>

                <label className="block text-[11px] font-mono uppercase tracking-widest text-[#666666] mb-3">
                  {t("medForm.orderLabel")}
                  <FieldHint text={t("medForm.orderHint")} />
                </label>
                <div className="space-y-3">
                  <div className="flex gap-3 text-[10px] font-mono uppercase tracking-widest text-[#666666]" data-testid="med-columns-header">
                    <span className="flex-1">{t("medForm.colName")}</span>
                    <span className="w-24">{t("medForm.colDose")}</span>
                    <span className="w-1/5 text-right">{t("medForm.colQuantity")}</span>
                    {meds.length > 1 && <span className="w-10 flex-shrink-0"></span>}
                  </div>
                  {meds.map((med, index) => (
                    <div key={index} className="flex gap-3 items-start">
                      <input
                        type="text"
                        value={med.name}
                        onChange={(e) => updateMed(index, "name", e.target.value)}
                        placeholder={t("medForm.colName")}
                        className={`${rowCls} flex-1 min-w-0`}
                        data-testid={`med-name-${index}`}
                      />
                      <input
                        type="text"
                        value={med.dose}
                        onChange={(e) => updateMed(index, "dose", e.target.value)}
                        placeholder={t("medForm.colDose")}
                        className={`${rowCls} w-24 flex-shrink-0`}
                        data-testid={`med-dose-${index}`}
                      />
                      <input
                        type="text"
                        value={med.quantity}
                        onChange={(e) => updateMed(index, "quantity", e.target.value)}
                        placeholder={t("medForm.colQuantity")}
                        className={`${rowCls} w-1/5 text-right flex-shrink-0`}
                        data-testid={`med-quantity-${index}`}
                      />
                      {meds.length > 1 && (
                        <button
                          type="button"
                          onClick={() => removeMedRow(index)}
                          className="p-3 border border-[#dc2626] text-[#dc2626] hover:bg-[#dc2626] hover:text-[#ffffff] transition-colors"
                          data-testid={`med-remove-${index}`}
                          aria-label={t("medForm.removeLabel")}
                        >
                          <X className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  ))}
                </div>
                <button
                  type="button"
                  onClick={addMedRow}
                  className="mt-3 inline-flex items-center gap-2 border-2 border-dashed border-[#b3d4bf] px-4 py-2 font-mono text-xs uppercase tracking-wider hover:border-[#f97316] hover:text-[#f97316] transition-colors"
                  data-testid="med-add-row"
                >
                  <Plus className="w-4 h-4" />
                  {t("medForm.addRow")}
                </button>
              </div>

              {status === "empty" && (
                <p className="text-xs font-mono text-[#d97706]" data-testid="med-form-empty">
                  {t("medForm.emptyError")}
                </p>
              )}
              {status === "error" && (
                <p className="text-xs font-mono text-[#dc2626]" data-testid="med-form-error">
                  {t("medForm.error")}
                </p>
              )}
              <button
                type="submit"
                disabled={status === "sending"}
                className="w-full inline-flex items-center justify-center gap-3 bg-[#f97316] text-[#ffffff] px-8 py-4 font-mono font-bold text-sm uppercase tracking-wider hover:bg-[#fb923c] transition-colors disabled:opacity-60"
                data-testid="med-form-submit"
              >
                <Pill className="w-4 h-4" />
                {status === "sending" ? t("medForm.sending") : t("medForm.submit")}
              </button>
            </form>
          )}
        </div>
      </main>
      <Footer />
    </div>
  );
};

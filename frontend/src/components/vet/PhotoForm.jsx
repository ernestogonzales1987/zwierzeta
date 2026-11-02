import { useRef, useState } from "react";
import axios from "axios";
import { Camera, Send, CheckCircle, HelpCircle } from "lucide-react";
import { useLanguage } from "@/i18n/LanguageContext";

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

// Zmniejsza zdjęcie z telefonu przed wysyłką (max 1600px, JPEG) — duże pliki z aparatu
// nie przechodzą przez limity serwera, a HEIC z iPhone zamienia się na JPG.
const resizeImage = (file) =>
  new Promise((resolve) => {
    const img = new Image();
    const url = URL.createObjectURL(file);
    img.onload = () => {
      URL.revokeObjectURL(url);
      const max = 1600;
      if (img.width <= max && img.height <= max && file.size < 2 * 1024 * 1024 && file.type === "image/jpeg") {
        return resolve(file);
      }
      const scale = Math.min(1, max / Math.max(img.width, img.height));
      const w = Math.round(img.width * scale);
      const h = Math.round(img.height * scale);
      const canvas = document.createElement("canvas");
      canvas.width = w;
      canvas.height = h;
      canvas.getContext("2d").drawImage(img, 0, 0, w, h);
      canvas.toBlob(
        (blob) => {
          if (!blob) return resolve(file);
          resolve(new File([blob], file.name.replace(/\.\w+$/, "") + ".jpg", { type: "image/jpeg" }));
        },
        "image/jpeg",
        0.85
      );
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      resolve(file);
    };
    img.src = url;
  });

export const PhotoForm = () => {
  const { t } = useLanguage();
  const [ownerName, setOwnerName] = useState("");
  const [petName, setPetName] = useState("");
  const [notes, setNotes] = useState("");
  const [photo, setPhoto] = useState(null);
  const [status, setStatus] = useState("idle"); // idle | sending | success | error
  const [errorMsg, setErrorMsg] = useState("");
  const fileRef = useRef(null);

  const handlePhotoChange = async (e) => {
    const file = e.target.files?.[0] || null;
    setErrorMsg("");
    if (file) {
      if (!file.type.startsWith("image/")) {
        setStatus("error");
        setErrorMsg("Dozwolone są tylko zdjęcia (JPG, PNG, WEBP, HEIC).");
        e.target.value = "";
        setPhoto(null);
        return;
      }
      setStatus("sending");
      const resized = await resizeImage(file);
      setStatus("idle");
      if (resized.size > 15 * 1024 * 1024) {
        setStatus("error");
        setErrorMsg("Zdjęcie jest za duże (maks. 15 MB). Zmniejsz je albo zrób screena.");
        e.target.value = "";
        setPhoto(null);
        return;
      }
      setPhoto(resized);
      return;
    }
    setPhoto(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setStatus("sending");
    setErrorMsg("");
    try {
      const fd = new FormData();
      fd.append("owner_name", ownerName);
      fd.append("pet_name", petName);
      fd.append("notes", notes);
      if (photo) fd.append("photo", photo);
      await axios.post(`${API}/consultation`, fd);
      setStatus("success");
    } catch (err) {
      const detail = err.response?.data?.detail;
      setErrorMsg(typeof detail === "string" ? detail : "");
      setStatus("error");
    }
  };

  const inputCls =
    "w-full bg-[#f7fcf9] border border-[#b3d4bf] text-[#111111] font-mono text-sm px-4 py-3.5 placeholder:text-[#666666] focus:outline-none focus:border-[#f97316] transition-colors rounded-none";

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

  return (
    <section id="formularz" className="bg-[#f7fcf9] text-[#111111] py-12 md:py-16 border-b border-[#cfe5d6]" data-testid="photo-form-section">
      <div className="max-w-6xl mx-auto px-6 grid grid-cols-1 lg:grid-cols-12 gap-12">
        <div className="lg:col-span-5">
          <span className="text-xs font-mono uppercase tracking-widest text-[#f97316]">{t("photoForm.eyebrow")}</span>
          <h2 className="text-3xl sm:text-4xl md:text-5xl font-display uppercase tracking-tight mt-2 mb-6 text-balance" data-testid="photo-form-heading">
            {t("photoForm.title")}
          </h2>
          <p className="text-sm font-mono text-[#666666] max-w-md leading-relaxed">{t("photoForm.side")}</p>
        </div>

        <div className="lg:col-span-7 bg-[#e9f7ee] border border-[#cfe5d6] p-6 sm:p-8">
          {status === "success" ? (
            <div className="text-center py-10" data-testid="photo-form-success">
              <CheckCircle className="w-12 h-12 mx-auto mb-4 text-[#f97316]" />
              <h3 className="text-xl font-display uppercase tracking-wide mb-2">{t("photoForm.successTitle")}</h3>
              <p className="text-xs font-mono text-[#666666] max-w-md mx-auto">
                {t("photoForm.successText")}{" "}
                <a href="tel:+48326457655" className="text-[#f97316] font-bold">32 645 76 55</a>
              </p>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4" data-testid="photo-form">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="owner-name" className="block text-[11px] font-mono uppercase tracking-widest text-[#666666] mb-1.5">
                    {t("photoForm.ownerLabel")}
                    <FieldHint text={t("photoForm.ownerHint")} />
                  </label>
                  <input
                    id="owner-name"
                    type="text"
                    required
                    value={ownerName}
                    onChange={(e) => setOwnerName(e.target.value)}
                    placeholder={t("photoForm.ownerPlaceholder")}
                    className={inputCls}
                    data-testid="photo-form-owner"
                  />
                </div>
                <div>
                  <label htmlFor="pet-name" className="block text-[11px] font-mono uppercase tracking-widest text-[#666666] mb-1.5">
                    {t("photoForm.petLabel")}
                    <FieldHint text={t("photoForm.petHint")} />
                  </label>
                  <input
                    id="pet-name"
                    type="text"
                    required
                    value={petName}
                    onChange={(e) => setPetName(e.target.value)}
                    placeholder={t("photoForm.petPlaceholder")}
                    className={inputCls}
                    data-testid="photo-form-pet"
                  />
                </div>
              </div>
              <div>
                <label htmlFor="notes" className="block text-[11px] font-mono uppercase tracking-widest text-[#666666] mb-1.5">
                  {t("photoForm.notesLabel")}
                  <FieldHint text={t("photoForm.notesHint")} />
                </label>
                <textarea
                  id="notes"
                  rows={4}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder={t("photoForm.notesPlaceholder")}
                  className={`${inputCls} resize-y`}
                  data-testid="photo-form-notes"
                />
              </div>
              <div>
                <label htmlFor="photo" className="block text-[11px] font-mono uppercase tracking-widest text-[#666666] mb-1.5">
                  {t("photoForm.photoLabel")}
                  <FieldHint text={t("photoForm.photoHint")} />
                </label>
                <input
                  id="photo"
                  ref={fileRef}
                  type="file"
                  accept="image/*"
                  onChange={handlePhotoChange}
                  className="hidden"
                  data-testid="photo-form-file"
                />
                <button
                  type="button"
                  onClick={() => fileRef.current?.click()}
                  className="inline-flex items-center gap-2 border border-[#b3d4bf] px-5 py-3 font-mono text-xs uppercase tracking-wider hover:border-[#f97316] hover:text-[#f97316] transition-colors"
                  data-testid="photo-form-upload-button"
                >
                  <Camera className="w-4 h-4" />
                  {photo ? photo.name : t("photoForm.choosePhoto")}
                </button>
              </div>
              {status === "error" && (
                <p className="text-xs font-mono text-[#dc2626]" data-testid="photo-form-error">
                  {errorMsg || t("photoForm.error")}
                </p>
              )}
              <button
                type="submit"
                disabled={status === "sending"}
                className="inline-flex items-center justify-center gap-3 bg-[#f97316] text-[#ffffff] px-8 py-4 font-mono font-bold text-sm uppercase tracking-wider hover:bg-[#fb923c] transition-colors disabled:opacity-60"
                data-testid="photo-form-submit"
              >
                <Send className="w-4 h-4" />
                {status === "sending" ? t("photoForm.sending") : t("photoForm.submit")}
              </button>
            </form>
          )}
        </div>
      </div>
    </section>
  );
};

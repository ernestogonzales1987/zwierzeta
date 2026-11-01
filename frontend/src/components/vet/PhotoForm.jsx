import { useRef, useState } from "react";
import axios from "axios";
import { Camera, Send, CheckCircle } from "lucide-react";

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

export const PhotoForm = () => {
  const [ownerName, setOwnerName] = useState("");
  const [petName, setPetName] = useState("");
  const [notes, setNotes] = useState("");
  const [photo, setPhoto] = useState(null);
  const [status, setStatus] = useState("idle"); // idle | sending | success | error
  const fileRef = useRef(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setStatus("sending");
    try {
      const fd = new FormData();
      fd.append("owner_name", ownerName);
      fd.append("pet_name", petName);
      fd.append("notes", notes);
      if (photo) fd.append("photo", photo);
      await axios.post(`${API}/consultation`, fd);
      setStatus("success");
    } catch {
      setStatus("error");
    }
  };

  const inputCls =
    "w-full bg-[#f7fcf9] border border-[#b3d4bf] text-[#111111] font-mono text-sm px-4 py-3.5 placeholder:text-[#666666] focus:outline-none focus:border-[#f97316] transition-colors rounded-none";

  return (
    <section id="formularz" className="bg-[#f7fcf9] text-[#111111] py-24 md:py-32 border-b border-[#cfe5d6]" data-testid="photo-form-section">
      <div className="max-w-6xl mx-auto px-6 grid grid-cols-1 lg:grid-cols-12 gap-12">
        <div className="lg:col-span-5">
          <span className="text-xs font-mono uppercase tracking-widest text-[#f97316]">Szybka konsultacja</span>
          <h2 className="text-3xl sm:text-4xl md:text-5xl font-display uppercase tracking-tight mt-2 mb-6 text-balance" data-testid="photo-form-heading">
            Nie wiesz, czy się stresować zmianą na ciele lub ranką?
          </h2>
          <p className="text-sm font-mono text-[#666666] max-w-md leading-relaxed">
            Prześlij do nas zdjęcie, a podpowiemy, jak pilny jest to stan. Odpowiadamy w godzinach przyjęć — w nagłych
            przypadkach dzwoń od razu.
          </p>
        </div>

        <div className="lg:col-span-7 bg-[#e9f7ee] border border-[#cfe5d6] p-6 sm:p-8">
          {status === "success" ? (
            <div className="text-center py-10" data-testid="photo-form-success">
              <CheckCircle className="w-12 h-12 mx-auto mb-4 text-[#f97316]" />
              <h3 className="text-xl font-display uppercase tracking-wide mb-2">Zgłoszenie wysłane</h3>
              <p className="text-xs font-mono text-[#666666] max-w-md mx-auto">
                Dziękujemy — odezwiemy się najszybciej, jak to możliwe. Jeśli stan pupila się pogarsza, zadzwoń:{" "}
                <a href="tel:+48326457655" className="text-[#f97316] font-bold">32 645 76 55</a>
              </p>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4" data-testid="photo-form">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="owner-name" className="block text-[11px] font-mono uppercase tracking-widest text-[#666666] mb-1.5">
                    Imię i nazwisko opiekuna
                  </label>
                  <input
                    id="owner-name"
                    type="text"
                    required
                    value={ownerName}
                    onChange={(e) => setOwnerName(e.target.value)}
                    placeholder="np. Anna Kowalska"
                    className={inputCls}
                    data-testid="photo-form-owner"
                  />
                </div>
                <div>
                  <label htmlFor="pet-name" className="block text-[11px] font-mono uppercase tracking-widest text-[#666666] mb-1.5">
                    Imię zwierzaka
                  </label>
                  <input
                    id="pet-name"
                    type="text"
                    required
                    value={petName}
                    onChange={(e) => setPetName(e.target.value)}
                    placeholder="np. Burek"
                    className={inputCls}
                    data-testid="photo-form-pet"
                  />
                </div>
              </div>
              <div>
                <label htmlFor="notes" className="block text-[11px] font-mono uppercase tracking-widest text-[#666666] mb-1.5">
                  Uwagi — od kiedy, gdzie, jak się zachowuje
                </label>
                <textarea
                  id="notes"
                  rows={4}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Opisz zmianę lub rankę..."
                  className={`${inputCls} resize-y`}
                  data-testid="photo-form-notes"
                />
              </div>
              <div>
                <label htmlFor="photo" className="block text-[11px] font-mono uppercase tracking-widest text-[#666666] mb-1.5">
                  Zdjęcie (z telefonu)
                </label>
                <input
                  id="photo"
                  ref={fileRef}
                  type="file"
                  accept="image/*"
                  capture="environment"
                  onChange={(e) => setPhoto(e.target.files?.[0] || null)}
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
                  {photo ? photo.name : "Wybierz zdjęcie"}
                </button>
              </div>
              {status === "error" && (
                <p className="text-xs font-mono text-[#dc2626]" data-testid="photo-form-error">
                  Nie udało się wysłać. Spróbuj ponownie albo zadzwoń: 32 645 76 55.
                </p>
              )}
              <button
                type="submit"
                disabled={status === "sending"}
                className="inline-flex items-center justify-center gap-3 bg-[#f97316] text-[#ffffff] px-8 py-4 font-mono font-bold text-sm uppercase tracking-wider hover:bg-[#fb923c] transition-colors disabled:opacity-60"
                data-testid="photo-form-submit"
              >
                <Send className="w-4 h-4" />
                {status === "sending" ? "Wysyłanie..." : "Wyślij zgłoszenie"}
              </button>
            </form>
          )}
        </div>
      </div>
    </section>
  );
};

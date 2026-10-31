import { MessageSquare } from "lucide-react";

export const Reviews = () => {
  return (
    <section id="opinie" className="bg-[#f7fcf9] text-[#111111] py-24 md:py-32 border-b border-[#cfe5d6]" data-testid="reviews-section">
      <div className="max-w-6xl mx-auto px-6">
        <div className="mb-14">
          <span className="text-xs font-mono uppercase tracking-widest text-[#f97316]">Opiekunowie o nas</span>
          <h2 className="text-3xl sm:text-4xl md:text-5xl font-display uppercase tracking-tight mt-2 text-balance">
            Opinie Klientów
          </h2>
        </div>

        <div className="bg-[#e9f7ee] border border-[#cfe5d6] p-10 text-center" data-testid="reviews-empty-state">
          <div className="w-12 h-12 mx-auto mb-4 text-[#f97316] flex items-center justify-center border border-[#f97316]">
            <MessageSquare className="w-6 h-6" />
          </div>
          <h3 className="text-xl font-display uppercase tracking-wide mb-2">Opinie pierwszych opiekunów</h3>
          <p className="text-xs font-mono text-[#666666] max-w-md mx-auto">
            Opinie od opiekunów psów i kotów po zakończonych wizytach pojawią się w tym miejscu.
          </p>
        </div>
      </div>
    </section>
  );
};

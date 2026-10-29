import { MessageSquare } from "lucide-react";

export const Reviews = () => {
  return (
    <section id="opinie" className="bg-[#0b1311] text-[#e8f0ec] py-24 md:py-32 border-b border-[#1d2f2b]" data-testid="reviews-section">
      <div className="max-w-6xl mx-auto px-6">
        <div className="mb-14">
          <span className="text-xs font-mono uppercase tracking-widest text-[#34d399]">Opiekunowie o nas</span>
          <h2 className="text-3xl sm:text-4xl md:text-5xl font-display uppercase tracking-tight mt-2 text-balance">
            Opinie Klientów
          </h2>
        </div>

        <div className="bg-[#0f1917] border border-[#233c36] p-10 text-center" data-testid="reviews-empty-state">
          <div className="w-12 h-12 mx-auto mb-4 text-[#34d399] flex items-center justify-center border border-[#34d399]">
            <MessageSquare className="w-6 h-6" />
          </div>
          <h3 className="text-xl font-display uppercase tracking-wide mb-2">Opinie pierwszych opiekunów</h3>
          <p className="text-xs font-mono text-[#8da59c] max-w-md mx-auto">
            Opinie od opiekunów psów i kotów po zakończonych wizytach pojawią się w tym miejscu.
          </p>
        </div>
      </div>
    </section>
  );
};

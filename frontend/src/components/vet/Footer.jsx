export const Footer = () => {
  return (
    <footer className="bg-[#0b1311] text-[#718b81] py-8 border-t border-[#1d2f2b]" data-testid="site-footer">
      <div className="max-w-6xl mx-auto px-6 flex flex-col md:flex-row items-center justify-between text-xs font-mono gap-4">
        <div className="flex items-center gap-2">
          <span className="text-[#34d399] font-bold">CZTERY ŁAPY</span>
          <span> · Przychodnia weterynaryjna, Chrzanów</span>
        </div>
        <div>Wszystkie prawa zastrzeżone © 2025</div>
      </div>
    </footer>
  );
};

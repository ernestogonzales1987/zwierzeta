export const Footer = () => {
  return (
    <footer className="bg-[#f7fcf9] text-[#666666] py-8 border-t border-[#cfe5d6]" data-testid="site-footer">
      <div className="max-w-6xl mx-auto px-6 flex flex-col md:flex-row items-center justify-between text-xs font-mono gap-4">
        <div className="flex items-center gap-2">
          <span className="text-[#f97316] font-bold">CZTERY ŁAPY</span>
          <span> · Przychodnia weterynaryjna, Chrzanów</span>
        </div>
        <div>Wszystkie prawa zastrzeżone © 2025</div>
      </div>
    </footer>
  );
};

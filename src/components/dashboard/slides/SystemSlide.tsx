interface SystemCardItem {
  label: string;
  total: number;
  color: 'red' | 'green' | 'blue' | 'yellow' | 'gray';
  icon: any;
}

interface SystemSlideProps {
  cards: SystemCardItem[];
}

export function SystemSlide({ cards }: SystemSlideProps) {
  
  // Função auxiliar de cores
  const getSystemCardStyle = (color: string) => {
    switch (color) {
      case 'red': return "border-red-500/50 bg-red-950/20 text-red-400 shadow-[0_0_15px_rgba(239,68,68,0.1)]";
      case 'green': return "border-emerald-500/50 bg-emerald-950/20 text-emerald-400 shadow-[0_0_15px_rgba(16,185,129,0.1)]";
      case 'blue': return "border-blue-500/50 bg-blue-950/20 text-blue-400 shadow-[0_0_15px_rgba(59,130,246,0.1)]";
      case 'gray': return "border-slate-500/50 bg-slate-800/40 text-slate-400";
      case 'yellow': default: return "border-amber-500/50 bg-amber-950/20 text-amber-400 shadow-[0_0_15px_rgba(245,158,11,0.1)]";
    }
  };

  // Lógica de Grid Dinâmico
  const gridClasses = 
    cards.length === 1 ? "grid-cols-1 max-w-2xl mx-auto" :
    cards.length === 2 ? "grid-cols-1 md:grid-cols-2 max-w-5xl mx-auto" :
    cards.length === 3 ? "grid-cols-1 md:grid-cols-3" :
    cards.length <= 6 ? "grid-cols-2 md:grid-cols-3" : "grid-cols-2 md:grid-cols-4";

  return (
    <div className="flex-1 flex flex-col justify-center min-h-0 animate-in fade-in zoom-in-95 duration-700">
        <div className={`grid gap-6 w-full h-full content-center ${gridClasses}`}>
          {cards.map((card, idx) => {
              const Icon = card.icon;
              return (
                  <div key={idx} className={`relative rounded-2xl p-8 border flex flex-col items-center justify-center text-center group transition-all duration-500 ${getSystemCardStyle(card.color)} min-h-[250px]`}>
                      <div className="absolute opacity-5 scale-150 group-hover:scale-125 transition-transform duration-700 pointer-events-none">
                          <Icon className="h-64 w-64" />
                      </div>
                      <div className="z-10 flex flex-col items-center">
                          <div className="mb-4 p-3 rounded-full bg-black/20 border border-white/10"><Icon className="h-10 w-10 opacity-90" /></div>
                          <span className="text-2xl font-bold uppercase tracking-wider mb-2">{card.label}</span>
                          <span className="text-8xl font-bold leading-none mt-2">{card.total}</span>
                      </div>
                  </div>
              );
          })}
        </div>
    </div>
  )
}
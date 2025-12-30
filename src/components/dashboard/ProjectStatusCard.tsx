import { CheckCircle2, Circle, Clock } from "lucide-react"
import type { ProjectSummaryData } from "@/lib/types"

interface ProjectStatusCardProps {
  data: ProjectSummaryData
}

export function ProjectStatusCard({ data }: ProjectStatusCardProps) {
  const safeData = data || {};
  const counts = safeData.counts || { todo: 0, in_progress: 0, done: 0 };
  const total = safeData.total_items || 0;
  const name = safeData.project_name || "Projeto";
  const period = safeData.period_label || "Período";

  return (
    <div className="relative bg-[#0f172a] border border-slate-800 rounded-xl p-5 pt-7 flex flex-col justify-between hover:border-indigo-500/50 transition-all shadow-sm group mt-3">
      
      {/* BADGE DO PROJETO (FLUTUANDO NO TOPO) */}
      <div className="absolute -top-3 left-1/2 -translate-x-1/2">
        <div className="bg-[#0f172a] border border-slate-700 px-4 py-1 rounded-full shadow-sm flex items-center justify-center min-w-[120px]">
          <span className="text-indigo-400 font-bold text-sm tracking-wide uppercase whitespace-nowrap">
            {name}
          </span>
        </div>
      </div>

      {/* DATA (AGORA ALINHADA À ESQUERDA) */}
      <div className="flex justify-start mb-4">
        <span className="text-[11px] text-slate-500 font-medium bg-slate-900/50 px-3 py-0.5 rounded-full border border-slate-800/50">
          {period}
        </span>
      </div>

      {/* Grid de Contadores */}
      <div className="grid grid-cols-3 gap-2 mb-5">
        
        {/* A Fazer */}
        <div className="bg-slate-900/30 rounded-lg p-2 border border-slate-800 flex flex-col items-center justify-center hover:bg-slate-800/50 transition-colors">
          <span className="text-[10px] text-slate-400 uppercase font-bold mb-1 flex items-center gap-1">
            <Circle className="h-2 w-2 text-slate-500" /> A Fazer
          </span>
          <span className="text-xl font-bold text-slate-200">
            {counts.todo || 0}
          </span>
        </div>

        {/* Em Progresso */}
        <div className="bg-slate-900/30 rounded-lg p-2 border border-slate-800 flex flex-col items-center justify-center hover:bg-slate-800/50 transition-colors">
          <span className="text-[10px] text-slate-400 uppercase font-bold mb-1 flex items-center gap-1">
            <Clock className="h-2 w-2 text-indigo-400" /> Em Prog.
          </span>
          <span className="text-xl font-bold text-indigo-300">
            {counts.in_progress || 0}
          </span>
        </div>

        {/* Concluído */}
        <div className="bg-slate-900/30 rounded-lg p-2 border border-slate-800 flex flex-col items-center justify-center hover:bg-slate-800/50 transition-colors">
          <span className="text-[10px] text-slate-400 uppercase font-bold mb-1 flex items-center gap-1">
            <CheckCircle2 className="h-2 w-2 text-emerald-500" /> Feito
          </span>
          <span className="text-xl font-bold text-emerald-400">
            {counts.done || 0}
          </span>
        </div>
      </div>

      {/* Barra de Progresso e Rodapé */}
      <div className="flex flex-col gap-2">
        <div className="w-full bg-slate-800 h-2 rounded-full overflow-hidden flex">
            <div 
                className="bg-slate-600 h-full transition-all duration-500" 
                style={{ width: `${total > 0 ? ((counts.todo || 0) / total) * 100 : 0}%` }} 
            />
            <div 
                className="bg-indigo-500 h-full transition-all duration-500" 
                style={{ width: `${total > 0 ? ((counts.in_progress || 0) / total) * 100 : 0}%` }} 
            />
            <div 
                className="bg-emerald-500 h-full transition-all duration-500" 
                style={{ width: `${total > 0 ? ((counts.done || 0) / total) * 100 : 0}%` }} 
            />
        </div>
        
        <div className="flex justify-between items-center px-1">
             <span className="text-xs font-semibold text-slate-400">
                Total: <span className="text-slate-200">{total}</span>
             </span>
             <span className="text-xs font-semibold text-slate-400">
                <span className="text-emerald-400">{total > 0 ? Math.round(((counts.done || 0) / total) * 100) : 0}%</span> Concluído
             </span>
        </div>
      </div>

    </div>
  )
}
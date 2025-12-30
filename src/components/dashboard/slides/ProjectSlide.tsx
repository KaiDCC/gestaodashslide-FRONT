import { MonitorPlay, CheckCircle2, Circle, Clock } from "lucide-react"
import type { ProjectSummaryData, InProgressTask } from '@/lib/types'

interface ProjectSlideProps {
  summary: ProjectSummaryData;
  tasks: InProgressTask[];
}

export function ProjectSlide({ summary, tasks }: ProjectSlideProps) {
  return (
    <div className="flex-1 grid grid-cols-1 xl:grid-cols-2 gap-8 h-full animate-in fade-in zoom-in-95 duration-700">
      
      {/* ESQUERDA: NÚMEROS */}
      <div className="flex flex-col gap-4 justify-center h-full">
        {[
          { label: 'A FAZER', val: summary.counts.todo, color: 'text-slate', icon: Circle, ring: 'bg-slate-600' },
          { label: 'EM PROGRESSO', val: summary.counts.in_progress, color: 'text-indigo', icon: Clock, ring: 'bg-indigo-500' },
          { label: 'CONCLUÍDO', val: summary.counts.done, color: 'text-emerald', icon: CheckCircle2, ring: 'bg-emerald-500' }
        ].map((item, i) => (
             <div key={i} className="flex-1 bg-[#0f172a] border border-slate-800 rounded-2xl p-6 flex items-center justify-between shadow-lg relative overflow-hidden group">
                <div className={`absolute top-0 left-0 w-2 h-full ${item.ring}`}></div>
                <div className="flex flex-col z-10">
                    <span className={`text-2xl font-semibold ${item.color}-300 uppercase flex items-center gap-2`}>
                        <item.icon className="h-8 w-8" /> {item.label}
                    </span>
                    <span className={`text-[6rem] leading-none font-bold ${item.color}-400 mt-2`}>{item.val}</span>
                </div>
             </div>
        ))}
        
        {/* TOTAL */}
        <div className="bg-slate-900/50 rounded-xl p-4 border border-slate-800 flex justify-between items-center mt-2">
            <span className="text-xl text-slate-400 font-medium">Total de Itens:</span>
            <span className="text-4xl font-bold text-white">{summary.total_items}</span>
        </div>
      </div>

      {/* DIREITA: LISTA */}
      <div className="bg-[#1e293b]/30 border border-slate-800 rounded-3xl p-6 flex flex-col backdrop-blur-md h-full overflow-hidden">
          <div className="flex items-center gap-3 mb-6 pb-4 border-b border-slate-700/50 shrink-0">
              <div className="h-4 w-4 bg-cyan-400 rounded-full animate-pulse shadow-[0_0_12px_#22d3ee]"></div>
              <h2 className="text-2xl font-bold text-slate-100">Detalhes do Progresso</h2>
          </div>
          
          <div className="flex-1 overflow-y-auto pr-2 custom-scrollbar">
              {tasks.length > 0 ? (
                  <div className="flex flex-col gap-4 pb-4">
                      {tasks.map((task) => (
                          <div key={task.id} className="bg-[#020817] p-6 rounded-xl border-l-4 border-l-cyan-500 border-slate-800 border flex flex-col gap-2 shadow-md">
                              <div className="flex justify-between items-start">
                                  <h4 className="text-white font-semibold text-2xl line-clamp-2 leading-tight">{task.title}</h4>
                                  <div className="bg-slate-800 px-4 py-1.5 rounded text-base text-cyan-300 font-bold shrink-0 ml-4 h-fit">{task.assignee_name}</div>
                              </div>
                              <span className="text-slate-500 text-sm flex items-center gap-1"><Clock className="w-4 h-4" /> Atualizado em {task.updated_at}</span>
                          </div>
                      ))}
                  </div>
              ) : (
                  <div className="h-full flex flex-col items-center justify-center text-slate-600 gap-4 opacity-50">
                      <MonitorPlay className="h-16 w-16" />
                      <span className="text-2xl">Nenhuma tarefa em andamento.</span>
                  </div>
              )}
          </div>
      </div>
    </div>
  )
}
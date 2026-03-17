import { useEffect, useState } from 'react'
import { format, subDays, subMonths, parseISO } from "date-fns" 
import { ptBR } from "date-fns/locale"
import { Calendar as CalendarIcon, Loader2 } from "lucide-react"
import type { DateRange } from "react-day-picker"

import { Button } from '@/components/ui/button'
import { Calendar } from '@/components/ui/calendar'
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover'
import { cn } from '@/lib/utils'

import type { ProjectSummaryData, InProgressTask } from '@/lib/types'
import { ProjectStatusCard } from '@/components/dashboard/ProjectStatusCard'

const API_BASE_URL = "/api"; 

// --- MOCKS DE SEGURANÇA ---
const MOCK_IN_PROGRESS_FALLBACK: InProgressTask[] = [
  { id: "1", project: "Sistema", title: "Aguardando conexão...", assignee_name: "Admin", updated_at: "Hoje" },
];

export default function DashboardScreen() {
  const [projects, setProjects] = useState<ProjectSummaryData[]>([])
  const [tasksInProgress, setTasksInProgress] = useState<InProgressTask[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  
  const [date, setDate] = useState<DateRange | undefined>(() => {
    const hoje = new Date();
    const seteDiasAtras = subDays(hoje, 7);
    return { from: seteDiasAtras, to: hoje };
  })
  
  const [pickerRange, setPickerRange] = useState<DateRange | undefined>(date)
  const [isCalendarOpen, setIsCalendarOpen] = useState(false)

  const fetchDashboardData = async () => {
    if (!date?.from || !date?.to) return;

    setIsLoading(true);
    setError(null);

    try {
      const startStr = format(date.from, 'yyyy-MM-dd');
      const endStr = format(date.to, 'yyyy-MM-dd');
      const params = `?start_date=${startStr}&end_date=${endStr}`;

      console.log("🔍 Buscando dados:", params);

      const [resProjects, resTasks] = await Promise.all([
        fetch(`${API_BASE_URL}/dashboard/projects${params}`),
        fetch(`${API_BASE_URL}/dashboard/in-progress${params}`)
      ]);

      // --- 1. PROJETOS ---
      if (resProjects.ok) {
        const rawData = await resProjects.json();
        
        let listaProjetos = [];
        if (Array.isArray(rawData)) {
            listaProjetos = rawData;
        } else if (rawData.projects) {
            listaProjetos = rawData.projects;
        }

        const mappedProjects = listaProjetos.map((p: any) => {
            const c = p.counts || {};
            const todoVal = c.todo || c.Todo || c["To Do"] || c["A Fazer"] || 0;
            const inProgressVal = c.in_progress || c.InProgress || c["In Progress"] || c["Em Progresso"] || 0;
            const doneVal = c.done || c.Done || c["Concluído"] || 0;

            return {
                project_name: p.project_name || p.project || "Desconhecido",
                period_label: p.period_label || `${format(date.from!, 'dd/MM')} - ${format(date.to!, 'dd/MM')}`,
                counts: {
                    todo: todoVal,
                    in_progress: inProgressVal,
                    done: doneVal
                },
                total_items: p.total_items || p.total || (todoVal + inProgressVal + doneVal)
            };
        });

        setProjects(mappedProjects);
      } else {
        console.error("❌ Erro API Projetos:", resProjects.status);
      }

      // --- 2. TAREFAS ---
      if (resTasks.ok) {
        const rawData = await resTasks.json();
        
        let listaTarefas = [];
        if (Array.isArray(rawData)) {
            listaTarefas = rawData;
        } else if (rawData.issues) {
            listaTarefas = rawData.issues;
        } else if (rawData.tasks) {
            listaTarefas = rawData.tasks;
        }

        const mappedTasks: InProgressTask[] = listaTarefas.map((item: any) => ({
          id: item.id || item._id || Math.random().toString(),
          project: item.project || "Geral",
          title: item.title || "Sem título",
          assignee_name: item.assignee_name || "Desconhecido",
          updated_at: item.updated_at && item.updated_at.includes("T") 
            ? format(parseISO(item.updated_at), "dd/MM/yyyy") 
            : (item.updated_at || "Hoje")
        }));

        setTasksInProgress(mappedTasks);
      } else {
        if (tasksInProgress.length === 0) setTasksInProgress(MOCK_IN_PROGRESS_FALLBACK);
      }

    } catch (err) {
      console.error("❌ Erro de Conexão:", err);
      setError("Falha ao conectar.");
      setTasksInProgress(MOCK_IN_PROGRESS_FALLBACK);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, [date])

  const handleOpenCalendar = () => { setPickerRange(date); setIsCalendarOpen(true); };
  
  const handleApplyRange = () => {
    if (pickerRange?.from && pickerRange?.to) {
        const from = pickerRange.from < pickerRange.to ? pickerRange.from : pickerRange.to;
        const to = pickerRange.from > pickerRange.to ? pickerRange.from : pickerRange.to;
        setDate({ from, to });
    } else { setDate(pickerRange); }
    setIsCalendarOpen(false);
  };
  
  const getInitials = (name: string) => name ? name.substring(0, 2).toUpperCase() : "??";

  return (
    <div className="h-[calc(100vh-50px)] bg-[#020817] px-6 pb-4 pt-0 flex flex-col gap-6 overflow-hidden -mt-6">
      {/* HEADER */}
      <div className="flex justify-end shrink-0">
        <Popover open={isCalendarOpen} onOpenChange={setIsCalendarOpen}>
          <PopoverTrigger asChild>
            <Button
              onClick={handleOpenCalendar}
              variant={"outline"}
              className={cn(
                "w-[250px] justify-start text-left font-normal bg-[#0f172a] border-slate-800 text-slate-200 hover:bg-slate-800 hover:text-white h-9 text-sm shadow-sm",
                !date && "text-muted-foreground"
              )}
            >
              <CalendarIcon className="mr-2 h-4 w-4 text-indigo-400" />
              {date?.from ? (
                date.to ? (
                  <span className="truncate">
                    {/* FORMATO COM ANO RESTAURADO */}
                    {format(date.from, "dd MMM yyyy", { locale: ptBR })} - {format(date.to, "dd MMM yyyy", { locale: ptBR })}
                  </span>
                ) : (
                  format(date.from, "dd MMM yyyy", { locale: ptBR })
                )
              ) : <span>Selecione um período</span>}
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-auto p-0 bg-[#0f172a] border-slate-700 shadow-2xl rounded-xl mr-6 overflow-hidden" align="end">
            <div className="p-3 bg-[#0f172a] relative">
              <Calendar
                initialFocus mode="range" locale={ptBR} numberOfMonths={2}
                defaultMonth={pickerRange?.from ? pickerRange.from : subMonths(new Date(), 1)}
                selected={pickerRange} onSelect={setPickerRange}
                className="bg-[#0f172a] text-slate-100 flex justify-center p-0"
                classNames={{
                  months: "flex flex-row gap-2 bg-[#0f172a] relative mx-1", month: "space-y-2 bg-[#0f172a] m-0",
                  caption: "flex justify-center pt-1 relative items-center h-8 w-full", caption_label: "text-xs font-bold text-white capitalize", 
                  nav: "absolute top-1 w-full flex justify-between px-1 z-20", nav_button: "h-6 w-6 bg-transparent p-0 opacity-100 text-slate-400 hover:text-white hover:bg-slate-800 rounded-md transition-colors flex items-center justify-center shadow-none", nav_button_previous: "!static", nav_button_next: "!static",
                  table: "w-full border-collapse space-y-1", head_row: "flex mb-1", head_cell: "text-slate-500 rounded-md w-8 font-normal text-[0.7rem] flex justify-center", row: "flex w-full mt-0 gap-0", 
                  cell: "h-7 w-7 text-center text-xs p-0 relative [&:has([aria-selected].day-range-end)]:rounded-r-md [&:has([aria-selected].day-outside)]:!bg-transparent [&:has([aria-selected])]:!bg-transparent first:[&:has([aria-selected])]:rounded-l-md last:[&:has([aria-selected])]:rounded-r-md focus-within:relative focus-within:z-20",
                  day: cn("h-7 w-7 p-0 font-normal aria-selected:opacity-100 text-slate-300 text-[0.75rem]", "hover:bg-slate-800 hover:text-white rounded-md transition-colors flex items-center justify-center"),
                  day_range_start: "!bg-indigo-600 !text-white hover:!bg-indigo-600 !rounded-l-md !rounded-r-none z-10", day_range_end: "!bg-indigo-600 !text-white hover:!bg-indigo-600 !rounded-r-md !rounded-l-none z-10", day_range_middle: "!bg-indigo-600 !text-white !rounded-none hover:!bg-indigo-600",
                  day_selected: "bg-indigo-600 text-white hover:bg-indigo-600 focus:bg-indigo-600", day_today: "bg-slate-800 text-white font-bold border border-slate-600", day_outside: "!text-slate-700 !opacity-30 !bg-transparent hover:!bg-transparent aria-selected:!bg-transparent aria-selected:!text-slate-700 aria-selected:!opacity-30",
                  day_disabled: "text-slate-800 opacity-20", day_hidden: "invisible",
                }}
              />
            </div>
            <div className="flex justify-between items-center p-3 border-t border-slate-800 bg-[#020817]">
               <span className="text-xs text-slate-400 pl-1 font-medium">{pickerRange?.from && pickerRange?.to ? `${format(pickerRange.from, 'dd/MM/yyyy')} - ${format(pickerRange.to, 'dd/MM/yyyy')}` : "Selecione o período"}</span>
               <div className="flex gap-2">
                  <Button variant="ghost" size="sm" className="text-slate-400 hover:text-white hover:bg-slate-800 h-7 px-3 text-xs" onClick={() => setIsCalendarOpen(false)}>Fechar</Button>
                  <Button size="sm" className="bg-indigo-600 hover:bg-indigo-500 text-white h-7 px-4 text-xs border-0 font-medium" onClick={handleApplyRange} disabled={!pickerRange?.from || !pickerRange?.to}>Aplicar</Button>
               </div>
            </div>
          </PopoverContent>
        </Popover>
      </div>

      {/* PROJETOS */}
      {isLoading && projects.length === 0 ? (
        <div className="h-32 w-full flex items-center justify-center text-slate-500 gap-2 shrink-0">
            <Loader2 className="h-6 w-6 animate-spin text-indigo-500" />
            <span className="text-sm">Carregando métricas...</span>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 xl:grid-cols-4 gap-4 shrink-0">
            {projects.length > 0 ? (
                projects.map((proj, index) => (
                    <ProjectStatusCard key={index} data={proj} />
                ))
            ) : (
                <div className="col-span-4 text-center text-slate-500 text-sm py-8 border border-dashed border-slate-800 rounded-lg">
                    {error ? <span className="text-red-400">{error}</span> : "Nenhum dado encontrado."}
                </div>
            )}
        </div>
      )}

      {/* TAREFAS */}
      <div className="flex flex-col gap-3 min-h-0">
         <div className="flex items-center gap-2 mb-1">
             <div className="h-4 w-1 bg-cyan-400 shadow-[0_0_6px_#22d3ee] rounded-full"></div>
             <h3 className="text-sm font-semibold text-slate-100">Tarefas em Andamento</h3>
         </div>

         {isLoading && tasksInProgress.length === 0 ? (
            <div className="flex justify-center py-4 text-slate-600 text-xs">Atualizando lista...</div>
         ) : (
             <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-4">
                 {tasksInProgress.length > 0 ? (
                     tasksInProgress.map((task, idx) => (
                         <div 
                            key={task.id || idx} 
                            className="bg-[#0f172a] border border-slate-800 rounded-xl p-4 flex flex-col gap-3 hover:border-indigo-500/40 transition-all shadow-sm group min-w-[150px]"
                         >
                             <div className="flex justify-between items-center border-b border-slate-800/50 pb-2 mb-1">
                                 <span className="text-[10px] font-bold text-indigo-300 bg-indigo-950/40 px-2 py-0.5 rounded uppercase tracking-wide border border-indigo-900/30">
                                     {task.project}
                                 </span>
                                 
                                 {/* NOME DO RESPONSÁVEL MAIOR */}
                                 <div className="flex items-center gap-2" title={task.assignee_name}>
                                     <div className="h-6 w-6 rounded-full bg-slate-800 flex items-center justify-center text-[10px] font-bold text-indigo-400 border border-slate-700">
                                         {getInitials(task.assignee_name)}
                                     </div>
                                     <span className="text-xs text-slate-300 font-medium truncate max-w-[90px]">
                                         {task.assignee_name}
                                     </span>
                                 </div>
                             </div>
                             <p className="text-sm font-medium text-slate-200 line-clamp-3 leading-snug group-hover:text-white transition-colors flex-1" title={task.title}>
                                 {task.title}
                             </p>
                         </div>
                     ))
                 ) : (
                    <div className="col-span-5 text-center text-slate-600 text-xs py-4 border border-dashed border-slate-800/50 rounded-lg">
                        Nenhuma tarefa em andamento.
                    </div>
                 )}
             </div>
         )}
      </div>
    </div>
  )
}


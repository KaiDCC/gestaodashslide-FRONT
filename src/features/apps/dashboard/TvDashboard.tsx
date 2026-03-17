import { useEffect, useState } from 'react'
import { format, subDays, subMonths, startOfMonth, endOfMonth, parseISO } from "date-fns"
import { ptBR } from "date-fns/locale"
import { 
  Loader2, ServerCog, FileText, AlertTriangle, CheckCircle2, 
  XCircle, Archive, ArrowRightLeft, Clock, Circle, MonitorPlay,
  Play, Pause, ChevronLeft, ChevronRight
} from "lucide-react"

import type { ProjectSummaryData, InProgressTask } from '@/lib/types'
import logoZenga from '@/assets/logozenga.png'; 

// --- CONFIGURAÇÃO ---
const API_BASE_URL = "/api";
const SLIDE_DURATION_MS = 20000; //SEGUNDOS
const DATA_REFRESH_MS = 1000 * 60 * 1;

const DESIGN_WIDTH = 1920;
const DESIGN_HEIGHT = 1090;

const SYSTEM_DISPLAY_NAMES: Record<string, string> = {
  'mit': 'DARF MIT',
  'esocial': 'DARF ESOCIAL',
  'situacao_fiscal': 'SITUAÇÃO FISCAL',
  'locks': 'MONITORAMENTO DE LOCKS'
};

const PROJECT_DATE_RULES: Record<string, 'last_15_days' | 'previous_month'> = {
  'MIT': 'last_15_days',
  'ZENGA': 'last_15_days',
  'LINEAR': 'last_15_days',
  'SUPORTE': 'last_15_days',
  'INTERNO': 'last_15_days',
};

type SlideType = 'PROJECT_MONITORING' | 'SYSTEM_STATUS';

interface SystemCardItem {
  label: string;
  total: number;
  color: 'red' | 'green' | 'blue' | 'yellow' | 'gray';
  icon: any;
}

interface UnifiedSlide {
  type: SlideType;
  title: string;
  subtitle: string;
  projectData?: {
    summary: ProjectSummaryData;
    tasks: InProgressTask[];
  };
  systemData?: {
    cards: SystemCardItem[];
  };
}

export default function TvDashboard() {
  const [slides, setSlides] = useState<UnifiedSlide[]>([]);
  const [currentSlideIndex, setCurrentSlideIndex] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [lastUpdated, setLastUpdated] = useState<Date>(new Date());
  const [isPaused, setIsPaused] = useState(false);
  
  const [scaleX, setScaleX] = useState(1);
  const [scaleY, setScaleY] = useState(1);

  useEffect(() => {
    const handleResize = () => {
      const sx = window.innerWidth / DESIGN_WIDTH;
      const sy = window.innerHeight / DESIGN_HEIGHT;
      
      setScaleX(sx);
      setScaleY(sy);
    };

    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const handlePrev = () => setCurrentSlideIndex((prev) => (prev - 1 + slides.length) % slides.length);
  const handleNext = () => setCurrentSlideIndex((prev) => (prev + 1) % slides.length);
  const togglePause = () => setIsPaused(!isPaused);

  const getStatusColor = (label: string): SystemCardItem['color'] => {
    const l = label.toLowerCase().replace(/\s+/g, '');
    const rawL = label.toLowerCase(); 

    if (rawL.includes('mit encerrado') || rawL.includes('guias emitidas')) return 'blue';
    if (rawL.includes('dctf parada')) return 'gray';
    if (['emitida', 'semdebito', 'finalizado', 'transmitida'].some(k => l.includes(k))) return 'green';
    if (['acessonegado', 'errotecnico', 'error', 'erro'].some(k => l.includes(k))) return 'red';
    if (['pendente', 'enviararquivo', 'aguardando'].some(k => l.includes(k))) return 'gray';
    return 'yellow';
  };

  const getStatusIcon = (label: string, color: string) => {
    if (label.toLowerCase().includes('dctf') && color === 'red') return AlertTriangle;
    if (color === 'red') return XCircle;
    if (color === 'green') return CheckCircle2;
    if (color === 'gray') return Archive;
    if (label.toLowerCase().includes('fila')) return ArrowRightLeft;
    if (label.toLowerCase().includes('limbo')) return Archive;
    if (label.toLowerCase().includes('andamento') || label.toLowerCase().includes('processando')) return Loader2;
    return FileText;
  };

  const getSystemCardStyle = (color: string) => {
    switch (color) {
      case 'red': return "border-red-500/50 bg-red-950/20 text-red-400 shadow-[0_0_15px_rgba(239,68,68,0.1)]";
      case 'green': return "border-emerald-500/50 bg-emerald-950/20 text-emerald-400 shadow-[0_0_15px_rgba(16,185,129,0.1)]";
      case 'blue': return "border-blue-500/50 bg-blue-950/20 text-blue-400 shadow-[0_0_15px_rgba(59,130,246,0.1)]";
      case 'gray': return "border-slate-500/50 bg-slate-800/40 text-slate-400";
      case 'yellow': default: return "border-amber-500/50 bg-amber-950/20 text-amber-400 shadow-[0_0_15px_rgba(245,158,11,0.1)]";
    }
  };

  const fetchAllData = async () => {
    try {
      const hoje = new Date();
      const start15Days = format(subDays(hoje, 15), 'yyyy-MM-dd');
      const endDays = format(hoje, 'yyyy-MM-dd');
      const startPrevMonth = format(startOfMonth(subMonths(hoje, 1)), 'yyyy-MM-dd');
      const endPrevMonth = format(endOfMonth(subMonths(hoje, 1)), 'yyyy-MM-dd');
      const compZenga = format(subMonths(hoje, 1), 'yyyyMM');

      const [resProj15, resTasks15, resProjMonth, resTasksMonth, resZenga] = await Promise.all([
        fetch(`${API_BASE_URL}/dashboard/projects?start_date=${start15Days}&end_date=${endDays}`),
        fetch(`${API_BASE_URL}/dashboard/in-progress?start_date=${start15Days}&end_date=${endDays}`),
        fetch(`${API_BASE_URL}/dashboard/projects?start_date=${startPrevMonth}&end_date=${endPrevMonth}`),
        fetch(`${API_BASE_URL}/dashboard/in-progress?start_date=${startPrevMonth}&end_date=${endPrevMonth}`),
        fetch(`${API_BASE_URL}/dashboard/zenga?comp=${compZenga}`),
      ]);

      const dataProj15 = await resProj15.json();
      const dataTasks15 = await resTasks15.json();
      const dataProjMonth = await resProjMonth.json();
      const dataTasksMonth = await resTasksMonth.json();
      
      let dataZenga: any = { cards: {}, competencia: compZenga };
      if (resZenga.ok) dataZenga = await resZenga.json();

      const projects15 = (dataProj15.projects || []) as any[];
      const tasks15 = (Array.isArray(dataTasks15) ? dataTasks15 : dataTasks15.tasks || []) as any[];
      const projectsMonth = (dataProjMonth.projects || []) as any[];
      const tasksMonth = (Array.isArray(dataTasksMonth) ? dataTasksMonth : dataTasksMonth.tasks || []) as any[];

      const configuredNames = Object.keys(PROJECT_DATE_RULES);
      const apiNames = [...projects15, ...projectsMonth].map(p => p.project || p.project_name);
      
      const allProjectNames = Array.from(new Set([...configuredNames, ...apiNames]))
        .filter(Boolean)
        .filter(name => name.toUpperCase() !== 'DUMP');

      const projectSlides: UnifiedSlide[] = allProjectNames.map(projName => {
        let rule = PROJECT_DATE_RULES[projName];
        if (!rule) {
            const existsIn15 = projects15.some(p => (p.project || p.project_name) === projName);
            const existsInMonth = projectsMonth.some(p => (p.project || p.project_name) === projName);
            if (existsIn15) rule = 'last_15_days';
            else if (existsInMonth) rule = 'previous_month';
            else rule = 'last_15_days'; 
        }
        
        const sourceProjects = rule === 'previous_month' ? projectsMonth : projects15;
        const sourceTasks = rule === 'previous_month' ? tasksMonth : tasks15;
        
        const projData = sourceProjects.find(p => (p.project || p.project_name) === projName) || {};
        const projTasks = sourceTasks.filter(t => t.project === projName);

        const c = projData.counts || {};
        const todoVal = c.todo || c.Todo || c["To Do"] || c["A Fazer"] || 0;
        const apiInProgress = c.in_progress || c.InProgress || c["In Progress"] || c["Em Progresso"] || 0;
        const realInProgress = Math.max(apiInProgress, projTasks.length);
        const doneVal = c.done || c.Done || c["Concluído"] || 0;
        const realTotal = todoVal + realInProgress + doneVal;

        const labelPeriodo = rule === 'previous_month' 
            ? `Competência: ${format(subMonths(hoje, 1), 'MMMM/yyyy', { locale: ptBR })}`
            : `Últimos 15 dias (${format(subDays(hoje, 15), 'dd/MM')} - ${format(hoje, 'dd/MM')})`;

        return {
            type: 'PROJECT_MONITORING' as SlideType,
            title: projName, 
            subtitle: labelPeriodo.toUpperCase(),
            projectData: {
                summary: {
                    project_name: projName, 
                    period_label: labelPeriodo,
                    counts: { todo: todoVal, in_progress: realInProgress, done: doneVal },
                    total_items: realTotal
                },
                tasks: projTasks.map((t: any) => ({
                    id: t.id || t._id || Math.random().toString(),
                    project: t.project,
                    title: t.title,
                    assignee_name: t.assignee_name,
                    updated_at: t.updated_at && t.updated_at.includes("T") ? format(parseISO(t.updated_at), "dd/MM") : "Hoje"
                }))
            }
        };
      }).filter(s => s.projectData!.summary.total_items > 0);

      const systemSlides: UnifiedSlide[] = [];
      let root: any = dataZenga.cards || {}; 
      if (root.cards) root = root.cards; 
      
      const compStr = dataZenga.competencia || root.competencia || compZenga;
      let labelCompSystem = "COMPETÊNCIA ATUAL";
      
      if (compStr && compStr.length === 6) {
          const cAno = parseInt(compStr.substring(0, 4));
          const cMes = parseInt(compStr.substring(4, 6)) - 1;
          labelCompSystem = format(new Date(cAno, cMes, 1), 'MMMM / yyyy', { locale: ptBR }).toUpperCase();
      }

      if (root.tasks && Array.isArray(root.tasks)) {
          const cards: SystemCardItem[] = [];
          let limbo = 0, fila = 0;
          
          root.tasks.forEach((t: any) => {
              const rawStatus = t.Status || t.status || t.label || "";
              const rawStatusInterno = t.StatusInterno || t.status_interno || "";
              const transmitirDCTF = t.TransmitirDCTF === true; 
              const origin = t.origin; 

              const total = t.total || t.count || 0;

              if (rawStatusInterno === "Limbo") { limbo += total; return; }
              if (rawStatus === "Fila") { fila += total; return; }
              
              let label = rawStatus;
              
              if (rawStatus === "Encerrado" && rawStatusInterno === "Encerrado") {
                  if (transmitirDCTF) {
                      label = "Fila DCTF"; 
                  } else if (origin === 'dctf') { 
                      label = "DCTF Parada";
                  } else {
                      label = "MIT Encerrado"; 
                  }
              }
              else if (rawStatus === "Encerrado" && rawStatusInterno === "ErroDCTF") label = "Erro DCTF";
              else if (rawStatus === "Erro") label = "Erro MIT";
              else if (rawStatusInterno && rawStatusInterno !== rawStatus) label = `${rawStatus} ${rawStatusInterno}`.trim();
              
              const color = getStatusColor(label);
              const icon = getStatusIcon(label, color);

              cards.push({ label, total, color, icon });
          });

          if (limbo > 0) cards.push({ label: "Limbo", total: limbo, color: 'yellow', icon: Archive });
          if (fila > 0) cards.push({ label: "Em Fila", total: fila, color: 'yellow', icon: ArrowRightLeft });

          systemSlides.push({
              type: 'SYSTEM_STATUS' as SlideType,
              title: "PROCESSAMENTO DE TAREFAS",
              subtitle: `COMPETÊNCIA: ${labelCompSystem}`,
              systemData: { cards }
          });
      }

      ['mit', 'esocial', 'situacao_fiscal', 'locks'].forEach(key => {
          if ((root as any)[key] && Array.isArray((root as any)[key])) {
              const cards = (root as any)[key].map((i: any) => {
                  const label = i.label || i.name || i.status || i.Status || "Desconhecido";
                  const color = getStatusColor(label);
                  return {
                    label,
                    total: i.total || i.count || 0,
                    color,
                    icon: getStatusIcon(label, color)
                  };
              });
              
              if (cards.length > 0) {
                  let subtitle = `COMPETÊNCIA: ${labelCompSystem}`;
                  if (key === 'situacao_fiscal') {
                      const compBase = dataZenga.competencia || compZenga; 
                      const anoBase = parseInt(compBase.substring(0, 4));
                      const mesBase = parseInt(compBase.substring(4, 6)) - 1; 
                      const dataFiscal = new Date(anoBase, mesBase + 1, 1);
                      subtitle = `COMPETÊNCIA: ${format(dataFiscal, 'MMMM / yyyy', { locale: ptBR }).toUpperCase()}`;
                  }

                  const systemTitle = SYSTEM_DISPLAY_NAMES[key] || key.toUpperCase().replace('_', ' ');

                  systemSlides.push({
                      type: 'SYSTEM_STATUS' as SlideType,
                      title: systemTitle,
                      subtitle: subtitle, 
                      systemData: { cards }
                  });
              }
          }
      });

      setSlides([...projectSlides, ...systemSlides]);
      setLastUpdated(new Date());

    } catch (error) {
      console.error("Erro TV:", error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchAllData();
    const interval = setInterval(fetchAllData, DATA_REFRESH_MS);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    if (slides.length <= 1 || isPaused) return;
    const interval = setInterval(() => {
        setCurrentSlideIndex((prev) => (prev + 1) % slides.length);
    }, SLIDE_DURATION_MS);
    return () => clearInterval(interval);
  }, [slides.length, isPaused, currentSlideIndex]);

  if (isLoading && slides.length === 0) return (
    <div className="fixed inset-0 z-[9999] bg-[#020817] flex flex-col items-center justify-center text-indigo-500 gap-4">
        <Loader2 className="h-16 w-16 animate-spin" />
        <h2 className="text-2xl font-bold animate-pulse">Carregando TV...</h2>
    </div>
  );

  if (!isLoading && slides.length === 0) return (
    <div className="fixed inset-0 z-[9999] bg-[#020817] flex items-center justify-center text-slate-500">
        <h2 className="text-2xl font-bold">Sem dados para exibir</h2>
    </div>
  );

  const safeIndex = currentSlideIndex >= slides.length ? 0 : currentSlideIndex;
  const currentSlide = slides[safeIndex];

  return (
    <div className="fixed inset-0 w-screen h-screen z-[9999] bg-[#020817] overflow-hidden">
        
        <div 
            style={{ 
                width: `${DESIGN_WIDTH}px`, 
                height: `${DESIGN_HEIGHT}px`,
                transform: `scale(${scaleX}, ${scaleY})`,
                transformOrigin: 'top left',
            }}
            className="bg-[#020817] flex flex-col p-4 md:p-8 font-sans text-slate-100 shadow-2xl relative"
        >
            {slides.length > 1 && (
                <div 
                    key={safeIndex} 
                    className={`absolute top-0 left-0 h-1.5 z-50 transition-colors duration-300 ${isPaused ? 'bg-slate-500' : 'bg-cyan-500 shadow-[0_0_15px_#22d3ee]'}`}
                    style={{ 
                        width: isPaused ? '100%' : '100%', 
                        animation: isPaused ? 'none' : `progress ${SLIDE_DURATION_MS}ms linear` 
                    }} 
                />
            )}
            <style>{`@keyframes progress { from { width: 0%; } to { width: 100%; } }`}</style>

            <div className="flex justify-between items-end mb-6 border-b border-slate-800 pb-4 shrink-0">
                <div className="flex items-center gap-6">
                    
                    <img src={logoZenga} alt="Logo Zenga" className="h-24 w-auto object-contain rounded-lg" />

                    <div>
                        <h1 className="text-5xl font-bold tracking-tight text-white flex flex-wrap items-center gap-3">
                            {currentSlide.type === 'PROJECT_MONITORING' ? 'MONITORAMENTO' : <ServerCog className="h-10 w-10 text-indigo-400" />}
                            {currentSlide.type === 'PROJECT_MONITORING' && <span className="text-slate-500 font-light hidden md:inline">|</span>}
                            <span className="text-cyan-400">{currentSlide.title}</span>
                        </h1>
                        
                        {currentSlide.type === 'SYSTEM_STATUS' && (
                            <p className="text-slate-400 text-xl mt-2 uppercase tracking-wide font-medium bg-slate-800/30 inline-block px-3 py-1 rounded border border-slate-700/50">
                                {currentSlide.subtitle}
                            </p>
                        )}
                    </div>
                </div>
                
                <div className="text-right flex flex-col items-end gap-3">
                    <p className="text-slate-500 text-sm">Atualizado às {format(lastUpdated, "HH:mm")}</p>
                    
                    <div className="flex items-center gap-4">
                        <div className="flex items-center gap-1 bg-slate-900 rounded-full px-2 py-1 border border-slate-700 shadow-sm">
                            <button onClick={handlePrev} className="p-1.5 text-slate-400 hover:text-white hover:bg-slate-800 rounded-full transition-colors cursor-pointer" title="Anterior">
                                <ChevronLeft className="w-5 h-5" />
                            </button>
                            <button onClick={togglePause} className="p-1.5 text-slate-400 hover:text-white hover:bg-slate-800 rounded-full transition-colors cursor-pointer min-w-[32px] flex justify-center" title={isPaused ? "Continuar" : "Pausar"}>
                                {isPaused ? <Play className="w-5 h-5 fill-current text-yellow-400" /> : <Pause className="w-5 h-5 fill-current" />}
                            </button>
                            <button onClick={handleNext} className="p-1.5 text-slate-400 hover:text-white hover:bg-slate-800 rounded-full transition-colors cursor-pointer" title="Próximo">
                                <ChevronRight className="w-5 h-5" />
                            </button>
                        </div>

                        <div className="flex gap-2">
                            {slides.map((_, idx) => (
                                <div 
                                    key={idx} 
                                    onClick={() => { setCurrentSlideIndex(idx); setIsPaused(true); }}
                                    className={`h-2.5 rounded-full transition-all cursor-pointer hover:bg-slate-600 ${
                                        idx === safeIndex 
                                        ? "bg-cyan-400 w-10 shadow-[0_0_10px_rgba(34,211,238,0.5)]" 
                                        : "bg-slate-700 w-2.5"
                                    }`} 
                                />
                            ))}
                        </div>
                    </div>
                </div>
            </div>

            <div className="flex-1 min-h-0 flex flex-col justify-center">
                
                {currentSlide.type === 'PROJECT_MONITORING' && currentSlide.projectData && (
                    <div className="flex-1 grid grid-cols-1 xl:grid-cols-2 gap-8 h-full animate-in fade-in zoom-in-95 duration-700">
                        <div className="flex flex-col gap-4 justify-center h-full">
                            {[
                              { label: 'A FAZER', val: currentSlide.projectData.summary.counts.todo, color: 'text-slate', icon: Circle, ring: 'bg-slate-600' },
                              { label: 'EM PROGRESSO', val: currentSlide.projectData.summary.counts.in_progress, color: 'text-indigo', icon: Clock, ring: 'bg-indigo-500' },
                              { label: 'CONCLUÍDO', val: currentSlide.projectData.summary.counts.done, color: 'text-emerald', icon: CheckCircle2, ring: 'bg-emerald-500' }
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
                            <div className="bg-slate-900/50 rounded-xl p-4 border border-slate-800 flex justify-between items-center mt-2">
                                <span className="text-xl text-slate-400 font-medium">Total de Itens:</span>
                                <span className="text-4xl font-bold text-white">{currentSlide.projectData.summary.total_items}</span>
                            </div>
                        </div>

                        <div className="bg-[#1e293b]/30 border border-slate-800 rounded-3xl p-6 flex flex-col backdrop-blur-md h-full overflow-hidden">
                            <div className="flex items-center gap-3 mb-6 pb-4 border-b border-slate-700/50 shrink-0">
                                <div className="h-4 w-4 bg-cyan-400 rounded-full animate-pulse shadow-[0_0_12px_#22d3ee]"></div>
                                <h2 className="text-2xl font-bold text-slate-100">Detalhes do Progresso</h2>
                            </div>
                            <div className="flex-1 overflow-y-auto pr-2 custom-scrollbar">
                                {currentSlide.projectData.tasks.length > 0 ? (
                                    <div className="flex flex-col gap-4 pb-4">
                                        {currentSlide.projectData.tasks.map((task) => (
                                            <div key={task.id} className="bg-[#020817] p-6 rounded-xl border-l-[6px] border-l-cyan-500 border-slate-800 border flex flex-col gap-3 shadow-md">
                                                <div className="flex justify-between items-start gap-4">
                                                    <h4 className="text-white font-bold text-4xl line-clamp-2 leading-tight">
                                                        {task.title}
                                                    </h4>
                                                    <div className="bg-slate-800 px-6 py-2 rounded-lg text-2xl text-cyan-300 font-bold shrink-0 ml-2 h-fit">
                                                        {task.assignee_name}
                                                    </div>
                                                </div>
                                                <span className="text-slate-500 text-xl flex items-center gap-2 mt-1">
                                                    <Clock className="w-6 h-6" /> 
                                                    Atualizado em {task.updated_at}
                                                </span>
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
                )}

                {currentSlide.type === 'SYSTEM_STATUS' && currentSlide.systemData && (
                    <div className="flex-1 flex flex-col justify-center min-h-0 animate-in fade-in zoom-in-95 duration-700">
                        <div className={`grid gap-6 w-full h-full content-center ${
                            currentSlide.systemData.cards.length === 1 ? "grid-cols-1 max-w-2xl mx-auto" :
                            currentSlide.systemData.cards.length === 2 ? "grid-cols-1 md:grid-cols-2 max-w-5xl mx-auto" :
                            currentSlide.systemData.cards.length === 3 ? "grid-cols-1 md:grid-cols-3" :
                            currentSlide.systemData.cards.length <= 6 ? "grid-cols-2 md:grid-cols-3" : "grid-cols-2 md:grid-cols-4"
                        }`}>
                            {currentSlide.systemData.cards.map((card, idx) => {
                                const Icon = card.icon;
                                return (
                                    <div key={idx} className={`relative rounded-2xl p-8 border flex flex-col items-center justify-center text-center group transition-all duration-500 ${getSystemCardStyle(card.color)} min-h-[250px]`}>
                                        <div className="z-10 flex flex-col items-center">
                                            <div className="mb-4 p-3 rounded-full bg-black/20 border border-white/10">
                                                <Icon className="h-10 w-10 opacity-90" />
                                            </div>
                                            <span className="text-2xl font-bold uppercase tracking-wider mb-2">{card.label}</span>
                                            <span className="text-8xl font-bold leading-none mt-2">{card.total}</span>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                )}
            </div>
        </div>
    </div>
  )
}
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { ScrollArea } from "@/components/ui/scroll-area"; // Import necessário
import type { InProgressTask } from "@/lib/types";

interface InProgressListProps {
  tasks: InProgressTask[];
}

export function InProgressList({ tasks }: InProgressListProps) {
  return (
    // h-full faz o Card esticar até o final da tela (respeitando o flex-1 do pai)
    <Card className="shadow-none border-none bg-transparent h-full flex flex-col mt-2">
      <CardHeader className="px-0 py-2 shrink-0">
        <CardTitle className="text-lg font-bold text-slate-200 flex items-center gap-2">
          <span className="w-1 h-6 bg-cyan-500 rounded-full inline-block shadow-[0_0_8px_rgba(6,182,212,0.5)]"></span>
          Tarefas em Andamento
        </CardTitle>
      </CardHeader>
      
      {/* Conteúdo flexível com scroll escondido */}
      <CardContent className="px-0 flex-1 min-h-0 overflow-hidden">
        <div className="rounded-lg border border-slate-800 bg-[#0f172a] h-full flex flex-col">
          
          {/* Cabeçalho Fixo (Fora do Scroll) */}
          <div className="bg-slate-900/50 border-b border-slate-800 shrink-0">
             <Table>
                <TableHeader>
                  <TableRow className="border-none hover:bg-transparent">
                    <TableHead className="w-[150px] text-slate-400">Projeto</TableHead>
                    <TableHead className="text-slate-400">Tarefa</TableHead>
                    <TableHead className="w-[200px] text-slate-400">Responsável</TableHead>
                  </TableRow>
                </TableHeader>
             </Table>
          </div>

          {/* Área de Scroll apenas para as linhas */}
          <ScrollArea className="flex-1">
            <Table>
              <TableBody>
                {tasks.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={3} className="text-center py-8 text-slate-500">
                      Nenhuma tarefa em andamento.
                    </TableCell>
                  </TableRow>
                ) : (
                  tasks.map((task) => (
                    <TableRow key={task.id} className="border-slate-800 hover:bg-slate-900/50 transition-colors">
                      <TableCell className="w-[150px]">
                        <span className="text-[10px] font-bold bg-indigo-950/50 text-indigo-300 px-2 py-1 rounded border border-indigo-900/50">
                          {task.project}
                        </span>
                      </TableCell>
                      <TableCell className="font-medium text-slate-300">
                        {task.title}
                      </TableCell>
                      <TableCell className="w-[200px]">
                        <div className="flex items-center gap-2">
                          <div className="w-6 h-6 rounded-full bg-slate-800 text-cyan-400 border border-slate-700 flex items-center justify-center text-xs font-bold">
                            {task.assignee_name.charAt(0)}
                          </div>
                          <span className="text-sm text-slate-400">{task.assignee_name}</span>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </ScrollArea>
        </div>
      </CardContent>
    </Card>
  );
}
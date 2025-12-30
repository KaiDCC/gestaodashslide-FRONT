import { useEffect, useState } from "react";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription,
} from "@/components/ui/dialog";
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from "@/components/ui/table";
import { ScrollArea } from "@/components/ui/scroll-area";
// Import type para corrigir o erro de 'type-only import'
import type { StatusCardData, TaskDetail } from "@/lib/types";

async function fetchDetails(project: string, _status: string): Promise<TaskDetail[]> {  await new Promise(resolve => setTimeout(resolve, 500));
  return Array.from({ length: 5 }).map((_, i) => ({
    assignee_name: i % 2 === 0 ? "Kailane" : "Dev Front",
    title: `Tarefa exemplo ${i + 1} para ${project}`,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  }));
}

interface TaskDetailsDialogProps {
  isOpen: boolean;
  onClose: () => void;
  cardData: StatusCardData | null;
}

// ATENÇÃO AQUI: export function (sem default)
export function TaskDetailsDialog({ isOpen, onClose, cardData }: TaskDetailsDialogProps) {
  const [tasks, setTasks] = useState<TaskDetail[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (isOpen && cardData) {
      setLoading(true);
      fetchDetails(cardData.project, cardData.status)
        .then(setTasks)
        .finally(() => setLoading(false));
    }
  }, [isOpen, cardData]);

  if (!cardData) return null;

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-3xl h-[80vh] flex flex-col">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <span className="bg-[#193036] text-white px-2 py-0.5 rounded text-sm">
              {cardData.project}
            </span>
            <span>{cardData.status_label}</span>
          </DialogTitle>
          <DialogDescription>
            Listagem de tarefas - {String(cardData.month).padStart(2, '0')}/{cardData.year}
          </DialogDescription>
        </DialogHeader>

        <div className="flex-1 overflow-hidden mt-4 border rounded-md">
           {loading ? (
             <div className="flex items-center justify-center h-full text-muted-foreground">
               Carregando tarefas...
             </div>
           ) : (
            <ScrollArea className="h-full">
              <Table>
                <TableHeader className="bg-muted/50 sticky top-0">
                  <TableRow>
                    <TableHead>Responsável</TableHead>
                    <TableHead className="w-[50%]">Tarefa</TableHead>
                    <TableHead>Criado em</TableHead>
                    <TableHead>Atualizado em</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {tasks.map((task, index) => (
                    <TableRow key={index}>
                      <TableCell className="font-medium text-[#193036]">{task.assignee_name}</TableCell>
                      <TableCell>{task.title}</TableCell>
                      <TableCell className="text-xs text-muted-foreground">
                        {new Date(task.created_at).toLocaleDateString('pt-BR')}
                      </TableCell>
                      <TableCell className="text-xs text-muted-foreground">
                        {new Date(task.updated_at).toLocaleDateString('pt-BR')}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </ScrollArea>
           )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
export interface ProjectSummaryData {
  project_name: string;
  // A label de período sai do card visualmente, mas pode manter no dado se quiser
  period_label: string; 
  counts: {
    todo: number;
    in_progress: number;
    done: number;
    // blocked foi removido
  };
  total_items: number;
}

export interface InProgressTask {
  id: string;
  project: string;
  title: string;
  assignee_name: string;
  updated_at: string;
}
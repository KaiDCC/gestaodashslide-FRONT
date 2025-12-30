import * as React from "react"
import { Navbar } from './Navbar';
import { Toaster } from 'sonner';

export function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    // FIX: bg-[#020817] para remover qualquer fundo branco sobrando
    <div className="grid grid-rows-[60px_1fr] h-screen w-screen bg-[#020817] text-slate-100 overflow-hidden">
      
      {/* Navbar Fixa */}
      <div className="row-start-1 row-end-2 sticky top-0 z-10">
        <Navbar />
      </div>
      
      {/* Área de Conteúdo com Scroll Customizado */}
      <main className="row-start-2 row-end-3 overflow-y-auto p-8 scrollbar-thin scrollbar-thumb-slate-800 scrollbar-track-transparent">
        {children}
      </main>

      {/* Notificações em modo Dark */}
      <Toaster richColors position="top-right" theme="dark" />
    </div>
  );
}
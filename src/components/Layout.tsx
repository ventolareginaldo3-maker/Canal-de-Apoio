/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import LogoReginaldo from './LogoReginaldo';
import { 
  ClipboardList, 
  Search, 
  LayoutDashboard, 
  FileEdit, 
  BarChart3, 
  Building2, 
  Lock, 
  Menu, 
  X 
} from 'lucide-react';

const TITLES: Record<string, [string, string]> = {
  registro: ['Registro de Ocorrência', 'Ambiente reservado para relato seguro de situações psicossociais no trabalho.'],
  protocolo: ['Protocolo Gerado', 'Confirmação de recebimento — guarde o número para acompanhar.'],
  consulta: ['Consulta de Andamento', 'Acompanhe o status pelo número de protocolo.'],
  painel: ['Painel Administrativo', 'Triagem técnica, prazos, gravidade e acompanhamento.'],
  caso: ['Avaliação de Caso', 'Parecer psicossocial, retorno ao denunciante e comunicação à empresa.'],
  relatorio: ['Relatórios de Saúde Organizacional', 'Indicadores para prevenção e gestão de risco psicossocial.'],
  empresas: ['Empresas & Canais', 'Gestão de empresas clientes e QR Codes de acesso.']
};

interface LayoutProps {
  currentScreen: string;
  onScreenChange: (screen: string) => void;
  children: React.ReactNode;
  activeCompanyName: string;
  hasActiveCase: boolean;
}

export default function Layout({ 
  currentScreen, 
  onScreenChange, 
  children, 
  activeCompanyName,
  hasActiveCase 
}: LayoutProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const menuItems = [
    { id: 'registro', label: 'Registrar Ocorrência', icon: ClipboardList },
    { id: 'consulta', label: 'Consultar Protocolo', icon: Search },
    { id: 'painel', label: 'Painel Admin', icon: LayoutDashboard },
    ...(hasActiveCase ? [{ id: 'caso', label: 'Avaliar Caso', icon: FileEdit }] : []),
    { id: 'relatorio', label: 'Relatórios de Saúde', icon: BarChart3 },
    { id: 'empresas', label: 'Empresas & Canais', icon: Building2 },
  ];

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col md:flex-row font-sans">
      
      {/* Mobile top bar */}
      <div className="md:hidden flex items-center justify-between p-4 bg-[#0a1e23] border-b border-teal-500/10 z-30 sticky top-0">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded bg-teal-500/10 flex items-center justify-center border border-teal-500/20">
            <Lock className="w-4 h-4 text-teal-400" />
          </div>
          <div>
            <h1 className="text-sm font-bold tracking-tight">Canal Psicossocial</h1>
            <p className="text-[10px] text-teal-300/60">Reginaldo Vêntola</p>
          </div>
        </div>
        <button 
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          className="p-2 text-teal-400 hover:bg-slate-800 rounded-lg"
        >
          {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </button>
      </div>

      {/* Sidebar - Desktop and Slide-over Mobile */}
      <aside className={`
        ${mobileMenuOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'}
        fixed md:static inset-y-0 left-0 w-64 md:w-72 bg-[#091b20] border-r border-teal-500/10 
        p-5 flex flex-col justify-between z-40 transition-transform duration-300 ease-in-out
        h-full min-h-screen md:sticky md:top-0
      `}>
        <div className="space-y-6">
          {/* Header Brand */}
          {/* Header Brand with LogoReginaldo fallback & live uploader */}
          <div className="space-y-4">
            <div className="bg-slate-950 p-4 rounded-xl border border-teal-500/10 flex flex-col items-center text-center space-y-1">
              <LogoReginaldo size="sm" />
              <div className="pt-2.5 border-t border-slate-900/60 w-full text-center">
                <span className="text-[10px] font-bold text-slate-200 block uppercase tracking-wider">Reginaldo Vêntola</span>
                <p className="text-[8px] text-teal-400 font-medium tracking-wide uppercase mt-0.5">Psicanalista • SPMR 0152021/SP</p>
                <p className="text-[7px] text-slate-500 font-mono mt-0.5">Terapias Integrativas</p>
              </div>
            </div>
            
            <div className="px-2">
              <h3 className="text-xs font-bold text-teal-400/80 uppercase tracking-widest">Canal Corporativo</h3>
              <p className="text-[10px] text-slate-400">Acolhimento &amp; Gestão de Conflitos</p>
            </div>
          </div>

          {/* Navigation Menu */}
          <nav className="space-y-1">
            {menuItems.map(item => {
              const Icon = item.icon;
              const isActive = currentScreen === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => {
                    onScreenChange(item.id);
                    setMobileMenuOpen(false);
                  }}
                  className={`
                    w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition duration-150 cursor-pointer
                    ${isActive 
                      ? 'bg-gradient-to-r from-teal-500/20 to-teal-600/5 text-teal-200 border-l-4 border-teal-500 pl-2' 
                      : 'text-slate-400 hover:bg-slate-900/60 hover:text-slate-200'}
                  `}
                >
                  <Icon className={`w-4 h-4 ${isActive ? 'text-teal-400' : 'text-slate-400'}`} />
                  {item.label}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Sidebar Footer */}
        <div className="mt-8 pt-4 border-t border-teal-500/5 text-center text-[10px] text-slate-500 space-y-2">
          <div className="flex items-center justify-center gap-1.5 text-teal-500/60 font-semibold">
            <Lock className="w-3.5 h-3.5" /> Armazenamento Seguro Local
          </div>
          <p className="leading-relaxed">
            Dados confidenciais encriptados e salvos localmente sob controle do responsável técnico.
          </p>
        </div>
      </aside>

      {/* Main container */}
      <div className="flex-1 flex flex-col min-w-0 bg-[#060e12]">
        
        {/* Mobile menu backdrop */}
        {mobileMenuOpen && (
          <div 
            onClick={() => setMobileMenuOpen(false)}
            className="md:hidden fixed inset-0 bg-black/60 z-30"
          ></div>
        )}

        {/* App Header */}
        <header className="bg-slate-900/40 backdrop-blur-sm border-b border-teal-500/5 px-6 py-4 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 sticky top-0 md:relative z-20">
          <div className="space-y-1">
            <h2 className="text-xl font-bold text-slate-100 flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-teal-500 inline-block"></span>
              {TITLES[currentScreen] ? TITLES[currentScreen][0] : 'Canal Psicossocial'}
            </h2>
            <p className="text-xs text-slate-400">
              {TITLES[currentScreen] ? TITLES[currentScreen][1] : 'Ambiente seguro e em conformidade técnica.'}
            </p>
          </div>
          
          <div className="flex items-center gap-2">
            <div className="px-3 py-1.5 rounded-lg bg-teal-950/20 border border-teal-500/10 text-xs text-teal-400 font-semibold">
              Empresa ativa: <span className="text-slate-200 font-bold ml-1">{activeCompanyName}</span>
            </div>
          </div>
        </header>

        {/* Dynamic Screen Content */}
        <main className="flex-1 p-6 overflow-y-auto max-w-7xl w-full mx-auto">
          {children}
        </main>

        {/* Professional Footer */}
        <footer className="bg-[#04090b] border-t border-teal-500/5 px-6 py-4 text-center text-[10px] text-slate-400 flex flex-col sm:flex-row justify-between items-center gap-2">
          <div>
            <strong>Canal Psicossocial Corporativo</strong> &copy; 2026. Todos os direitos reservados.
          </div>
          <div className="flex flex-col sm:flex-row items-center gap-2 sm:gap-4 text-slate-400">
            <span className="font-medium text-slate-300">Reginaldo Vêntola Terapias Integrativas LTDA • CNPJ 63.372.470/0001-04</span>
            <span className="hidden sm:inline text-slate-700">|</span>
            <span className="text-slate-400 font-mono">Reginaldo Vêntola • SPMR 0152021/SP</span>
            <span className="hidden sm:inline text-slate-700">|</span>
            <span className="text-teal-500/80 font-medium">Segurança da Informação e LGPD</span>
          </div>
        </footer>
      </div>

    </div>
  );
}

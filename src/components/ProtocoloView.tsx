/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { ShieldCheck, Printer, ArrowRight, Camera, HelpCircle } from 'lucide-react';

interface ProtocoloViewProps {
  protocol: string;
  onScreenChange: (screen: string) => void;
}

export default function ProtocoloView({ protocol, onScreenChange }: ProtocoloViewProps) {
  
  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      
      {/* Protocol Banner */}
      <div className="lg:col-span-2 space-y-6">
        <div className="bg-slate-900 rounded-xl border border-teal-500/5 shadow-xl p-6 md:p-8 space-y-6">
          
          <div className="flex items-center gap-3 text-emerald-400">
            <ShieldCheck className="w-8 h-8 shrink-0" />
            <div>
              <h3 className="text-lg font-bold text-slate-100">Ocorrência Registrada com Sucesso</h3>
              <p className="text-xs text-slate-400">Seu relato foi protocolado de forma criptografada sob o sigilo profissional de Reginaldo Vêntola.</p>
            </div>
          </div>

          <hr className="border-teal-500/5" />

          {/* Large Protocol Box */}
          <div className="p-6 md:p-8 bg-gradient-to-r from-teal-950/20 to-teal-900/5 rounded-2xl border border-teal-500/10 text-center space-y-4">
            <span className="text-[10px] text-teal-400 uppercase tracking-widest font-bold block">Seu número de protocolo único</span>
            <div className="text-2xl md:text-4xl font-mono font-extrabold tracking-wider text-teal-200 select-all selection:bg-teal-500/20">
              {protocol}
            </div>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-teal-500/10 text-teal-300 text-xs font-semibold">
              <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-pulse"></span> Triagem Próxima
            </div>
            
            <p className="text-xs text-slate-400 max-w-md mx-auto leading-relaxed">
              📷 <strong>Fotografe, copie ou anote este número agora.</strong> Por motivos de segurança e sigilo, nosso sistema não envia e-mails automáticos e não guarda cookies, impedindo rastreamentos. O protocolo é seu único passaporte de acesso.
            </p>
          </div>

          {/* Action Row */}
          <div className="flex flex-col sm:flex-row gap-3 pt-2">
            <button
              onClick={() => onScreenChange('consulta')}
              className="flex-1 inline-flex items-center justify-center gap-2 px-6 py-3 bg-teal-800 hover:bg-teal-700 text-teal-100 font-bold rounded-xl transition duration-150 cursor-pointer"
            >
              Consultar Status <ArrowRight className="w-4 h-4" />
            </button>
            <button
              onClick={handlePrint}
              className="inline-flex items-center justify-center gap-2 px-6 py-3 bg-slate-950 border border-slate-800 hover:bg-slate-900 text-slate-300 font-semibold rounded-xl transition duration-150 cursor-pointer"
            >
              <Printer className="w-4 h-4" /> Imprimir Comprovante
            </button>
          </div>

        </div>
      </div>

      {/* Timeline/Flow Column */}
      <div className="lg:col-span-1 space-y-6">
        <div className="bg-slate-900 rounded-xl border border-teal-500/5 shadow-xl p-5 space-y-4">
          <h4 className="text-sm font-bold text-teal-400 uppercase tracking-wider flex items-center gap-2">
            <Camera className="w-4.5 h-4.5 text-teal-400" /> Próximos passos planejados
          </h4>
          
          <div className="space-y-4">
            <div className="flex gap-3">
              <span className="w-5 h-5 rounded-full bg-teal-500/10 border border-teal-500/30 text-teal-400 font-mono text-xs flex items-center justify-center shrink-0">1</span>
              <div>
                <p className="text-xs font-bold text-slate-200">Acolhimento imediato</p>
                <p className="text-[11px] text-slate-400 mt-1 leading-relaxed">O ouvidor técnico Reginaldo Vêntola é notificado do preenchimento e inicia a leitura nas primeiras horas.</p>
              </div>
            </div>

            <div className="flex gap-3">
              <span className="w-5 h-5 rounded-full bg-teal-500/10 border border-teal-500/30 text-teal-400 font-mono text-xs flex items-center justify-center shrink-0">2</span>
              <div>
                <p className="text-xs font-bold text-slate-200">Classificação de Risco (Triagem)</p>
                <p className="text-[11px] text-slate-400 mt-1 leading-relaxed">O caso recebe classificação de gravidade e conformidade técnica baseada nas diretrizes psicossociais vigentes.</p>
              </div>
            </div>

            <div className="flex gap-3">
              <span className="w-5 h-5 rounded-full bg-teal-500/10 border border-teal-500/30 text-teal-400 font-mono text-xs flex items-center justify-center shrink-0">3</span>
              <div>
                <p className="text-xs font-bold text-slate-200">Notificação reservada</p>
                <p className="text-[11px] text-slate-400 mt-1 leading-relaxed">O ouvidor emite uma recomendação formal de intervenção ao responsável da empresa sem expor a sua identidade.</p>
              </div>
            </div>

            <div className="flex gap-3">
              <span className="w-5 h-5 rounded-full bg-teal-500/10 border border-teal-500/30 text-teal-400 font-mono text-xs flex items-center justify-center shrink-0">4</span>
              <div>
                <p className="text-xs font-bold text-slate-200">Feedback na aba Consulta</p>
                <p className="text-[11px] text-slate-400 mt-1 leading-relaxed">Você insere seu protocolo e lê as condutas propostas em até 3 dias úteis.</p>
              </div>
            </div>
          </div>
        </div>
      </div>

    </div>
  );
}

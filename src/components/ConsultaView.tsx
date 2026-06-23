/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { ComplaintCase } from '../types';
import { Search, AlertCircle, FileText, CheckCircle2 } from 'lucide-react';

interface ConsultaViewProps {
  cases: ComplaintCase[];
  initialSearch?: string;
  onPostChatMessage?: (protocol: string, sender: 'colaborador' | 'ouvidor', text: string) => void;
}

export default function ConsultaView({ cases, initialSearch = '', onPostChatMessage }: ConsultaViewProps) {
  const [searchTerm, setSearchTerm] = useState(initialSearch);
  const [activeCase, setActiveCase] = useState<ComplaintCase | null>(() => {
    if (initialSearch) {
      const found = cases.find(c => c.protocol.toLowerCase() === initialSearch.trim().toLowerCase());
      return found || null;
    }
    return null;
  });
  const [searched, setSearched] = useState(!!initialSearch);

  // Keep active case updated in real-time if cases array changes (e.g. chat messages added)
  React.useEffect(() => {
    if (activeCase) {
      const updated = cases.find(c => c.protocol === activeCase.protocol);
      if (updated) {
        setActiveCase(updated);
      }
    }
  }, [cases, activeCase]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchTerm.trim()) return;

    const found = cases.find(c => c.protocol.toLowerCase() === searchTerm.trim().toLowerCase());
    setActiveCase(found || null);
    setSearched(true);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'analise': return 'bg-amber-500/10 text-amber-400 border-amber-500/20';
      case 'investigacao': return 'bg-sky-500/10 text-sky-400 border-sky-500/20';
      case 'tratativa': return 'bg-indigo-500/10 text-indigo-400 border-indigo-500/20';
      case 'resolvido': return 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20';
      case 'arquivado': return 'bg-slate-500/10 text-slate-400 border-slate-500/20';
      default: return 'bg-slate-505/10 text-slate-400 border-slate-500/20';
    }
  };

  const getStatusName = (status: string) => {
    switch (status) {
      case 'analise': return 'Em Análise';
      case 'investigacao': return 'Em Investigação';
      case 'tratativa': return 'Em Tratativa/Ação';
      case 'resolvido': return 'Resolvido';
      case 'arquivado': return 'Arquivado';
      default: return '';
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      
      {/* Search Panel */}
      <div className="lg:col-span-1">
        <div className="bg-slate-900 rounded-xl border border-teal-500/5 shadow-xl p-5 space-y-4">
          <h3 className="text-sm font-bold text-slate-200 uppercase tracking-wider">Acompanhar Ocorrência</h3>
          <p className="text-xs text-slate-400 leading-relaxed font-normal">
            Insira o número de protocolo fornecido no momento do registro para consultar a triagem realizada e as providências tomadas.
          </p>

          <form onSubmit={handleSearch} className="space-y-4">
            <div className="space-y-1.5">
              <label htmlFor="lookupProto" className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block">Código do Protocolo</label>
              <input 
                id="lookupProto"
                type="text" 
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="#2026-000001"
                className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-sm text-teal-200 focus:border-teal-500 focus:ring-1 focus:ring-teal-500/50 font-mono tracking-widest text-center"
              />
            </div>
            <button
              type="submit"
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-teal-600 hover:bg-teal-500 text-white font-bold rounded-lg text-sm transition duration-150 shadow-md cursor-pointer"
            >
              <Search className="w-4 h-4" /> Buscar Protocolo
            </button>
          </form>
        </div>
      </div>

      {/* Results Panel */}
      <div className="lg:col-span-2">
        <div className="bg-slate-900 rounded-xl border border-teal-500/5 shadow-xl overflow-hidden min-h-[300px] flex flex-col">
          <div className="border-b border-teal-500/5 px-6 py-4 bg-gradient-to-r from-teal-950/10 to-transparent">
            <h3 className="text-sm font-bold text-slate-100">Resultado da Consulta</h3>
          </div>
          
          <div className="p-6 flex-1 flex flex-col justify-center">
            {!searched ? (
              <div className="text-center text-slate-500 space-y-2 py-10">
                <Search className="w-12 h-12 text-slate-700 mx-auto" />
                <p className="text-sm font-medium">Digite o protocolo à esquerda para carregar as informações.</p>
              </div>
            ) : !activeCase ? (
              <div className="text-center text-rose-400/80 space-y-3 py-10">
                <AlertCircle className="w-12 h-12 text-rose-500/50 mx-auto" />
                <h4 className="text-sm font-bold">Ocorrência Não Encontrada</h4>
                <p className="text-xs text-slate-400 max-w-sm mx-auto leading-relaxed">
                  Verifique se digitou o protocolo exatamente como fornecido anteriormente, incluindo hifens e símbolos, caso possua.
                </p>
              </div>
            ) : (
              <div className="space-y-6">
                
                {/* Header status card */}
                <div className="p-4 bg-slate-950 rounded-xl border border-slate-800 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                  <div className="space-y-1">
                    <span className="text-[10px] text-slate-500 uppercase tracking-widest font-bold">Protocolo Ativo</span>
                    <h4 className="text-lg font-mono font-bold text-teal-300">{activeCase.protocol}</h4>
                  </div>
                  <div className="flex gap-2">
                    <span className={`px-3 py-1 rounded-full border text-xs font-bold leading-normal uppercase tracking-wider ${getStatusColor(activeCase.status)}`}>
                      {getStatusName(activeCase.status)}
                    </span>
                  </div>
                </div>

                {/* Return Message / Feedback */}
                {activeCase.returnMsg ? (
                  <div className="p-4 rounded-xl bg-teal-950/20 border border-teal-400/10 space-y-2">
                    <span className="text-[10px] text-slate-400 uppercase tracking-widest font-bold block">Parecer do Psicanalista</span>
                    <p className="text-sm text-slate-200 leading-relaxed font-normal">{activeCase.returnMsg}</p>
                  </div>
                ) : (
                  <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 text-center text-xs text-slate-400">
                    Ainda não há novas observações públicas publicadas para o seu protocolo. O prazo de avaliação é de até 3 dias úteis.
                  </div>
                )}

                {/* Canal de Diálogo Seguro e Anônimo com o Psicanalista */}
                <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-3">
                  <div className="flex items-center justify-between border-b border-slate-800 pb-2">
                    <span className="text-[10px] text-teal-400 uppercase tracking-widest font-bold block">Canal de Diálogo Clínico Anonimizado (Seguro)</span>
                    <span className="text-[9px] text-emerald-400 bg-emerald-500/10 px-1.5 py-0.5 rounded uppercase font-semibold">Garantia de Sigilo Legal LGPD</span>
                  </div>
                  
                  <div className="space-y-3 max-h-[220px] overflow-y-auto p-1 text-xs">
                    {(!activeCase.anonymousChat || activeCase.anonymousChat.length === 0) ? (
                      <p className="text-slate-500 text-center py-4 italic">Nenhuma mensagem no bate-papo ainda. Escreva abaixo para atualizar Reginaldo de forma 100% segura.</p>
                    ) : (
                      <div className="space-y-2">
                        {activeCase.anonymousChat.map((m, idx) => (
                          <div key={idx} className={`flex flex-col ${m.sender === 'colaborador' ? 'items-end' : 'items-start'}`}>
                            <div className={`p-2.5 rounded-lg max-w-[85%] ${m.sender === 'colaborador' ? 'bg-[#0f2d2a] text-teal-100' : 'bg-slate-900 text-slate-100 border border-slate-800'}`}>
                              <p className="font-normal leading-relaxed">{m.text}</p>
                              <span className="text-[8px] text-slate-500 block text-right mt-1 font-mono">{m.date} — {m.sender === 'colaborador' ? 'Você (Anônimo)' : 'Reginaldo Vêntola (Ouvidor)'}</span>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  {onPostChatMessage && (
                    <div className="flex gap-2 pt-2 border-t border-slate-900">
                      <input 
                        type="text" 
                        placeholder="Escreva sua mensagem anônima ou adicione esclarecimentos..." 
                        id="inputAnonymousChat"
                        className="flex-1 bg-slate-900 border border-slate-850 rounded-lg px-3 py-1.5 text-xs text-slate-200 focus:border-teal-500 placeholder-slate-500"
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') {
                            const input = e.currentTarget;
                            if (input.value.trim() && activeCase) {
                              onPostChatMessage(activeCase.protocol, 'colaborador', input.value.trim());
                              input.value = '';
                            }
                          }
                        }}
                      />
                      <button
                        onClick={(e) => {
                          const input = e.currentTarget.previousElementSibling as HTMLInputElement;
                          if (input && input.value.trim() && activeCase) {
                            onPostChatMessage(activeCase.protocol, 'colaborador', input.value.trim());
                            input.value = '';
                          }
                        }}
                        className="px-3 py-1.5 bg-teal-600 hover:bg-teal-500 text-white rounded-lg text-xs font-bold transition duration-150 cursor-pointer"
                      >
                        Enviar
                      </button>
                    </div>
                  )}
                  <p className="text-[9px] text-slate-500 leading-snug">
                    *Para proteção jurídica plena e conforme as regras do MPT (Ministério Público do Trabalho), este chat reside localmente e não emite alertas externos por e-mail ou SMS ao denunciante, evitando vazamento de dados ("footprints") ou rastreamento de IP do seu navegador. consulte este protocolo periodicamente para respostas.
                  </p>
                </div>

                {/* History Timeline */}
                <div className="space-y-3">
                  <span className="text-[10px] text-slate-400 uppercase tracking-widest font-bold block">Linha do Tempo</span>
                  <ol className="relative border-l border-teal-500/10 ml-2 space-y-4">
                    {activeCase.history.map((h, idx) => (
                      <li key={idx} className="mb-4 ml-6">
                        <span className="absolute -left-1.5 flex items-center justify-center w-3 h-3 bg-teal-500 rounded-full ring-4 ring-slate-950"></span>
                        <time className="text-[10px] font-bold text-teal-400/80 font-mono tracking-wider">{h.date}</time>
                        <p className="text-xs font-semibold text-slate-300 mt-1">{h.text}</p>
                      </li>
                    ))}
                  </ol>
                </div>

              </div>
            )}
          </div>
        </div>
      </div>

    </div>
  );
}

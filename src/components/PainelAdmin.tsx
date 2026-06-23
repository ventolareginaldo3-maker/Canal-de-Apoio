/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Company, ComplaintCase, CaseStatus, CaseSeverity } from '../types';
import { Eye, PlusCircle, Calendar, ShieldAlert, CheckCircle, HelpCircle, Database, Settings, RefreshCw, Wifi, WifiOff, ExternalLink } from 'lucide-react';
import { isFirebaseEnabled, activeConfig } from '../lib/firebase';

interface PainelAdminProps {
  cases: ComplaintCase[];
  companies: Company[];
  onCaseSelect: (protocol: string) => void;
  onLoadSamples: () => void;
}

export default function PainelAdmin({ 
  cases, 
  companies, 
  onCaseSelect, 
  onLoadSamples 
}: PainelAdminProps) {
  
  const [filterCompany, setFilterCompany] = useState<string>('all');
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [filterSeverity, setFilterSeverity] = useState<string>('all');

  const [showDbConfig, setShowDbConfig] = useState(false);
  const [apiKey, setApiKey] = useState(activeConfig.apiKey || '');
  const [authDomain, setAuthDomain] = useState(activeConfig.authDomain || '');
  const [projectId, setProjectId] = useState(activeConfig.projectId || '');
  const [storageBucket, setStorageBucket] = useState(activeConfig.storageBucket || '');
  const [messagingSenderId, setMessagingSenderId] = useState(activeConfig.messagingSenderId || '');
  const [appId, setAppId] = useState(activeConfig.appId || '');
  const [isSaved, setIsSaved] = useState(false);

  const handleSaveConfig = (e: React.FormEvent) => {
    e.preventDefault();
    const newConfig = {
      apiKey: apiKey.trim(),
      authDomain: authDomain.trim(),
      projectId: projectId.trim(),
      storageBucket: storageBucket.trim(),
      messagingSenderId: messagingSenderId.trim(),
      appId: appId.trim()
    };
    localStorage.setItem('canal-psicossocial-firebase-config', JSON.stringify(newConfig));
    setIsSaved(true);
    setTimeout(() => {
      window.location.reload();
    }, 1500);
  };

  const handleClearConfig = () => {
    localStorage.removeItem('canal-psicossocial-firebase-config');
    setIsSaved(true);
    setTimeout(() => {
      window.location.reload();
    }, 1205);
  };

  const statusLabels: Record<CaseStatus, string> = {
    analise: 'Em análise',
    investigacao: 'Em investigação',
    tratativa: 'Em tratativa',
    resolvido: 'Resolvido',
    arquivado: 'Arquivado'
  };

  const getCompanyField = (compId: string, field: keyof Company) => {
    const found = companies.find(c => c.id === compId);
    return found ? found[field] : 'Empresa excluída';
  };

  const diasEmAberto = (c: ComplaintCase) => {
    const dateOf = new Date(c.date);
    const now = new Date();
    const diff = Math.floor((now.getTime() - dateOf.getTime()) / (1000 * 60 * 60 * 24));
    return diff > 0 ? diff : 0;
  };

  const deadlineDays: Record<CaseSeverity, number> = {
    baixa: 10,
    media: 5,
    alta: 3,
    critica: 1,
  };

  const getPrazoDetails = (c: ComplaintCase) => {
    if (['resolvido', 'arquivado'].includes(c.status)) {
      return { label: 'Concluído', color: 'text-emerald-400' };
    }
    const limit = deadlineDays[c.severity] || 5;
    const passed = diasEmAberto(c);
    const remaining = limit - passed;

    if (remaining < 0) {
      return { label: `${Math.abs(remaining)}d em atraso`, color: 'text-rose-500 font-bold' };
    } else if (remaining === 0) {
      return { label: 'Vence hoje!', color: 'text-amber-500 font-bold animate-pulse' };
    } else {
      return { label: `${remaining}d restantes`, color: 'text-teal-400' };
    }
  };

  const filteredCases = cases.filter(c => {
    const matchesComp = filterCompany === 'all' || c.companyId === filterCompany;
    const matchesStatus = filterStatus === 'all' || c.status === filterStatus;
    const matchesSeverity = filterSeverity === 'all' || c.severity === filterSeverity;
    return matchesComp && matchesStatus && matchesSeverity;
  });

  return (
    <div className="space-y-6">

      {/* Firebase Database Sync Card */}
      <div className="bg-slate-900 border border-teal-500/10 p-5 rounded-xl shadow-lg space-y-4">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
          <div className="flex items-center gap-2.5">
            <div className={`p-2 rounded-lg ${isFirebaseEnabled ? 'bg-emerald-500/10 text-emerald-400' : 'bg-amber-500/10 text-amber-400'}`}>
              <Database className="w-5 h-5 animate-pulse" />
            </div>
            <div>
              <h3 className="text-xs font-bold text-slate-200 uppercase tracking-widest block">Sincronização Cloud (Banco de Dados)</h3>
              <div className="flex items-center gap-1.5 mt-0.5">
                {isFirebaseEnabled ? (
                  <>
                    <span className="inline-block w-2.5 h-2.5 rounded-full bg-emerald-400 animate-ping"></span>
                    <span className="text-[11px] font-semibold text-emerald-400">ATIVADO (Sincronizado na Nuvem)</span>
                  </>
                ) : (
                  <>
                    <span className="inline-block w-2 h-2 rounded-full bg-amber-400"></span>
                    <span className="text-[11px] font-semibold text-amber-400">LOCAL (Apenas este Navegador)</span>
                  </>
                )}
              </div>
            </div>
          </div>
          
          <button
            onClick={() => setShowDbConfig(!showDbConfig)}
            className="px-3 py-1.5 bg-slate-950 border border-slate-800 hover:border-slate-700 text-[11px] font-bold text-slate-300 rounded-lg flex items-center gap-1.5 cursor-pointer hover:bg-slate-900 transition"
          >
            <Settings className="w-3.5 h-3.5" />
            {showDbConfig ? 'Recolher Configurações' : 'Configurar Banco de Dados'}
          </button>
        </div>

        {/* Explain the local vs cloud issue clearly */}
        {!isFirebaseEnabled && !showDbConfig && (
          <p className="text-[11px] text-slate-400 leading-relaxed bg-slate-950/40 p-2.5 rounded-lg border border-slate-955">
            💡 <strong>Sincronização com Celular dos Clientes:</strong> Atualmente, os relatos inseridos pelo celular residem na memória local de cada aparelho. Para receber relatos e respondê-los em tempo real tanto no seu computador quanto no celular do Reginaldo Vêntola (Psicanalista), conecte o seu banco de dados Firebase gratuito!
          </p>
        )}

        {showDbConfig && (
          <div className="border-t border-slate-800 pt-4 space-y-4 animate-fadeIn">
            <div className="p-3.5 bg-slate-950 rounded-lg border border-slate-850 space-y-2 text-xs text-slate-400 leading-relaxed">
              <span className="font-bold text-teal-400 block pb-1 border-b border-slate-800/60 flex items-center gap-1.5">
                <RefreshCw className="w-3.5 h-3.5" /> Passo a Passo de Configuração Gratuita:
              </span>
              <ol className="list-decimal list-inside space-y-1.5 pl-1">
                <li>Acesse o <a href="https://console.firebase.google.com" target="_blank" rel="noopener noreferrer" className="text-teal-400 hover:underline inline-flex items-center gap-0.5">Firebase Console <ExternalLink className="w-2.5 h-2.5" /></a> e crie um projeto gratuito clicando em "Adicionar projeto".</li>
                <li>No menu lateral, clique em <strong>Firestore Database</strong> e depois em "Criar banco de dados". Selecione iniciar em "modo de teste" (regras livres).</li>
                <li>Na engrenagem de configurações do projeto (canto superior esquerdo) clique em "Configurações do projeto" e crie um web app clicando no ícone correspondente (<code className="text-slate-300">&lt;/&gt;</code>).</li>
                <li>Copie as credenciais geradas no bloco de código `<code className="text-teal-500">firebaseConfig</code>` e preencha os 6 campos abaixo.</li>
              </ol>
            </div>

            <form onSubmit={handleSaveConfig} className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="text-[10px] font-bold text-slate-300 block uppercase">API Key (apiKey)</label>
                <input
                  type="text"
                  value={apiKey}
                  onChange={(e) => setApiKey(e.target.value)}
                  placeholder="AIzaSyA1..."
                  required
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs text-slate-200 focus:border-teal-500 focus:ring-1 focus:ring-teal-500/50 outline-none"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-bold text-slate-300 block uppercase">Auth Domain (authDomain)</label>
                <input
                  type="text"
                  value={authDomain}
                  onChange={(e) => setAuthDomain(e.target.value)}
                  placeholder="projeto-id.firebaseapp.com"
                  required
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs text-slate-200 focus:border-teal-500 focus:ring-1 focus:ring-teal-500/50 outline-none"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-bold text-slate-300 block uppercase">Project ID (projectId)</label>
                <input
                  type="text"
                  value={projectId}
                  onChange={(e) => setProjectId(e.target.value)}
                  placeholder="projeto-id"
                  required
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs text-slate-200 focus:border-teal-500 focus:ring-1 focus:ring-teal-500/50 outline-none"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-bold text-slate-300 block uppercase">Storage Bucket (storageBucket)</label>
                <input
                  type="text"
                  value={storageBucket}
                  onChange={(e) => setStorageBucket(e.target.value)}
                  placeholder="projeto-id.appspot.com"
                  required
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs text-slate-200 focus:border-teal-500 focus:ring-1 focus:ring-teal-500/50 outline-none"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-bold text-slate-300 block uppercase">Messaging Sender ID</label>
                <input
                  type="text"
                  value={messagingSenderId}
                  onChange={(e) => setMessagingSenderId(e.target.value)}
                  placeholder="987654321012"
                  required
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs text-slate-200 focus:border-teal-500 focus:ring-1 focus:ring-teal-500/50 outline-none"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-bold text-slate-300 block uppercase">App ID (appId)</label>
                <input
                  type="text"
                  value={appId}
                  onChange={(e) => setAppId(e.target.value)}
                  placeholder="1:987654321012:web:abcdef123456"
                  required
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs text-slate-200 focus:border-teal-500 focus:ring-1 focus:ring-teal-500/50 outline-none"
                />
              </div>

              <div className="md:col-span-2 pt-2 flex flex-col sm:flex-row gap-2 justify-end">
                {isFirebaseEnabled && (
                  <button
                    type="button"
                    onClick={handleClearConfig}
                    className="px-4 py-2 bg-rose-950/20 text-rose-400 hover:bg-rose-950/40 border border-rose-500/20 rounded-lg text-xs font-bold transition duration-150 cursor-pointer text-center"
                  >
                    Desconectar Firebase
                  </button>
                )}
                
                <button
                  type="submit"
                  className="px-4 py-2 bg-teal-500 hover:bg-teal-600 text-slate-950 rounded-lg text-xs font-bold transition duration-150 cursor-pointer text-center"
                >
                  Salvar e Conectar
                </button>
              </div>
            </form>

            {isSaved && (
              <div className="p-3 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 rounded-lg text-xs text-center font-semibold">
                ✓ Sincronização configurada com sucesso! Recarregando aplicação...
              </div>
            )}
          </div>
        )}
      </div>

      {/* Filtering Row */}
      <div className="bg-slate-900 p-4 rounded-xl border border-teal-500/5 shadow-md flex flex-col md:flex-row justify-between items-stretch md:items-end gap-4">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 flex-1">
          {/* Company filter */}
          <div className="space-y-1">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block">Filtrar Empresa</span>
            <select
              value={filterCompany}
              onChange={(e) => setFilterCompany(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs text-slate-200 focus:border-teal-500 focus:ring-1 focus:ring-teal-500/50"
            >
              <option value="all">Todas as empresas</option>
              {companies.map(comp => (
                <option key={comp.id} value={comp.id}>{comp.name}</option>
              ))}
            </select>
          </div>

          {/* Status filter */}
          <div className="space-y-1">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block">Filtrar Status</span>
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs text-slate-200 focus:border-teal-500 focus:ring-1 focus:ring-teal-500/50"
            >
              <option value="all">Todos os status</option>
              {Object.entries(statusLabels).map(([k, v]) => (
                <option key={k} value={k}>{v}</option>
              ))}
            </select>
          </div>

          {/* Severity filter */}
          <div className="space-y-1">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block">Filtrar Gravidade</span>
            <select
              value={filterSeverity}
              onChange={(e) => setFilterSeverity(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs text-slate-200 focus:border-teal-500 focus:ring-1 focus:ring-teal-500/50"
            >
              <option value="all">Todas as gravidades</option>
              <option value="baixa">Baixa</option>
              <option value="media">Média</option>
              <option value="alta">Alta</option>
              <option value="critica">Crítica</option>
            </select>
          </div>
        </div>

        {/* Load examples button */}
        <button
          onClick={onLoadSamples}
          className="px-4 py-2 border border-teal-500/30 text-teal-400 hover:bg-teal-500/5 rounded-lg text-xs font-bold transition duration-150 cursor-pointer flex items-center justify-center gap-1.5"
        >
          <PlusCircle className="w-4 h-4" /> Carregar Exemplos
        </button>
      </div>

      {/* Output list table */}
      <div className="bg-slate-900 rounded-xl border border-teal-500/5 shadow-xl overflow-hidden">
        {filteredCases.length === 0 ? (
          <div className="empty py-16 text-center text-slate-500 space-y-2">
            <ShieldAlert className="w-12 h-12 text-slate-700 mx-auto" />
            <p className="text-sm font-medium">Nenhum caso encontrado para os filtros selecionados.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="bg-slate-950 text-slate-400 border-b border-teal-500/5 text-xs font-bold tracking-wider">
                  <th className="p-4">Protocolo</th>
                  <th className="p-4">Empresa</th>
                  <th className="p-4">Tipo</th>
                  <th className="p-4">Gravidade</th>
                  <th className="p-4">Status</th>
                  <th className="p-4">Prazo</th>
                  <th className="p-4">Dias</th>
                  <th className="p-4 text-center">Ações</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-teal-500/5">
                {filteredCases.map((c) => {
                  const pDetails = getPrazoDetails(c);
                  return (
                    <tr 
                      key={c.protocol} 
                      className="hover:bg-slate-950/40 transition duration-150"
                    >
                      <td className="p-4 font-mono font-bold text-teal-400">{c.protocol}</td>
                      <td className="p-4 text-slate-300 font-medium max-w-[150px] truncate">{getCompanyField(c.companyId, 'name')}</td>
                      <td className="p-4 text-slate-350">{c.type}</td>
                      <td className="p-4">
                        <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                          c.severity === 'baixa' ? 'bg-emerald-500/10 text-emerald-400' :
                          c.severity === 'media' ? 'bg-amber-500/10 text-amber-400' :
                          c.severity === 'alta' ? 'bg-orange-500/10 text-orange-400' :
                          'bg-rose-500/10 text-rose-400'
                        }`}>
                          {c.severity}
                        </span>
                      </td>
                      <td className="p-4">
                        <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                          c.status === 'analise' ? 'bg-amber-500/10 text-amber-400' :
                          c.status === 'investigacao' ? 'bg-sky-500/10 text-sky-400' :
                          c.status === 'tratativa' ? 'bg-indigo-500/10 text-indigo-400' :
                          c.status === 'resolvido' ? 'bg-emerald-500/10 text-emerald-400' :
                          'bg-slate-500/10 text-slate-400'
                        }`}>
                          {statusLabels[c.status]}
                        </span>
                      </td>
                      <td className={`p-4 text-xs font-semibold ${pDetails.color}`}>
                        {pDetails.label}
                      </td>
                      <td className="p-4 text-xs text-slate-400">{diasEmAberto(c)}d</td>
                      <td className="p-4 text-center">
                        <button
                          onClick={() => onCaseSelect(c.protocol)}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-teal-500/10 hover:bg-teal-500/20 text-teal-400 hover:text-teal-300 text-xs font-bold rounded-lg transition duration-150 cursor-pointer"
                        >
                          <Eye className="w-3.5 h-3.5" /> Avaliar
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

    </div>
  );
}

/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useMemo } from 'react';
import { Company, ComplaintCase } from '../types';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { Info, BarChart2, TrendingUp, AlertTriangle } from 'lucide-react';

interface RelatoriosProps {
  companies: Company[];
  cases: ComplaintCase[];
  selectedCompanyId: string;
  onCompanyChange: (id: string) => void;
}

export default function Relatorios({ 
  companies, 
  cases, 
  selectedCompanyId, 
  onCompanyChange 
}: RelatoriosProps) {

  const targetCases = useMemo(() => {
    return cases.filter(c => c.companyId === selectedCompanyId);
  }, [cases, selectedCompanyId]);

  // Derived metrics
  const stats = useMemo(() => {
    const total = targetCases.length;
    const resolved = targetCases.filter(c => c.status === 'resolvido').length;
    const ongoing = targetCases.filter(c => !['resolvido', 'arquivado'].includes(c.status)).length;
    const highRisk = targetCases.filter(c => ['alta', 'critica'].includes(c.severity)).length;

    // Type distribution data
    const typesMap: Record<string, number> = {};
    targetCases.forEach(c => {
      typesMap[c.type] = (typesMap[c.type] || 0) + 1;
    });
    const typeData = Object.entries(typesMap).map(([name, value]) => ({ name, value }));

    // Status distribution data
    const statusLabels: Record<string, string> = {
      analise: 'Em análise',
      investigacao: 'Em investigação',
      tratativa: 'Tratativa/Mediação',
      resolvido: 'Resolvidos',
      arquivado: 'Arquivados'
    };
    const statusMap: Record<string, number> = {};
    targetCases.forEach(c => {
      statusMap[c.status] = (statusMap[c.status] || 0) + 1;
    });
    const statusData = Object.entries(statusMap).map(([key, value]) => ({
      name: statusLabels[key] || key,
      value
    }));

    // Severity distribution data
    const severityLabels: Record<string, string> = {
      baixa: 'Baixa',
      media: 'Média',
      alta: 'Alta',
      critica: 'Crítica'
    };
    const severityMap: Record<string, number> = {};
    targetCases.forEach(c => {
      severityMap[c.severity] = (severityMap[c.severity] || 0) + 1;
    });
    const severityData = Object.entries(severityLabels).map(([key, name]) => ({
      name,
      value: severityMap[key] || 0
    }));

    return { total, resolved, ongoing, highRisk, typeData, statusData, severityData };
  }, [targetCases]);

  const COLORS = ['#0f766e', '#0d9488', '#14b8a6', '#2dd4bf', '#5eead4', '#99f6e4'];
  const SEVERITY_COLORS = ['#10b981', '#f59e0b', '#f97316', '#ef4444'];

  return (
    <div className="space-y-6">
      
      {/* Top Filter and Actions */}
      <div className="bg-slate-900 p-4 rounded-xl border border-teal-500/5 shadow-md flex flex-col md:flex-row justify-between items-center gap-4">
        <div className="flex items-center gap-3 w-full md:w-auto">
          <label htmlFor="repCompanySelect" className="text-xs font-bold text-slate-400 uppercase tracking-widest shrink-0">Filtrar para Empresa:</label>
          <select
            id="repCompanySelect"
            value={selectedCompanyId}
            onChange={(e) => onCompanyChange(e.target.value)}
            className="flex-1 bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs text-slate-200 focus:border-teal-500 focus:ring-1 focus:ring-teal-500/50"
          >
            {companies.map(c => (
              <option key={c.id} value={c.id}>{c.name}</option>
            ))}
          </select>
        </div>
        <button
          onClick={() => window.print()}
          className="w-full md:w-auto px-4 py-2 bg-teal-600 hover:bg-teal-500 text-white rounded-lg text-xs font-bold shadow-md transition duration-150 cursor-pointer"
        >
          Exportar Relatório PDF / Imprimir
        </button>
      </div>

      {/* Metrics Row */}
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
        <div className="bg-slate-900 border border-teal-500/5 rounded-xl p-5 shadow-lg flex flex-col justify-between">
          <span className="text-[10px] text-slate-500 uppercase tracking-widest font-bold">Total Recebido</span>
          <span className="text-3xl font-mono font-extrabold text-teal-400 mt-2">{stats.total}</span>
          <span className="text-[10px] text-slate-400 mt-1">Ocorrências registradas</span>
        </div>
        <div className="bg-slate-900 border border-teal-500/5 rounded-xl p-5 shadow-lg flex flex-col justify-between">
          <span className="text-[10px] text-slate-500 uppercase tracking-widest font-bold">Casos Ativos</span>
          <span className="text-3xl font-mono font-extrabold text-amber-500 mt-2">{stats.ongoing}</span>
          <span className="text-[10px] text-slate-400 mt-1">Sob análise ou tratativa</span>
        </div>
        <div className="bg-slate-900 border border-teal-500/5 rounded-xl p-5 shadow-lg flex flex-col justify-between">
          <span className="text-[10px] text-slate-500 uppercase tracking-widest font-bold">Alto Risco</span>
          <span className="text-3xl font-mono font-extrabold text-rose-500 mt-2">{stats.highRisk}</span>
          <span className="text-[10px] text-slate-400 mt-1">Ocorrências Alta/Crítica</span>
        </div>
        <div className="bg-slate-900 border border-teal-500/5 rounded-xl p-5 shadow-lg flex flex-col justify-between">
          <span className="text-[10px] text-slate-500 uppercase tracking-widest font-bold">Resolvidos</span>
          <span className="text-3xl font-mono font-extrabold text-emerald-400 mt-2">{stats.resolved}</span>
          <span className="text-[10px] text-slate-400 mt-1">Média de conclusão: 100%</span>
        </div>
      </div>

      {stats.total === 0 ? (
        <div className="bg-slate-900 border border-teal-500/5 rounded-xl p-16 text-center text-slate-500 space-y-2 shadow-xl">
          <BarChart2 className="w-12 h-12 text-slate-800 mx-auto" />
          <p className="text-sm font-medium">Nenhum dado estatístico acumulado para esta organização ainda.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          
          {/* Chart 1: BarChart by Occurrence Type */}
          <div className="bg-slate-900 border border-teal-500/5 rounded-xl shadow-xl p-5 space-y-4">
            <h4 className="text-xs font-bold text-slate-200 uppercase tracking-wider flex items-center gap-1.5">
              <TrendingUp className="w-4.5 h-4.5 text-teal-400" /> Distribuição de Ocorrências por Tipo
            </h4>
            <div className="h-72 w-full text-xs">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={stats.typeData} layout="vertical" margin={{ left: -10, right: 10 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                  <XAxis type="number" stroke="#64748b" />
                  <YAxis dataKey="name" type="category" width={110} stroke="#64748b" />
                  <Tooltip 
                    contentStyle={{ backgroundColor: '#0f172a', borderColor: '#1e293b', color: '#fff' }}
                    itemStyle={{ color: '#2dd4bf' }}
                  />
                  <Bar dataKey="value" name="Relatos" fill="#14b8a6" radius={[0, 4, 4, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Chart 2: PieChart by Status mapping */}
          <div className="bg-slate-900 border border-teal-500/5 rounded-xl shadow-xl p-5 space-y-4">
            <h4 className="text-xs font-bold text-slate-200 uppercase tracking-wider flex items-center gap-1.5">
              <Info className="w-4.5 h-4.5 text-teal-400" /> Fluxo de Acompanhamento (Status)
            </h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-center">
              <div className="h-60 w-full text-xs">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={stats.statusData}
                      cx="50%"
                      cy="50%"
                      innerRadius={45}
                      outerRadius={65}
                      paddingAngle={3}
                      dataKey="value"
                    >
                      {stats.statusData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip 
                      contentStyle={{ backgroundColor: '#0f172a', borderColor: '#1e293b', color: '#fff' }}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </div>

              {/* Custom Legend */}
              <div className="space-y-2">
                {stats.statusData.map((entry, idx) => (
                  <div key={idx} className="flex justify-between items-center text-xs">
                    <span className="flex items-center gap-2">
                      <span className="w-2.5 h-2.5 rounded-full inline-block" style={{ backgroundColor: COLORS[idx % COLORS.length] }}></span>
                      <span className="text-slate-350">{entry.name}</span>
                    </span>
                    <span className="font-mono text-slate-200 font-bold">{entry.value}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Chart 3: Severity levels */}
          <div className="bg-slate-900 border border-teal-500/5 rounded-xl shadow-xl p-5 space-y-4 lg:col-span-2">
            <h4 className="text-xs font-bold text-slate-200 uppercase tracking-wider flex items-center gap-1.5">
              <AlertTriangle className="w-4.5 h-4.5 text-teal-400" /> Classificação de Gravidades Ocupacionais
            </h4>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-center">
              <div className="md:col-span-2 h-56 w-full text-xs">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={stats.severityData} margin={{ left: -30, right: 10 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                    <XAxis dataKey="name" stroke="#64748b" />
                    <YAxis stroke="#64748b" />
                    <Tooltip contentStyle={{ backgroundColor: '#0f172a', borderColor: '#1e293b', color: '#fff' }} />
                    <Bar dataKey="value" name="Intensidade" fill="#f59e0b" radius={[4, 4, 0, 0]}>
                      {stats.severityData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={SEVERITY_COLORS[index % SEVERITY_COLORS.length]} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>

              <div className="md:col-span-1 p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-2">
                <div className="flex items-start gap-1.5 text-teal-400 font-bold text-[10px] uppercase tracking-wider">
                  <Info className="w-4 h-4 text-teal-400 shrink-0" /> Gestão De Risco Organizacional
                </div>
                <p className="text-[11px] text-slate-400 leading-relaxed font-normal">
                  Níveis de gravidade <strong>alta</strong> e <strong>crítica</strong> indicam riscos imediatos ao colaborador e passivos jurídicos para a corporação. 
                  Recomenda-se ações urgentes de treinamento voltadas à prevenção de assédios, mitigando as taxas acumuladas de sobrecarga psíquica.
                </p>
              </div>
            </div>
          </div>

        </div>
      )}

    </div>
  );
}

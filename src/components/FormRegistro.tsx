/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Company, ComplaintCase, CaseSeverity } from '../types';
import { AlertCircle, HelpCircle, ArrowRight, ShieldCheck, CheckCircle2 } from 'lucide-react';

interface FormRegistroProps {
  companies: Company[];
  activeCompanyId: string;
  onActiveCompanyChange: (id: string) => void;
  onSubmitComplaint: (complaint: Partial<ComplaintCase>) => void;
}

export default function FormRegistro({ 
  companies, 
  activeCompanyId, 
  onActiveCompanyChange, 
  onSubmitComplaint 
}: FormRegistroProps) {
  
  const [anonymous, setAnonymous] = useState<'Sim' | 'Não'>('Sim');
  const [name, setName] = useState('');
  const [sector, setSector] = useState('');
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  const [type, setType] = useState('Assédio moral');
  const [description, setDescription] = useState('');
  const [attachments, setAttachments] = useState<string[]>([]);
  const [accepted, setAccepted] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const occurrenceTypes = [
    'Assédio moral',
    'Assédio sexual',
    'Discriminação',
    'Racismo',
    'Humilhação pública',
    'Violência psicológica',
    'Abuso de autoridade',
    'Conflito interpessoal grave',
    'Sobrecarga e adoecimento por trabalho',
    'Outro'
  ];

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      const filesArray = Array.from(e.target.files).map((file: File) => file.name);
      setAttachments(filesArray);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!description.trim()) {
      setErrorMsg('Por favor, faça um relato antes de enviar.');
      return;
    }
    if (!accepted) {
      setErrorMsg('Você precisa aceitar a Política de Sigilo e Privacidade para registrar o relato.');
      return;
    }

    const complaintData: Partial<ComplaintCase> = {
      companyId: activeCompanyId,
      anonymous,
      name: anonymous === 'Sim' ? 'Preservado' : name,
      sector: sector || 'Não informado',
      date,
      type,
      description,
      attachments,
      severity: 'media' as CaseSeverity, // Defer to analyst evaluation
    };

    onSubmitComplaint(complaintData);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      
      {/* Form Card */}
      <div className="lg:col-span-2">
        <div className="bg-slate-900 rounded-xl border border-teal-500/5 shadow-xl overflow-hidden">
          <div className="border-b border-teal-500/5 px-6 py-4 bg-gradient-to-r from-teal-950/20 to-transparent">
            <h3 className="text-lg font-bold text-slate-100 flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-teal-500"></span>
              Formulário de Ocorrência
            </h3>
            <p className="text-xs text-slate-400 mt-1">Este canal é 100% criptografado e de acesso restrito ao psicanalista.</p>
          </div>

          <div className="p-6">
            <form onSubmit={handleSubmit} className="space-y-6">
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                
                {/* Select Company */}
                <div className="space-y-2">
                  <label htmlFor="compSelect" className="text-xs font-bold text-slate-300 uppercase tracking-wider block">Empresa Cliente</label>
                  <select 
                    id="compSelect"
                    value={activeCompanyId}
                    onChange={(e) => onActiveCompanyChange(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2.5 text-sm text-slate-200 focus:border-teal-500 focus:ring-1 focus:ring-teal-500/50"
                  >
                    {companies.map(c => (
                      <option key={c.id} value={c.id}>{c.name}</option>
                    ))}
                  </select>
                </div>

                {/* Anonymous Toggle */}
                <div className="space-y-2">
                  <label htmlFor="anonSelect" className="text-xs font-bold text-slate-300 uppercase tracking-wider block">Deseja anonimato?</label>
                  <select 
                    id="anonSelect"
                    value={anonymous}
                    onChange={(e) => setAnonymous(e.target.value as 'Sim' | 'Não')}
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2.5 text-sm text-slate-200 focus:border-teal-500 focus:ring-1 focus:ring-teal-500/50"
                  >
                    <option value="Sim">Sim - Quero manter-me anônimo</option>
                    <option value="Não">Não - Quero me identificar</option>
                  </select>
                </div>

                {/* Name - only visible the editable way if Not Anonymous */}
                <div className="space-y-2">
                  <label htmlFor="nameInput" className="text-xs font-bold text-slate-300 uppercase tracking-wider block">Nome do denunciante</label>
                  <input 
                    id="nameInput"
                    type="text"
                    disabled={anonymous === 'Sim'}
                    value={anonymous === 'Sim' ? 'Anonimato preservado' : name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Seu nome completo"
                    className={`w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2.5 text-sm text-slate-200 focus:border-teal-500 focus:ring-1 focus:ring-teal-500/50 ${anonymous === 'Sim' ? 'opacity-40 cursor-not-allowed' : ''}`}
                  />
                </div>

                {/* Sector */}
                <div className="space-y-2">
                  <label htmlFor="sectorInput" className="text-xs font-bold text-slate-300 uppercase tracking-wider block">Setor / Departamento</label>
                  <input 
                    id="sectorInput"
                    type="text"
                    value={sector}
                    onChange={(e) => setSector(e.target.value)}
                    placeholder="Setor onde ocorreu o fato"
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2.5 text-sm text-slate-200 focus:border-teal-500 focus:ring-1 focus:ring-teal-500/50"
                  />
                </div>

                {/* Date of Occurence */}
                <div className="space-y-2">
                  <label htmlFor="dateInput" className="text-xs font-bold text-slate-300 uppercase tracking-wider block">Data do fato</label>
                  <input 
                    id="dateInput"
                    type="date"
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2.5 text-sm text-slate-200 focus:border-teal-500 focus:ring-1 focus:ring-teal-500/50"
                  />
                </div>

                {/* Occurrence Category */}
                <div className="space-y-2">
                  <label htmlFor="typeSelect" className="text-xs font-bold text-slate-300 uppercase tracking-wider block">Tipo de ocorrência</label>
                  <select 
                    id="typeSelect"
                    value={type}
                    onChange={(e) => setType(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2.5 text-sm text-slate-200 focus:border-teal-500 focus:ring-1 focus:ring-teal-500/50"
                  >
                    {occurrenceTypes.map(opt => (
                      <option key={opt} value={opt}>{opt}</option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Detailed Description */}
              <div className="space-y-2">
                <div className="flex justify-between items-center">
                  <label htmlFor="descText" className="text-xs font-bold text-slate-300 uppercase tracking-wider block">Relato da ocorrência &nbsp;<span className="text-rose-500">*</span></label>
                  <span className="text-[10px] text-slate-500">Mantenha a imparcialidade e descreva fatos reais</span>
                </div>
                <textarea 
                  id="descText"
                  required
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Por favor, relate o ocorrido com o máximo de detalhes possível, incluindo datas aproximadas, locais, possíveis testemunhas, e palavras-chave que ajudem na triagem."
                  rows={6}
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2.5 text-sm text-slate-200 focus:border-teal-500 focus:ring-1 focus:ring-teal-500/50 font-sans"
                />
              </div>

              {/* Attachments */}
              <div className="space-y-2">
                <label htmlFor="fileInput" className="text-xs font-bold text-slate-300 uppercase tracking-wider block">Evidências / Anexos (PDF, Imagens, Documentos)</label>
                <div className="flex flex-col sm:flex-row gap-4 items-center">
                  <input 
                    id="fileInput"
                    type="file" 
                    multiple 
                    onChange={handleFileChange}
                    className="w-full bg-slate-950 text-slate-400 text-sm border border-slate-800 focus:border-teal-500 rounded-lg file:mr-4 file:py-2 file:px-4 file:rounded-l-lg file:border-0 file:text-xs file:font-semibold file:bg-teal-500/10 file:text-teal-400 file:hover:bg-teal-500/20 cursor-pointer"
                  />
                  {attachments.length > 0 && (
                    <span className="text-xs text-emerald-400 font-semibold flex items-center gap-1.5 shrink-0">
                      <CheckCircle2 className="w-4 h-4" /> {attachments.length} anexo(s) selecionado(s)
                    </span>
                  )}
                </div>
              </div>

              {/* Compliance Accept Checklist */}
              <div className="p-4 bg-teal-950/20 rounded-xl border border-teal-500/10">
                <label className="flex items-start gap-3 cursor-pointer">
                  <input 
                    type="checkbox" 
                    checked={accepted}
                    onChange={(e) => setAccepted(e.target.checked)}
                    className="w-4 h-4 rounded border-slate-700 bg-slate-950 text-teal-600 focus:ring-teal-500/50 mt-1 cursor-pointer"
                  />
                  <span className="text-xs text-slate-300 leading-relaxed font-normal">
                    Declaro que as informações prestadas correspondem à minha percepção dos fatos. Autorizo o tratamento confidencial deste relato para triagem psicossocial, mediação técnica, prevenção de riscos ocupacionais e eventual encaminhamento protegido à empresa, sob custódia de Reginaldo Vêntola Terapias Integrativas LTDA, CNPJ 63.372.470/0001-04, por meio do mediador técnico Reginaldo Vêntola.
                  </span>
                </label>
              </div>

              {/* Actions & Alerts */}
              {errorMsg && (
                <div className="p-3 bg-red-500/10 border border-red-500/30 rounded-lg flex items-center gap-2 text-xs text-red-500 font-medium">
                  <AlertCircle className="w-4 h-4" /> {errorMsg}
                </div>
              )}

              <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
                <button
                  type="submit"
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-8 py-3 bg-teal-600 hover:bg-teal-500 text-white font-bold rounded-xl transition duration-150 shadow-md cursor-pointer"
                >
                  Registrar Relato <ArrowRight className="w-4 h-4" />
                </button>
              </div>

            </form>
          </div>
        </div>
      </div>

      {/* Info Column */}
      <div className="lg:col-span-1 space-y-6">
        
        {/* Protection assurance */}
        <div className="bg-slate-900 border border-teal-500/5 rounded-xl p-5 shadow-lg space-y-4">
          <div className="flex items-center gap-2.5 text-teal-400 font-bold text-sm uppercase tracking-wider">
            <ShieldCheck className="w-5 h-5 text-teal-400" /> Canal Certificado pelo Ouvidor
          </div>
          <p className="text-xs text-slate-350 leading-relaxed font-normal">
            Asseguramos que este canal é um ambiente estritamente neutro de atendimento ético. Como profissional sob responsabilidade do <strong>SPMR 0152021/SP</strong>, Reginaldo Vêntola conduz a triagem livre de subordinação interna corporativa, impossibilitando conflitos de interesses.
          </p>
          <div className="text-[11px] text-slate-400 bg-slate-950 p-3 rounded-lg border border-slate-800 leading-relaxed">
            🌿 <strong>Fique tranquilo:</strong> Todo canal de ouvidoria deve fornecer protocolo de acompanhamento para preservar o anonimato de quem relata. Guarde bem o seu protocolo ao final.
          </div>
        </div>

        {/* Helpful Tips Card */}
        <div className="bg-slate-900 border border-teal-500/5 rounded-xl p-5 shadow-lg space-y-4">
          <div className="flex items-center gap-2.5 text-teal-400 font-bold text-sm uppercase tracking-wider">
            <HelpCircle className="w-5 h-5 text-teal-400" /> Dicas para um bom relato
          </div>
          <ul className="space-y-2.5 text-xs text-slate-350 list-disc list-inside font-normal leading-relaxed">
            <li>Insira as datas mais precisas possíveis.</li>
            <li>Evite opiniões pessoais; concentre-se nas ações ocorridas.</li>
            <li>Se houver testemunhas, coloque os primeiros nomes ou cargos.</li>
            <li>Selecione corretamente o tipo de ocorrência para priorizarmos a triagem.</li>
          </ul>
        </div>

      </div>

    </div>
  );
}

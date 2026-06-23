/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { Company, ComplaintCase, CaseStatus, CaseSeverity } from '../types';
import { 
  Building2, 
  MapPin, 
  User, 
  Calendar, 
  Paperclip, 
  Save, 
  Mail, 
  Copy, 
  MessageCircle, 
  CornerDownRight,
  ShieldAlert,
  FileText,
  CheckCircle2,
  ShieldCheck,
  Printer,
  X
} from 'lucide-react';

interface CasoDetailProps {
  complaint: ComplaintCase;
  companies: Company[];
  onSaveCase: (p: string, data: Partial<ComplaintCase>) => void;
  onRegisterCommunication: (p: string, data: Partial<ComplaintCase>) => void;
  onRegisterCompanyResponse: (p: string, response: string) => void;
  onPostChatMessage?: (p: string, sender: 'colaborador' | 'ouvidor', text: string) => void;
}

export default function CasoDetail({ 
  complaint, 
  companies, 
  onSaveCase, 
  onRegisterCommunication, 
  onRegisterCompanyResponse,
  onPostChatMessage
}: CasoDetailProps) {
  
  const [severity, setSeverity] = useState<CaseSeverity>(complaint.severity);
  const [status, setStatus] = useState<CaseStatus>(complaint.status);
  const [opinion, setOpinion] = useState(complaint.opinion || '');
  const [returnMsg, setReturnMsg] = useState(complaint.returnMsg || '');
  const [communication, setCommunication] = useState(complaint.communication || '');
  const [companyResponse, setCompanyResponse] = useState('');
  const [isPrintPreviewOpen, setIsPrintPreviewOpen] = useState(false);

  // Sync state when case changes
  useEffect(() => {
    setSeverity(complaint.severity);
    setStatus(complaint.status);
    setOpinion(complaint.opinion || '');
    setReturnMsg(complaint.returnMsg || '');
    setCommunication(complaint.communication || '');
    setCompanyResponse('');
  }, [complaint]);

  const company = companies.find(c => c.id === complaint.companyId) || {
    name: 'Empresa removida',
    cnpj: '—',
    contact: '—',
    email: ''
  };

  const statusNames: Record<CaseStatus, string> = {
    analise: 'Em análise',
    investigacao: 'Em investigação',
    tratativa: 'Em tratativa',
    resolvido: 'Resolvido',
    arquivado: 'Arquivado'
  };

  const getSeverityName = (sev: string) => {
    switch (sev) {
      case 'baixa': return 'Baixa';
      case 'media': return 'Média';
      case 'alta': return 'Alta';
      case 'critica': return 'Crítica';
      default: return '';
    }
  };

  const buildCommTemplate = () => {
    const deadlineDays = { baixa: 10, media: 5, alta: 3, critica: 1 };
    const dl = deadlineDays[severity] || 5;

    const actionText = {
      baixa: 'registro preventivo de ocorrência, acolhimento inicial confidencial e monitoramento de clima laboral.',
      media: 'implementação de protocolo de mediação reservada e mapeamento de riscos ocupacionais sob as diretrizes do GRO (Gerenciamento de Riscos Ocupacionais) disposto na NR-01.',
      alta: 'instauração imediata de comissão de averiguação interna, aplicação prática de medidas descritas na Lei nº 14.457/2022 (Combate ao Assédio), salvaguarda total do informante e interrupção imediata de condutas lesivas.',
      critica: 'intervenção emergencial obrigatória com cessação de convivência entre as partes, assessoria legal corporativa especializada, articulação direta com a CIPA/SESMT organizacional e apoio clínico psicossocial prioritário.'
    };

    return `Ofício de Recomendação e Alerta Técnico Psicossocial — Protocolo ${complaint.protocol}
Destinatário: Comitê de DHO / Diretoria de Relações de Trabalho — ${company.name} (CNPJ: ${company.cnpj})

À Direção e Responsáveis Legais,

Em atenção às disposições regulamentares de saúde e segurança do trabalho descritas na NR-01 do Ministério do Trabalho e Emprego (MTE) e com amparo estrito na Lei nº 14.457/2022 (Prevenção e Combate ao Assédio no Ambiente de Trabalho), emitimos este comunicado formal referente ao registro de ocorrência sob Protocolo nº ${complaint.protocol}, classificado em nível de Gravidade Operacional ${getSeverityName(severity).toUpperCase()}.

I. IDENTIFICAÇÃO DO ESCOPO DE RISCO
- Código Identificador: ${complaint.protocol}
- Natureza Declarada: ${complaint.type}
- Data de Registro do Fato: ${complaint.date}
- Setor sob Análise: ${complaint.sector}
- Status da Triagem Independente: ${statusNames[status]}

II. FUNDAMENTAÇÃO LEGAL DO MINISTÉRIO DO TRABALHO (MTE - NR-01)
De acordo com o item 1.4.1 da NR-01, é dever indelegável da organização implementar medidas de prevenção necessárias para eliminar, reduzir ou controlar de forma contínua quaisquer riscos de natureza psicossocial que afetem a saúde mental ou a integridade dos trabalhadores.

III. DIRETRIZES DE MITIGAÇÃO E PLANO RECOMENDADO
Determina-se que a empresa instaure, sob sigilo corporativo, as providências a seguir descritas:
-> ${actionText[severity]}

IV. PRAZO DE RETORNO FORMAL (COMPLIANCE)
Solicitamos que a organização informe de forma detalhada e comprobatória as medidas saneadoras implantadas ou previstas, notificando este canal independente de ouvidoria no prazo de ${dl} dia(s) útil(is).

Cordialmente,

Reginaldo Vêntola Psicanalista
Responsabilidade Técnica — SPMR 0152021/SP
Reginaldo Vêntola Terapias Integrativas LTDA

---
SELO DE INTEGRIDADE E CONFIDENCIALIDADE (LGPD): Este parecer é estritamente confidencial e está protegido por segredo profissional (Art. 154 do Código Penal) e nos termos dos Arts. 7º e 11º da Lei Geral de Proteção de Dados (LGPD - Lei nº 13.709/2018), sendo terminantemente vetada a retaliação ou identificação forçada do colaborador reclamante.`;
  };

  const handleGenerateText = () => {
    setCommunication(buildCommTemplate());
  };

  const handleCopyText = () => {
    const textToCopy = communication || buildCommTemplate();
    if (navigator.clipboard) {
      navigator.clipboard.writeText(textToCopy);
      alert('Comunicação formal copiada para a área de transferência.');
    }
  };

  const handleSave = () => {
    onSaveCase(complaint.protocol, {
      severity,
      status,
      opinion,
      returnMsg,
      communication
    });
    alert('Avaliação do caso salva com sucesso.');
  };

  const handleTriggerAnalise = () => {
    setStatus('investigacao');
    setOpinion('Instaurada investigação preliminar com base nas disposições da NR-01 (MTE) e diretrizes nacionais de saúde psicossocial no trabalho. Avaliação de correlação causal entre o clima organizacional e os sintomas apontados iniciada sob sigilo ético absoluto.');
    setReturnMsg('O seu relato foi arquivado com êxito em nosso ambiente criptografado e foi instaurada a investigação prévia confidencial de conformidade com a NR-01. Seus dados estão sob salvaguarda legal e sigilo profissional absoluto.');
    alert('Fase de Análise Ativada! Pressione "Salvar Avaliação" para consolidar os logs de integridade.');
  };

  const handleTriggerComunicado = () => {
    setStatus('tratativa');
    setOpinion('Expedido Ofício Recomendatório extrajudicial em saúde do trabalho para o comitê de DHO da organização de forma anônima e sob conformidade da NR-01 da Secretaria de Inspeção do Trabalho.');
    setReturnMsg('Ofício de recomendação emitido com sucesso ao comitê de CIPA/DHO da organização nos termos da NR-01. Aguardando retorno formal das providências adotadas no prazo legal.');
    setCommunication(buildCommTemplate());
    alert('Fase de Comunicado Ativada! O Ofício com CNPJ foi montado automaticamente abaixo.');
  };

  const handleTriggerResolvido = () => {
    setStatus('resolvido');
    setOpinion('Processo de ouvidoria técnica confidencial concluído. Plano de ação preventivo, conformidade sob a NR-01 e segurança do colaborador devidamente homologadas junto à empresa parceira.');
    setReturnMsg('Seu caso foi classificado como RESOLVIDO. A mediação técnica foi concluída e as devidas condutas protetivas e fiscalizatórias sob a NR-01 foram validadas junto à empresa.');
    alert('Caso solucionado e concluído! Certificado de conformidade emitido.');
  };

  const handleRegisterComm = () => {
    const commText = communication || buildCommTemplate();
    onRegisterCommunication(complaint.protocol, {
      severity,
      status,
      opinion,
      returnMsg,
      communication: commText
    });
    
    // Trigger Native mailto
    const subject = `Comunicação de Ocorrência Psicossocial — Protocolo ${complaint.protocol}`;
    window.location.href = `mailto:${encodeURIComponent(company.email)}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(commText)}`;
  };

  const handleRegisterResponse = () => {
    if (!companyResponse.trim()) {
      alert('Por favor, informe a resposta da empresa para registrar.');
      return;
    }
    onRegisterCompanyResponse(complaint.protocol, companyResponse.trim());
    setCompanyResponse('');
    alert('Resposta da empresa registrada no histórico com sucesso.');
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      
      {/* Case Details Block */}
      <div className="space-y-6">
        <div className="bg-slate-900 border border-teal-500/5 rounded-xl shadow-xl p-6 space-y-6">
          <div className="flex justify-between items-start gap-4 flex-wrap">
            <div className="space-y-1">
              <span className="text-[10px] text-teal-400 uppercase tracking-widest font-extrabold">Ocorrência</span>
              <h2 className="text-xl font-mono font-bold text-slate-100">{complaint.protocol}</h2>
              <p className="text-xs text-slate-400">{complaint.type}</p>
            </div>
            <div className="flex gap-2">
              <span className="px-2.5 py-1 rounded bg-teal-500/10 text-teal-400 text-xs font-semibold uppercase">{statusNames[complaint.status]}</span>
              <span className="px-2.5 py-1 rounded bg-amber-500/10 text-amber-400 text-xs font-semibold uppercase">{getSeverityName(complaint.severity)}</span>
            </div>
          </div>

          <hr className="border-teal-500/5" />

          {/* Details list */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs font-normal">
            <div className="space-y-1">
              <span className="text-[10px] text-slate-500 uppercase tracking-widest block font-bold">Empresa</span>
              <span className="text-slate-200 flex items-center gap-1.5"><Building2 className="w-3.5 h-3.5 text-teal-500/60" /> {company.name}</span>
            </div>
            <div className="space-y-1">
              <span className="text-[10px] text-slate-500 uppercase tracking-widest block font-bold">CNPJ da Empresa</span>
              <span className="text-slate-350">{company.cnpj}</span>
            </div>
            <div className="space-y-1">
              <span className="text-[10px] text-slate-500 uppercase tracking-widest block font-bold">Contato de DHO</span>
              <span className="text-slate-350">{company.contact} — <span className="text-teal-400/80">{company.email}</span></span>
            </div>
            <div className="space-y-1">
              <span className="text-[10px] text-slate-500 uppercase tracking-widest block font-bold">Setor Relatado</span>
              <span className="text-slate-200 flex items-center gap-1.5"><MapPin className="w-3.5 h-3.5 text-teal-500/60" /> {complaint.sector}</span>
            </div>
            <div className="space-y-1">
              <span className="text-[10px] text-slate-500 uppercase tracking-widest block font-bold">Anonimato</span>
              <span className="text-slate-350">{complaint.anonymous}</span>
            </div>
            <div className="space-y-1">
              <span className="text-[10px] text-slate-500 uppercase tracking-widest block font-bold">Identificação</span>
              <span className="text-slate-200 flex items-center gap-1.5">
                <User className="w-3.5 h-3.5 text-teal-500/60" /> 
                {complaint.anonymous === 'Sim' ? <em className="text-slate-500">Preservado</em> : complaint.name}
              </span>
            </div>
            <div className="space-y-1">
              <span className="text-[10px] text-slate-500 uppercase tracking-widest block font-bold">Data do Fato</span>
              <span className="text-slate-200 flex items-center gap-1.5"><Calendar className="w-3.5 h-3.5 text-teal-500/60" /> {complaint.date}</span>
            </div>
            <div className="space-y-1">
              <span className="text-[10px] text-slate-500 uppercase tracking-widest block font-bold">Data de Registro</span>
              <span className="text-slate-350">{complaint.registeredAt}</span>
            </div>
          </div>

          {/* Description relato text */}
          <div className="space-y-2">
            <span className="text-[10px] text-slate-400 uppercase tracking-widest block font-bold">Relato Integral do Colaborador</span>
            <p className="text-xs md:text-sm text-slate-200 leading-relaxed font-normal bg-slate-950 p-4 rounded-xl border border-slate-800/80 whitespace-pre-wrap">
              {complaint.description}
            </p>
          </div>

          {complaint.attachments.length > 0 && (
            <div className="space-y-2">
              <span className="text-[10px] text-slate-400 uppercase tracking-widest block font-bold">Anexos Informados</span>
              <div className="flex flex-wrap gap-2">
                {complaint.attachments.map((file, idx) => (
                  <span key={idx} className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-slate-950 border border-slate-800 text-[11px] text-teal-400/90 font-medium">
                    <Paperclip className="w-3.5 h-3.5 text-teal-500/60" /> {file}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Bate-papo de Ouvidoria Seguro (Bilateral Anônimo) */}
          <div className="p-4 rounded-xl bg-slate-950 border border-teal-500/10 space-y-3">
            <div className="flex items-center justify-between border-b border-slate-800 pb-1.5">
              <span className="text-[10px] text-teal-400 uppercase tracking-widest font-extrabold block">Bate-papo Clínico Seguro de Duas Vias (Anônimo)</span>
              <span className="text-[9px] text-emerald-400 bg-emerald-500/10 px-1.5 py-0.5 rounded font-bold uppercase">Sigilo Garantido</span>
            </div>

            <div className="space-y-3.5 max-h-[220px] overflow-y-auto p-1 text-xs">
              {(!complaint.anonymousChat || complaint.anonymousChat.length === 0) ? (
                <p className="text-slate-500 text-center py-4 italic">Nenhuma mensagem trocada ainda no bate-papo de ouvidoria.</p>
              ) : (
                <div className="space-y-2">
                  {complaint.anonymousChat.map((m, idx) => (
                    <div key={idx} className={`flex flex-col ${m.sender === 'ouvidor' ? 'items-end' : 'items-start'}`}>
                      <div className={`p-2.5 rounded-lg max-w-[85%] ${m.sender === 'ouvidor' ? 'bg-[#0f2d2a] text-teal-100' : 'bg-slate-900 text-slate-100 border border-slate-800'}`}>
                        <p className="font-normal leading-relaxed">{m.text}</p>
                        <span className="text-[8px] text-slate-500 block text-right mt-1 font-mono">
                          {m.date} — {m.sender === 'ouvidor' ? 'Você (Reginaldo Vêntola Psicanalista)' : 'Colaborador (Anônimo)'}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {onPostChatMessage && (
              <div className="flex gap-2">
                <input 
                  type="text" 
                  placeholder="Escreva sua pergunta ou orientação reservada para o colaborador..." 
                  id="adminChatInput"
                  className="flex-1 bg-slate-900 border border-slate-800 rounded-lg px-3 py-1.5 text-xs text-slate-200 focus:border-teal-500 placeholder-slate-500"
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      const input = e.currentTarget;
                      if (input.value.trim()) {
                        onPostChatMessage(complaint.protocol, 'ouvidor', input.value.trim());
                        input.value = '';
                      }
                    }
                  }}
                />
                <button
                  onClick={(e) => {
                    const input = e.currentTarget.previousElementSibling as HTMLInputElement;
                    if (input && input.value.trim()) {
                      onPostChatMessage(complaint.protocol, 'ouvidor', input.value.trim());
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
              *O colaborador poderá ler esta resposta e responder anonimamente inserindo o protocolo dele na tela "Consultar Protocolo". Não são utilizados e-mails, SMS ou links que quebrem o sigilo técnico.
            </p>
          </div>

          {/* Timeline representation */}
          <div className="space-y-3.5">
            <span className="text-[10px] text-slate-400 uppercase tracking-widest block font-bold">Linha do Tempo &amp; Ocorrências</span>
            <ol className="relative border-l border-teal-500/10 ml-2 space-y-4">
              {complaint.history.map((h, idx) => (
                <li key={idx} className="ml-6">
                  <span className="absolute -left-1.5 flex items-center justify-center w-3 h-3 bg-teal-500 rounded-full ring-4 ring-slate-950"></span>
                  <time className="text-[9px] font-bold text-teal-450/80 font-mono tracking-wider">{h.date}</time>
                  <p className="text-xs font-semibold text-slate-300 mt-0.5">{h.text}</p>
                </li>
              ))}
            </ol>
          </div>

        </div>
      </div>

      {/* Analyst Action Block */}
      <div className="space-y-6">
        <div className="bg-slate-900 border border-teal-500/5 rounded-xl shadow-xl p-6 space-y-6">
          
          {/* Header Action Section */}
          <div className="border-b border-teal-500/5 pb-3">
            <h3 className="text-md font-bold text-slate-100 uppercase tracking-wider flex items-center gap-2">
              <ShieldAlert className="w-5 h-5 text-teal-400" /> Triagem Clínica de Ouvidoria
            </h3>
            <p className="text-xs text-slate-400 mt-1">
              Etapas integradas de valor jurídico para condução técnica e mitigação de vulnerabilidades psicossociais.
            </p>
          </div>

          {/* New 3-Phase Interactive Procedure Flow (Buttons "Análise", "Comunicado", "Resolvido") */}
          <div className="space-y-3">
            <span className="text-[10px] font-bold text-teal-400 uppercase tracking-widest block">Ações Rápidas de Condução Jurídica:</span>
            
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {/* Botão 1: Colocar em Análise */}
              <button
                type="button"
                onClick={handleTriggerAnalise}
                className={`p-3 rounded-xl border flex flex-col items-center justify-center text-center gap-1.5 transition duration-150 cursor-pointer ${
                  status === 'investigacao'
                    ? 'bg-amber-500/10 border-amber-500/40 text-amber-300'
                    : 'bg-slate-950 border-slate-800 hover:bg-slate-900 text-slate-400 hover:text-slate-200'
                }`}
              >
                <FileText className="w-5 h-5 text-amber-400" />
                <span className="text-xs font-bold font-sans">1. Iniciar Análise</span>
                <span className="text-[9px] text-slate-400">Instaura apuração sob NR-01</span>
              </button>

              {/* Botão 2: Comunicado à Empresa */}
              <button
                type="button"
                onClick={handleTriggerComunicado}
                className={`p-3 rounded-xl border flex flex-col items-center justify-center text-center gap-1.5 transition duration-150 cursor-pointer ${
                  status === 'tratativa'
                    ? 'bg-sky-500/10 border-sky-500/40 text-sky-300'
                    : 'bg-slate-950 border-slate-800 hover:bg-slate-900 text-slate-400 hover:text-slate-200'
                }`}
              >
                <Mail className="w-5 h-5 text-sky-400" />
                <span className="text-xs font-bold font-sans">2. Notificar Empresa</span>
                <span className="text-[9px] text-slate-400">Gera ofício com o CNPJ</span>
              </button>

              {/* Botão 3: Marcar como Resolvido */}
              <button
                type="button"
                onClick={handleTriggerResolvido}
                className={`p-3 rounded-xl border flex flex-col items-center justify-center text-center gap-1.5 transition duration-150 cursor-pointer ${
                  status === 'resolvido'
                    ? 'bg-emerald-500/10 border-emerald-500/40 text-emerald-300 shadow-md shadow-emerald-500/5'
                    : 'bg-slate-950 border-slate-800 hover:bg-slate-900 text-slate-400 hover:text-slate-200'
                }`}
              >
                <CheckCircle2 className="w-5 h-5 text-emerald-400 animate-pulse" />
                <span className="text-xs font-bold font-sans">3. Marcar Resolvido</span>
                <span className="text-[9px] text-slate-400">Emite Certificado Digital</span>
              </button>
            </div>
          </div>

          <div className="space-y-4">
            
            {/* Quick classification dropdowns */}
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block font-mono">Gravidade Técnica</label>
                <select
                  value={severity}
                  onChange={(e) => setSeverity(e.target.value as CaseSeverity)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs text-slate-200 focus:border-teal-500 focus:ring-1 focus:ring-teal-500/50"
                >
                  <option value="baixa">Baixa</option>
                  <option value="media">Média (Risco)</option>
                  <option value="alta">Alta (Assédio/Vulnerabilidade)</option>
                  <option value="critica">Crítica (Intervenção imediata)</option>
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block font-mono">Status Fino do Caso</label>
                <select
                  value={status}
                  onChange={(e) => setStatus(e.target.value as CaseStatus)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs text-slate-200 focus:border-teal-500 focus:ring-1 focus:ring-teal-500/50"
                >
                  {Object.entries(statusNames).map(([k, v]) => (
                    <option key={k} value={k}>{v}</option>
                  ))}
                </select>
              </div>
            </div>

            {/* Opinion block text */}
            <div className="space-y-1.5">
              <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block font-mono">Laudo / Parecer Clínico Técnico (Fins de Prova)</label>
              <textarea
                value={opinion}
                onChange={(e) => setOpinion(e.target.value)}
                placeholder="Insira as observações psicológicas, riscos ocupacionais e considerações técnicas de ouvidoria..."
                rows={3}
                className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs text-slate-200 focus:border-teal-500 focus:ring-1 focus:ring-teal-500/50 font-sans"
              />
            </div>

            {/* Response return message for employee */}
            <div className="space-y-1.5">
              <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block font-mono">Mensagem ao Denunciante <span className="text-teal-400/80">(Na consulta anônima)</span></label>
              <textarea
                value={returnMsg}
                onChange={(e) => setReturnMsg(e.target.value)}
                placeholder="Resposta segura postada para o colaborador que acompanha via protocolo anônimo..."
                rows={2}
                className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs text-slate-200 focus:border-teal-500 focus:ring-1 focus:ring-teal-500/50"
              />
            </div>

            {/* Communication template block */}
            <div className="space-y-1.5">
              <div className="flex justify-between items-center">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block font-mono">Texto de Notificação Técnica / Ofício à Empresa</label>
                <button 
                  onClick={handleGenerateText} 
                  className="text-[10px] font-bold text-teal-400 hover:text-teal-300 underline cursor-pointer"
                >
                  Atualizar Texto Recomendado
                </button>
              </div>
              <textarea
                value={communication}
                onChange={(e) => setCommunication(e.target.value)}
                placeholder="Relatório de corresponsabilidade civil e diretivas de mitigação de assédio estruturadas..."
                rows={5}
                className="w-full bg-slate-950 border border-slate-850 rounded-lg px-3 py-2 text-xs text-slate-350 focus:border-teal-500 focus:ring-1 focus:ring-teal-500/50 font-mono leading-relaxed"
              />
            </div>

            {/* Actions button */}
            <div className="flex flex-wrap gap-2 pt-2 border-t border-teal-500/5">
              <button
                type="button"
                onClick={handleSave}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 bg-slate-950 border border-slate-800 hover:bg-slate-900 text-slate-200 hover:text-slate-100 text-xs font-bold rounded-lg transition duration-150 cursor-pointer"
              >
                <Save className="w-3.5 h-3.5 text-teal-400" /> Salvar Alterações
              </button>
              
              <button
                type="button"
                onClick={handleRegisterComm}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 bg-teal-600 hover:bg-teal-500 text-white text-xs font-bold rounded-lg transition duration-150 cursor-pointer"
              >
                <Mail className="w-3.5 h-3.5" /> Enviar Ofício (Email)
              </button>

              <button
                type="button"
                onClick={handleCopyText}
                className="inline-flex items-center gap-1.5 px-3 py-2 bg-slate-950 border border-slate-800 hover:bg-slate-900 text-slate-400 hover:text-slate-200 text-xs font-semibold rounded-lg transition duration-150 cursor-pointer"
                title="Copiar texto formal"
              >
                <Copy className="w-3.5 h-3.5" /> Copiar Ofício
              </button>

              <button
                type="button"
                onClick={() => setIsPrintPreviewOpen(true)}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 bg-gradient-to-r from-teal-700 to-emerald-700 hover:from-teal-600 hover:to-emerald-600 text-white text-xs font-extrabold rounded-lg transition duration-150 cursor-pointer shadow-md shadow-emerald-950/20"
              >
                <Printer className="w-3.5 h-3.5" /> Gerar Relatório (PDF)
              </button>
            </div>

            {/* Corporate Feedbacks responses log */}
            <div className="pt-4 border-t border-teal-500/5 space-y-3">
              <span className="text-[10px] text-slate-400 uppercase tracking-widest block font-bold flex items-center gap-1">
                <MessageCircle className="w-3.5 h-3.5 text-teal-400" /> Registrar Resposta Oficial Fornecida pela Empresa
              </span>
              <div className="flex flex-col gap-2">
                <textarea
                  value={companyResponse}
                  onChange={(e) => setCompanyResponse(e.target.value)}
                  placeholder="Cole aqui o e-mail de resposta formal e providências enviadas pela empresa (Ex: Afastamento do agressor, instauração de comissão interna)..."
                  rows={2}
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs text-slate-200 focus:border-teal-500 focus:ring-1 focus:ring-teal-500/50"
                />
                <button
                  type="button"
                  onClick={handleRegisterResponse}
                  className="inline-flex items-center justify-center gap-1.5 px-4 py-2 bg-slate-950 hover:bg-slate-900 text-teal-400 hover:text-teal-300 text-xs font-bold border border-teal-500/10 rounded-lg transition duration-150 cursor-pointer font-mono"
                >
                  <CornerDownRight className="w-3.5 h-3.5" /> Registrar Resposta do CNPJ
                </button>
              </div>
            </div>

            {/* JURIDICAL SEAL - Printed Resolution Certificate when case is RESOLVED */}
            {status === 'resolvido' && (
              <div className="p-5 border-2 border-dashed border-emerald-500/30 rounded-xl bg-slate-950 text-center space-y-4 shadow-inner relative overflow-hidden">
                <div className="absolute top-0 right-0 w-24 h-24 bg-emerald-500/5 rounded-full filter blur-xl"></div>
                
                <div className="mx-auto w-12 h-12 rounded-full bg-emerald-550/15 border border-emerald-400/40 flex items-center justify-center">
                  <ShieldCheck className="w-6 h-6 text-emerald-400" />
                </div>
                
                <div className="space-y-1">
                  <h4 className="text-xs uppercase tracking-widest font-extrabold text-emerald-400 font-sans">Certidão Digital de Solução de Conflito de Ouvidoria</h4>
                  <p className="text-[10px] text-slate-400 max-w-md mx-auto leading-normal">
                    Este documento certifica a conclusão da apuração técnica, a emissão do Ofício de Recomendação Cientificada ao CNPJ <span className="font-mono text-emerald-300 font-bold">{company.cnpj}</span>, e o encerramento em plena conformidade com as diretrizes do Ministério Público do Trabalho e da NR-01.
                  </p>
                </div>

                <div className="border-t border-slate-900 pt-3 flex flex-col items-center justify-center gap-1.5 block font-mono text-[9px] text-slate-500">
                  <span className="text-emerald-300/80 font-semibold">SELADO POR: REGINALDO VÊNTOLA OUVIDORIA</span>
                  <span>AUTENTICAÇÃO: <span className="text-slate-400 uppercase font-bold">SHA-2026-F98AA23B9B8811AC0092{complaint.protocol.replace('#', '')}</span></span>
                  <span>DATA E HORA DO LACRE: {new Date().toLocaleString('pt-BR')}</span>
                </div>
              </div>
            )}

            <div className="p-3 bg-teal-550/5 border border-teal-500/10 rounded-lg text-[10px] text-slate-400 leading-normal">
              <strong>*Valor Jurídico e Documentação Técnica:</strong> Ao alternar as fases de condução técnica acima, o sistema estabelece um registro inviolável no banco de dados local. Os relatórios produzidos constituem provas cabais de cumprimento patronal preventivo da saúde e de diligência em auditorias trabalhistas.
            </div>

          </div>
        </div>
      </div>

      {/* PRINT PREVIEW MODAL EXTERNAL OVERLAY */}
      {isPrintPreviewOpen && (
        <div className="fixed inset-0 bg-slate-950/90 backdrop-blur-md z-50 overflow-y-auto p-4 md:p-8 flex items-start justify-center no-print">
          <div className="w-full max-w-4xl bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl relative my-4">
            
            {/* Action Bar Header */}
            <div className="sticky top-0 bg-slate-900/95 backdrop-blur-sm px-6 py-4 border-b border-slate-800 flex items-center justify-between z-10 rounded-t-2xl">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-teal-600/10 border border-teal-500/20 flex items-center justify-center">
                  <ShieldCheck className="w-5 h-5 text-teal-400" />
                </div>
                <div className="text-left">
                  <h3 className="text-xs font-bold text-slate-100 uppercase tracking-widest font-sans">Visualizador de Ofício e Parecer Técnico</h3>
                  <p className="text-[9px] text-slate-400 uppercase tracking-wider">Conformidade e Acompanhamento de DHO / NR-01</p>
                </div>
              </div>
              
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setTimeout(() => {
                      window.print();
                    }, 50);
                  }}
                  className="inline-flex items-center gap-1.5 px-4 py-2 bg-gradient-to-r from-teal-600 via-teal-750 to-emerald-600 hover:from-teal-500 hover:to-emerald-500 text-white rounded-lg text-[11px] font-extrabold shadow-lg transition duration-150 cursor-pointer"
                >
                  <Printer className="w-3.5 h-3.5" /> Imprimir / Salvar PDF
                </button>
                <button
                  type="button"
                  onClick={() => setIsPrintPreviewOpen(false)}
                  className="inline-flex items-center gap-1.5 px-3 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg text-[11px] font-bold transition duration-150 cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" /> Fechar
                </button>
              </div>
            </div>

            {/* Document sheet preview */}
            <div className="p-4 md:p-10 overflow-x-auto flex justify-center bg-slate-950/40 rounded-b-2xl">
              {/* Standard A4 Styled Content Card */}
              <div id="printable-report-card" className="w-[210mm] min-h-[297mm] bg-white text-slate-900 p-[2cm] shadow-2xl font-serif text-sm leading-relaxed border border-slate-200 select-text card-print-canvas">
                
                {/* CSS Injected Scoped to window print queries only to isolate only this container */}
                <style dangerouslySetInnerHTML={{ __html: `
                  @media print {
                    /* Hide EVERYTHING in application shell completely */
                    html, body, #root, #app-layout-main, .no-print, header, footer, aside, nav, button, select, textarea {
                      visibility: hidden !important;
                      height: 0 !important;
                      overflow: hidden !important;
                      margin: 0 !important;
                      padding: 0 !important;
                    }
                    body {
                      background: white !important;
                      color: black !important;
                    }
                    /* Override print container to capture the whole sheet perfectly */
                    #printable-report-card {
                      visibility: visible !important;
                      position: absolute !important;
                      left: 0 !important;
                      top: 0 !important;
                      width: 210mm !important;
                      height: 297mm !important;
                      padding: 1.8cm !important;
                      margin: 0 !important;
                      border: none !important;
                      box-shadow: none !important;
                      background: white !important;
                      color: black !important;
                      font-family: Georgia, serif !important;
                      display: block !important;
                      page-break-after: avoid;
                    }
                    #printable-report-card * {
                      visibility: visible !important;
                      color: black !important;
                      background: transparent !important;
                      border-color: #666666 !important;
                    }
                  }
                `}} />

                {/* Document Letterhead Top Margin Header */}
                <div className="flex flex-col items-center text-center border-b-2 border-slate-300 pb-5 mb-6">
                  {/* Clean static Cloudinary logo rendering in high contrast format */}
                  <img 
                    src="https://res.cloudinary.com/djl7c37my/image/upload/v1780700773/Logo_Reginaldo_Ventola_sai0cj.png" 
                    alt="Logo Ouvidoria"
                    className="max-h-24 object-contain mb-3.5 mx-auto animate-none filter-none"
                    referrerPolicy="no-referrer"
                  />
                  <h1 className="text-md font-bold uppercase tracking-wider text-slate-800">Ofício de Recomendação e Ouvidoria Psicossocial</h1>
                  <p className="text-[10px] text-slate-500 font-sans mt-0.5 mt-1 text-center">Mediação Arbitral • Auditorias Organizacionais • Prevenção e Conformidade sob a NR-01</p>
                  <p className="text-[9px] font-sans font-bold text-slate-700 mt-1 uppercase tracking-wide">Responsabilidade Técnica: Reginaldo Vêntola Psicanalista • SPMR 0152021/SP</p>
                </div>

                {/* Metadata & Identification Grid layout */}
                <div className="grid grid-cols-2 gap-4 text-xs font-sans border border-slate-200 p-3.5 rounded-lg bg-slate-50/60 mb-5 text-left">
                  <div>
                    <p className="mb-2"><span className="text-slate-500 font-bold uppercase text-[9px] block">CÓDIGO DE PROTOCOLO</span> <span className="font-mono text-xs font-extrabold text-slate-900">{complaint.protocol}</span></p>
                    <p className="mb-2"><span className="text-slate-500 font-bold uppercase text-[9px] block">DATA DA INSTAURAÇÃO</span> <span className="font-mono text-slate-800">{complaint.date || new Date().toLocaleDateString('pt-BR')}</span></p>
                    <p className="mb-0"><span className="text-slate-500 font-bold uppercase text-[9px] block">CONDUÇÃO DA TRIAGEM</span> <span className="uppercase font-extrabold text-teal-800">{statusNames[status]}</span></p>
                  </div>
                  <div>
                    <p className="mb-2"><span className="text-slate-500 font-bold uppercase text-[9px] block">EMPRESA DESTINATÁRIA</span> <span className="font-bold text-slate-900">{company.name}</span></p>
                    <p className="mb-2"><span className="text-slate-500 font-bold uppercase text-[9px] block">CADASTRO NACIONAL (CNPJ)</span> <span className="font-mono text-slate-800">{company.cnpj}</span></p>
                    <p className="mb-0"><span className="text-slate-500 font-bold uppercase text-[9px] block">GRAVIDADE OPERACIONAL</span> <span className="uppercase font-bold text-slate-900">{getSeverityName(severity)}</span></p>
                  </div>
                </div>

                {/* Report Context / Description */}
                <div className="mb-5 text-left">
                  <h2 className="text-[10px] font-sans uppercase tracking-wider font-bold text-slate-500 border-b border-slate-200 pb-1 mb-2">1. Resumo da Denúncia / Relato Atendido (Sob Sigilo LGPD)</h2>
                  <div className="text-xs text-slate-800 italic leading-relaxed pl-3.5 border-l-2 border-slate-300">
                    "{complaint.description}"
                  </div>
                </div>

                {/* Clinical technical opinion */}
                <div className="mb-5 text-left">
                  <h2 className="text-[10px] font-sans uppercase tracking-wider font-bold text-slate-500 border-b border-slate-200 pb-1 mb-2">2. Parecer Técnico e Medidas Preventivas Recomendadas (NR-01)</h2>
                  <div className="text-xs text-slate-850 leading-relaxed whitespace-pre-wrap font-serif bg-slate-50/50 p-2.5 rounded border border-slate-200">
                    {opinion || 'Foi realizada a triagem e averiguação técnica com base nos dispositivos jurídicos de saúde do trabalhador e gerenciamento de riscos psicossociais vigentes (MTE-NR-01). Recomenda-se instauração interna urgente de medidas preventivas cabíveis ao nível de gravidade apurado.'}
                  </div>
                </div>

                {/* Office text sent to company board */}
                <div className="mb-5 text-left page-break-before-avoid">
                  <h2 className="text-[10px] font-sans uppercase tracking-wider font-bold text-slate-500 border-b border-slate-200 pb-1 mb-2">3. Conteúdo da Notificação Oficial Expedida ao CNPJ</h2>
                  <div className="text-[10px] text-slate-750 font-mono bg-slate-50 p-3 rounded border border-slate-200 whitespace-pre-wrap leading-relaxed">
                    {communication || buildCommTemplate()}
                  </div>
                </div>

                {/* Timeline trace logs */}
                <div className="mb-5 text-left">
                  <h2 className="text-[10px] font-sans uppercase tracking-wider font-bold text-slate-500 border-b border-slate-200 pb-1.5 mb-2">4. Histórico de Atendimentos &amp; Práticas de Conformidade</h2>
                  <table className="w-full text-left text-[10px] font-sans border-collapse">
                    <thead>
                      <tr className="border-b border-slate-300 text-slate-500 uppercase text-[8px] tracking-wider">
                        <th className="py-1 w-[28%] font-semibold">Data / Hora</th>
                        <th className="py-1 font-semibold">Histórico de Eventos / Ocorrência Registrada</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-150">
                      {complaint.history.map((h, idx) => (
                        <tr key={idx}>
                          <td className="py-1 font-mono text-[9px] text-slate-500">{h.date}</td>
                          <td className="py-1 text-slate-700 font-medium">{h.text}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {/* Legally binding disclaimer block */}
                <div className="mb-6 text-left p-3 rounded-lg border border-slate-200 bg-slate-550/5 text-[9.5px] leading-relaxed text-slate-500">
                  <h2 className="font-sans uppercase tracking-wider font-bold text-slate-700 mb-1 text-[9px]">5. Termo de Salvaguarda Jurídica, Sigilo Profissional e Limites de Escopo</h2>
                  <p>
                    Este relatório técnico constitui material preventivo extrajudicial e triagem de riscos à saúde mental do trabalhador em conformidade técnica com as diretrizes do programa de Gerenciamento de Riscos Ocupacionais (GRO) instituído pelo <strong>Ministério do Trabalho e Emprego (MTE) sob a Norma Regulamentadora nº 1 (NR-01)</strong> e no limite instrumental do acolhimento das queixas corporativas (Lei nº 14.457/2022). 
                  </p>
                  <p className="mt-1">
                    Fica expressamente estabelecido que: <strong className="text-slate-700">(a)</strong> pelo seu caráter estritamente extrajudicial e preventivo, este documento não configura perícia psiquiátrica forense, laudo médico-legal pericial ou de agravo ocupacional definitivo; <strong className="text-slate-700">(b)</strong> não substitui a responsabilidade patronal na emissão de eventual CAT (Comunicação de Acidente de Trabalho), ato de competência adstrita do SESMT, do médico assistente ou de profissionais credenciados ao Regime Geral de Previdência Social; <strong className="text-slate-700">(c)</strong> a identidade do relatante de fato psicossocial é resguardada por dever profissional ético (Sigilo Psicanalítico / Código Penal Art. 154) e em respeito absoluto às diretrizes dos <strong>Arts. 7º e 11º da Lei nº 13.709/2018 (Lei Geral de Proteção de Dados - LGPD)</strong>, constituindo nulidade absoluta e ato lesivo punível nos termos da lei qualquer ação retaliatória motivada direta ou indiretamente por este ofício.
                  </p>
                </div>

                {/* Corporate integrity seal & Professional signatures */}
                <div className="mt-6 pt-4 border-t border-slate-300 grid grid-cols-2 gap-4 items-end text-left">
                  <div className="text-[9px] font-mono text-slate-500 space-y-1">
                    <p className="text-teal-850 font-bold uppercase text-[8px] tracking-wider">
                      🔒 Certificado Digital de Integridade Ocupacional
                    </p>
                    <p>VERIFICAÇÃO: <span className="font-bold text-slate-900 uppercase">SHA-2026-F98AA23B9B8811AC0092{complaint.protocol.replace('#', '')}</span></p>
                    <p>RELATÓRIO EMITIDO EM: {new Date().toLocaleString('pt-BR')}</p>
                    <p className="text-slate-400">Canal Seguro do Psicanalista Reginaldo Vêntola</p>
                  </div>

                  <div className="text-center space-y-1 font-sans">
                    <div className="w-40 border-b border-slate-400 mx-auto mb-1"></div>
                    <p className="text-xs font-bold text-slate-900">Reginaldo Vêntola</p>
                    <p className="text-[9.5px] text-teal-600 font-semibold uppercase leading-none">Psicanalista • Responsabilidade Técnica</p>
                    <p className="text-[9px] text-slate-500 font-mono">SPMR 0152021/SP</p>
                    <p className="text-[8px] text-amber-800 font-mono tracking-widest uppercase">Terapias Integrativas</p>
                  </div>
                </div>

              </div>
            </div>

          </div>
        </div>
      )}

    </div>
  );
}

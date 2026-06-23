/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import { Company } from '../types';
import { PlusCircle, Building2, User, Key, Mail, Download, Send, AlertOctagon } from 'lucide-react';
import QRCode from 'qrcode';

interface EmpresasProps {
  companies: Company[];
  activeCompanyId: string;
  onActiveCompanyChange: (id: string) => void;
  onAddCompany: (company: Omit<Company, 'id'> & { id: string }) => void;
}

export default function Empresas({ 
  companies, 
  activeCompanyId, 
  onActiveCompanyChange, 
  onAddCompany 
}: EmpresasProps) {
  
  const [name, setName] = useState('');
  const [cnpj, setCnpj] = useState('');
  const [contact, setContact] = useState('');
  const [email, setEmail] = useState('');
  const [description, setDescription] = useState('');
  const [slug, setSlug] = useState('');
  const [formError, setFormError] = useState('');

  const activeCompany = companies.find(c => c.id === activeCompanyId) || companies[0];

  // Map to hold references to canvases of each company in the list
  const activeCanvasRef = useRef<HTMLCanvasElement | null>(null);

  // Auto-generate slug from name in real time
  const handleNameChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setName(val);
    const generatedSlug = val
      .toLowerCase()
      .normalize('NFD') // remove accents
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '');
    setSlug(generatedSlug);
  };

  // Compile active company QR code on canvas
  useEffect(() => {
    if (activeCanvasRef.current && activeCompany) {
      const url = `${window.location.origin}${window.location.pathname}?empresa=${activeCompany.slug}`;
      QRCode.toCanvas(
        activeCanvasRef.current, 
        url, 
        { 
          width: 180, 
          margin: 1.5,
          color: {
            dark: '#0f766e',  // Teal 700 matching the logo/splash theme
            light: '#ffffff'
          }
        }, 
        (err) => {
          if (err) console.error('Error generating active company QR code:', err);
        }
      );
    }
  }, [activeCompany]);

  const handleAddCompany = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !slug.trim()) {
      setFormError('Nome da empresa e Identificador (slug) são obrigatórios.');
      return;
    }

    const testSlug = slug.trim().toLowerCase();
    if (companies.some(c => c.slug === testSlug || c.id === testSlug)) {
      setFormError('Já existe uma empresa cadastrada com esta slug/identificador.');
      return;
    }

    onAddCompany({
      id: testSlug,
      name: name.trim(),
      cnpj: cnpj.trim() || 'Não informado',
      contact: contact.trim() || 'Não informado',
      email: email.trim() || 'Não informado',
      slug: testSlug,
      description: description.trim() || 'Nenhuma descrição legal definida para esta corporação.'
    });

    // Reset Form
    setName('');
    setCnpj('');
    setContact('');
    setEmail('');
    setDescription('');
    setSlug('');
    setFormError('');
    alert('Empresa cadastrada com sucesso!');
  };

  // Compile full artwork canvas with QR code, brand information, and signoff for download
  const handleDownloadQR = () => {
    if (!activeCanvasRef.current || !activeCompany) return;
    
    const qrSize = activeCanvasRef.current.width;
    const padding = 20;
    const textHeight = 50;

    const outCanvas = document.createElement('canvas');
    outCanvas.width = qrSize + padding * 2;
    outCanvas.height = qrSize + padding * 3 + textHeight;
    const ctx = outCanvas.getContext('2d');

    if (ctx) {
      // Background draw
      ctx.fillStyle = '#f8fafc'; // Slate 50 off-white
      ctx.fillRect(0, 0, outCanvas.width, outCanvas.height);
      
      // Draw actual QR
      ctx.drawImage(activeCanvasRef.current, padding, padding);

      // Title/Labels
      ctx.fillStyle = '#0f172a'; // Slate 900
      ctx.font = 'bold 13px Arial, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(activeCompany.name, outCanvas.width / 2, qrSize + padding * 2 + 10);

      ctx.fillStyle = '#0f766e'; // Teal 700
      ctx.font = '600 11px Arial, sans-serif';
      ctx.fillText('Canal Psicossocial Corporativo', outCanvas.width / 2, qrSize + padding * 2 + 25);

      ctx.fillStyle = '#64748b'; // Slate 500
      ctx.font = '10px Arial, sans-serif';
      ctx.fillText('Guia de Acolhimento — Reginaldo Vêntola', outCanvas.width / 2, qrSize + padding * 2 + 40);

      // Trigger download
      const link = document.createElement('a');
      link.download = `canal-psicossocial-qrcode-${activeCompany.id}.png`;
      link.href = outCanvas.toDataURL('image/png');
      link.click();
    }
  };

  const handleSendEmail = () => {
    if (!activeCompany) return;
    if (activeCompany.email === 'Não informado' || !activeCompany.email) {
      alert('Esta empresa não possui um e-mail de contato cadastrado.');
      return;
    }

    const url = `${window.location.origin}${window.location.pathname}?empresa=${activeCompany.slug}`;
    const subject = `Importante: Liberação do Canal de Ouvidoria Psicossocial — ${activeCompany.name}`;
    const body = `Prezados,

Segue as informações de integração do Canal Psicossocial Corporativo para o suporte da saúde mental e integridade dos vossos colaboradores.

Página de Acesso ao Canal para Funcionários:
${url}

A distribuição deste endereço pode ocorrer no mural físico da CIPA, e-mails semanais, canais de comunicação interna corporativos (slack/teams) ou de integração.

Ficamos à disposição para as tratativas correspondentes.

Atenciosamente,
Canal Psicossocial Corporativo
Responsabilidade Técnica: Reginaldo Vêntola Psicanalista (SPMR 0152021/SP)
compreender. transformar. evoluir.`;

    window.location.href = `mailto:${encodeURIComponent(activeCompany.email)}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      
      {/* Companies List */}
      <div className="lg:col-span-2 space-y-6">
        <div className="bg-slate-900 rounded-xl border border-teal-500/5 shadow-xl p-6 space-y-4">
          <h3 className="text-sm font-bold text-slate-100 uppercase tracking-wider">Empresas Monitoradas</h3>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {companies.map(c => {
              const isActive = activeCompanyId === c.id;
              return (
                <div 
                  key={c.id} 
                  className={`
                    p-4 rounded-xl border transition-all duration-200 cursor-pointer flex flex-col justify-between space-y-3
                    ${isActive 
                      ? 'bg-[#0f2421]/20 border-teal-500/40 shadow-md shadow-teal-900/10' 
                      : 'bg-slate-950/40 border-slate-800 hover:border-slate-700'}
                  `}
                  onClick={() => onActiveCompanyChange(c.id)}
                >
                  <div className="space-y-1">
                    <div className="flex justify-between items-start gap-2">
                      <strong className="text-sm font-bold text-slate-100 leading-tight block">{c.name}</strong>
                      {isActive && (
                        <span className="text-[10px] bg-teal-500/20 text-teal-400 font-bold px-2 py-0.5 rounded tracking-wider uppercase">Ativa</span>
                      )}
                    </div>
                    <span className="text-[10px] font-semibold text-slate-500 uppercase tracking-wide block">CNPJ: {c.cnpj}</span>
                    {c.description && (
                      <p className="text-[11px] text-slate-400 line-clamp-2 mt-1 leading-snug italic">"{c.description}"</p>
                    )}
                  </div>

                  <div className="pt-2 border-t border-slate-800 space-y-1 text-xs text-slate-400">
                    <p className="flex items-center gap-1.5"><User className="w-3.5 h-3.5 text-teal-500/60" /> {c.contact}</p>
                    <p className="flex items-center gap-1.5"><Mail className="w-3.5 h-3.5 text-teal-500/60" /> {c.email}</p>
                    <p className="flex items-center gap-1.5 font-mono text-[10px] text-teal-400/80"><Key className="w-3.5 h-3.5 text-teal-500/60" /> ?empresa={c.slug}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Control Right Column */}
      <div className="lg:col-span-1 space-y-6">
        
        {/* Active QR code container */}
        {activeCompany && (
          <div className="bg-slate-900 border border-teal-500/5 rounded-xl shadow-xl p-5 text-center space-y-4">
            <h4 className="text-xs font-bold text-teal-400 uppercase tracking-wider">Acesso Direto da Empresa Ativa</h4>
            
            <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 inline-block">
              <canvas ref={activeCanvasRef} className="mx-auto block" />
            </div>

            <div className="text-[10px] font-mono text-teal-200 bg-slate-950 border border-slate-800 p-2.5 rounded-lg break-all select-all selection:bg-teal-500/30">
              {window.location.origin}{window.location.pathname}?empresa={activeCompany.slug}
            </div>

            <div className="grid grid-cols-2 gap-2 text-xs">
              <button
                onClick={handleDownloadQR}
                className="inline-flex items-center justify-center gap-1.5 px-3 py-2 bg-slate-950 border border-slate-800 hover:bg-slate-900 text-slate-300 font-bold rounded-lg transition duration-150 cursor-pointer"
              >
                <Download className="w-3.5 h-3.5 text-teal-500/60" /> Baixar PNG
              </button>
              <button
                onClick={handleSendEmail}
                className="inline-flex items-center justify-center gap-1.5 px-3 py-2 bg-teal-600 hover:bg-teal-500 text-white font-bold rounded-lg transition duration-150 cursor-pointer"
              >
                <Send className="w-3.5 h-3.5" /> Enviar por E-mail
              </button>
            </div>
          </div>
        )}

        {/* Company addition form */}
        <div className="bg-slate-900 border border-teal-500/5 rounded-xl shadow-xl p-5 space-y-4">
          <h4 className="text-xs font-bold text-slate-200 uppercase tracking-wider flex items-center gap-1.5">
            <PlusCircle className="w-4.5 h-4.5 text-teal-400" /> Cadastrar Nova Empresa
          </h4>

          <form onSubmit={handleAddCompany} className="space-y-4">
            <div className="space-y-1.5">
              <label htmlFor="inName" className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block">Nome da Empresa</label>
              <input 
                id="inName"
                type="text" 
                required
                value={name}
                onChange={handleNameChange}
                placeholder="Ex.: Empresa XYZ Ltda"
                className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs text-slate-200 focus:border-teal-500 focus:ring-1 focus:ring-teal-500/50"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="inSlug" className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block">Identificador (slug)</label>
              <input 
                id="inSlug"
                type="text" 
                required
                value={slug}
                onChange={(e) => setSlug(e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, ''))}
                placeholder="empresa-xyz"
                className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs text-slate-400 focus:border-teal-500 focus:ring-1 focus:ring-teal-500/50 font-mono"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="inCnpj" className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block">CNPJ da Empresa</label>
              <input 
                id="inCnpj"
                type="text" 
                value={cnpj}
                onChange={(e) => setCnpj(e.target.value)}
                placeholder="00.000.000/0001-00"
                className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs text-slate-200 focus:border-teal-500 focus:ring-1 focus:ring-teal-500/50"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="inContact" className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block">Responsável de RH/DHO</label>
              <input 
                id="inContact"
                type="text" 
                value={contact}
                onChange={(e) => setContact(e.target.value)}
                placeholder="Nome do contato corporativo"
                className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs text-slate-200 focus:border-teal-500 focus:ring-1 focus:ring-teal-500/50"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="inEmail" className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block">E-mail de Contato</label>
              <input 
                id="inEmail"
                type="email" 
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="exemplo@rh.com.br"
                className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs text-slate-200 focus:border-teal-500 focus:ring-1 focus:ring-teal-500/50"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="inDesc" className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block">Descrição da Empresa / Escopo Legal de Atuação</label>
              <textarea 
                id="inDesc"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Ex.: Detalhes estruturais da empresa, abrangência do canal, observações de risco psicossocial..."
                rows={3}
                className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs text-slate-200 focus:border-teal-500 focus:ring-1 focus:ring-teal-500/50"
              />
            </div>

            {formError && (
              <div className="p-2 bg-rose-500/10 border border-rose-500/20 text-[11px] text-rose-550 rounded-lg flex items-center gap-1.5 font-medium">
                <AlertOctagon className="w-4 h-4 shrink-0" /> {formError}
              </div>
            )}

            <button
              type="submit"
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-teal-600 hover:bg-teal-500 text-white font-bold rounded-lg text-xs transition duration-150 shadow-md cursor-pointer"
            >
              Adicionar Empresa Cliente
            </button>
          </form>
        </div>

      </div>

    </div>
  );
}

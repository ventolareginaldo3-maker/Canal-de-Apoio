/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { ShieldCheck, HeartHandshake, FileText, ChevronRight } from 'lucide-react';
import LogoReginaldo from './LogoReginaldo';

interface SplashProps {
  onEnter: () => void;
}

export default function Splash({ onEnter }: SplashProps) {
  return (
    <div className="fixed inset-0 bg-radial from-[#0d2d2a] via-[#0a1e23] to-[#050e12] flex flex-col items-center justify-center p-4 z-50 overflow-y-auto">
      <div className="max-w-xl w-full bg-slate-900/60 backdrop-blur-md rounded-2xl border border-teal-500/10 p-6 md:p-10 shadow-2xl text-center space-y-6 animate-in fade-in duration-500">
        
        {/* Decorative Badge */}
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-teal-500/10 border border-teal-500/20 text-teal-400 text-xs font-semibold tracking-wide uppercase">
          <ShieldCheck className="w-4 h-4" /> Canal Seguro &amp; Anonimato Protegido
        </div>

        {/* Logo Container with Golden/Sage Background Glow (Clean Static Luxury) */}
        <div className="relative group mx-auto p-1 max-w-[340px]">
          <LogoReginaldo size="lg" />
        </div>

        {/* Title */}
        <div className="space-y-1">
          <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight text-transparent bg-clip-text bg-gradient-to-r from-teal-200 via-teal-400 to-emerald-300">
            Canal de Ouvidoria Psicossocial
          </h1>
          <p className="text-[10px] uppercase tracking-widest text-slate-400 font-mono">
            Portal Corporativo Seguro &amp; Independente
          </p>
        </div>

        {/* Short info pitch */}
        <p className="text-slate-300 text-sm md:text-base leading-relaxed">
          Este é um espaço seguro de acolhimento profissional, confidencial e independente para relatar ocorrências de sofrimento organizacional, assédios, abusos ou vulnerabilidades psicossociais no ambiente de trabalho.
        </p>

        {/* Values Bento Grid */}
        <div className="grid grid-cols-3 gap-3 md:gap-4 py-2">
          <div className="p-3 rounded-lg bg-teal-950/20 border border-teal-500/5 text-center flex flex-col items-center">
            <HeartHandshake className="w-5 h-5 text-teal-400 mb-2" />
            <span className="text-xs font-semibold text-slate-200">Acolhimento</span>
            <span className="text-[10px] text-slate-400 mt-1 hidden md:block">Humanizado &amp; Neutro</span>
          </div>
          <div className="p-3 rounded-lg bg-teal-950/20 border border-teal-500/5 text-center flex flex-col items-center">
            <ShieldCheck className="w-5 h-5 text-teal-400 mb-2" />
            <span className="text-xs font-semibold text-slate-200">Sigilo Absoluto</span>
            <span className="text-[10px] text-slate-400 mt-1 hidden md:block">Garantido por Lei</span>
          </div>
          <div className="p-3 rounded-lg bg-teal-950/20 border border-teal-500/5 text-center flex flex-col items-center">
            <FileText className="w-5 h-5 text-teal-400 mb-2" />
            <span className="text-xs font-semibold text-slate-200">Adequação NR-01</span>
            <span className="text-[10px] text-slate-400 mt-1 hidden md:block">Gestão de Riscos</span>
          </div>
        </div>

        {/* Enter Button */}
        <div>
          <button
            onClick={onEnter}
            className="w-full md:w-auto inline-flex items-center justify-center gap-2 px-8 py-3.5 bg-gradient-to-r from-teal-600 to-emerald-600 hover:from-teal-500 hover:to-emerald-500 text-white font-extrabold rounded-xl transition duration-200 shadow-lg shadow-teal-900/30 hover:shadow-teal-500/10 cursor-pointer"
          >
            Acessar o Canal <ChevronRight className="w-5 h-5" />
          </button>
          <div className="text-[10px] text-slate-400 mt-3">
            Em conformidade com as diretrizes do Ministério do Trabalho e as boas práticas de saúde mental.
          </div>
        </div>
      </div>
    </div>
  );
}

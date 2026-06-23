import React from 'react';

interface LogoReginaldoProps {
  size?: 'sm' | 'md' | 'lg';
}

export default function LogoReginaldo({ size = 'md' }: LogoReginaldoProps) {
  // Ultra high-resolution direct Cloudinary asset path
  const logoUrl = 'https://res.cloudinary.com/djl7c37my/image/upload/v1780700773/Logo_Reginaldo_Ventola_sai0cj.png';

  // Strict dimensions for different screen placements to keep the grid perfectly clean
  const sizeClasses = {
    sm: 'max-h-24 max-w-[190px]',
    md: 'max-h-36 max-w-[280px]',
    lg: 'max-h-56 max-w-[420px]'
  }[size];

  return (
    <div className="flex flex-col items-center justify-center w-full select-none">
      <div className="relative overflow-hidden transition-all duration-300">
        {/* Crisp asset rendering with hardware-acceleration styling */}
        <img 
          src={logoUrl} 
          alt="Reginaldo Vêntola Terapias Integrativas" 
          className={`w-full ${sizeClasses} object-contain brightness-105 contrast-[1.02] drop-shadow-[0_8px_24px_rgba(20,40,35,0.4)]`} 
          referrerPolicy="no-referrer"
          loading="eager"
        />
        {/* Subtle, premium golden highlight reflection effect on hover */}
        <div className="absolute inset-0 bg-gradient-to-r from-transparent via-[#ebdcb9]/5 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-1000 ease-in-out pointer-events-none" />
      </div>
    </div>
  );
}

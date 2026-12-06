import React from 'react';

export const Hourglass3D: React.FC<{ compact?: boolean }> = ({ compact = false }) => {
  const sizeClass = compact ? 'w-36 h-44' : 'w-52 h-64 sm:w-60 sm:h-72';
  return (
    <div
      className={`relative flex items-center justify-center select-none ${sizeClass}`}
      aria-label="Ampulheta 3D futurista"
    >
      {/* Ambient Electric Blue Halo */}
      <div
        className="animate-halo pointer-events-none absolute inset-4 rounded-full blur-2xl"
        style={{
          background:
            'radial-gradient(circle, rgba(30,107,255,0.34) 0%, rgba(15,76,217,0.12) 55%, transparent 75%)',
        }}
      />

      {/* Orbital 3D Ring */}
      <div
        className="animate-orbit-3d pointer-events-none absolute w-[88%] h-[88%] rounded-full border border-[#3B82F6]/35"
        style={{
          boxShadow: '0 0 18px rgba(30, 107, 255, 0.25)',
        }}
      />

      {/* 3D Floating Hourglass */}
      <div className="animate-float-3d relative w-full h-full flex items-center justify-center">
        <svg viewBox="0 0 220 260" className="w-full h-full drop-shadow-[0_14px_28px_rgba(30,107,255,0.28)]">
          <defs>
            <linearGradient id="hgFrame" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#1E293B" />
              <stop offset="45%" stopColor="#3B82F6" />
              <stop offset="100%" stopColor="#0F172A" />
            </linearGradient>
            <linearGradient id="hgGlass" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="rgba(255,255,255,0.18)" />
              <stop offset="30%" stopColor="rgba(30,107,255,0.08)" />
              <stop offset="85%" stopColor="rgba(59,130,246,0.2)" />
              <stop offset="100%" stopColor="rgba(255,255,255,0.06)" />
            </linearGradient>
            <linearGradient id="hgEnergy" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#93C5FD" />
              <stop offset="50%" stopColor="#1E6BFF" />
              <stop offset="100%" stopColor="#0F4CD9" />
            </linearGradient>
          </defs>

          {/* Outer Vertical Tech Pillars */}
          <line x1="50" y1="30" x2="50" y2="230" stroke="url(#hgFrame)" strokeWidth="4" strokeLinecap="round" />
          <line x1="170" y1="30" x2="170" y2="230" stroke="url(#hgFrame)" strokeWidth="4" strokeLinecap="round" />

          {/* Top Base Plate (3D Ellipse) */}
          <ellipse cx="110" cy="28" rx="70" ry="11" fill="#0B1324" stroke="#3B82F6" strokeWidth="1.5" />
          <ellipse cx="110" cy="24" rx="68" ry="9" fill="#131E36" stroke="#60A5FA" strokeWidth="1" strokeOpacity="0.6" />

          {/* Upper Glass Chamber */}
          <path
            d="M 56 34 L 164 34 C 164 82 126 112 114 128 L 106 128 C 94 112 56 82 56 34 Z"
            fill="url(#hgGlass)"
            stroke="rgba(147, 197, 253, 0.45)"
            strokeWidth="1.5"
          />

          {/* Upper Glowing Sand */}
          <path
            d="M 74 74 L 146 74 C 140 94 120 112 112 126 L 108 126 C 100 112 80 94 74 74 Z"
            fill="url(#hgEnergy)"
            opacity="0.88"
          />
          <ellipse cx="110" cy="74" rx="36" ry="5" fill="#93C5FD" opacity="0.65" />

          {/* Lower Glass Chamber */}
          <path
            d="M 106 132 L 114 132 C 126 148 164 178 164 226 L 56 226 C 56 178 94 148 106 132 Z"
            fill="url(#hgGlass)"
            stroke="rgba(147, 197, 253, 0.45)"
            strokeWidth="1.5"
          />

          {/* Lower Energy Mound */}
          <path
            d="M 66 223 C 74 196 98 184 110 184 C 122 184 146 196 154 223 Z"
            fill="url(#hgEnergy)"
          />
          <ellipse cx="110" cy="223" rx="44" ry="5" fill="#60A5FA" opacity="0.55" />

          {/* Active Energy Stream */}
          <line
            x1="110"
            y1="128"
            x2="110"
            y2="188"
            stroke="#93C5FD"
            strokeWidth="2.5"
            strokeDasharray="4 4"
            className="animate-sand-stream"
          />

          {/* Glass Specular Highlights */}
          <path d="M 65 44 C 66 72 86 100 100 120" stroke="rgba(255,255,255,0.45)" strokeWidth="2" fill="none" strokeLinecap="round" />
          <path d="M 65 216 C 66 188 86 160 100 140" stroke="rgba(255,255,255,0.35)" strokeWidth="2" fill="none" strokeLinecap="round" />

          {/* Bottom Base Plate (3D Ellipse) */}
          <ellipse cx="110" cy="233" rx="70" ry="11" fill="#0B1324" stroke="#3B82F6" strokeWidth="1.5" />
          <ellipse cx="110" cy="228" rx="68" ry="9" fill="#131E36" stroke="#60A5FA" strokeWidth="1" strokeOpacity="0.6" />
        </svg>
      </div>
    </div>
  );
};

export const NumberEight3D: React.FC<{ size?: 'md' | 'lg' }> = ({ size = 'lg' }) => {
  const dim = size === 'lg' ? 'w-32 h-40 sm:w-40 sm:h-48' : 'w-24 h-28';
  return (
    <div className={`relative flex items-center justify-center select-none ${dim}`} aria-label="Número 8 tridimensional brilhante">
      <div
        className="animate-halo pointer-events-none absolute inset-0 rounded-full blur-2xl"
        style={{
          background: 'radial-gradient(circle, rgba(30,107,255,0.5) 0%, rgba(30,107,255,0) 72%)',
        }}
      />
      <svg viewBox="0 0 140 170" className="w-full h-full drop-shadow-[0_12px_26px_rgba(30,107,255,0.48)]">
        <defs>
          <linearGradient id="eightDepth" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#08245E" />
            <stop offset="100%" stopColor="#041130" />
          </linearGradient>
          <linearGradient id="eightFace" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="38%" stopColor="#93C5FD" />
            <stop offset="72%" stopColor="#1E6BFF" />
            <stop offset="100%" stopColor="#0F4CD9" />
          </linearGradient>
          <linearGradient id="eightRim" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.95" />
            <stop offset="100%" stopColor="#3B82F6" stopOpacity="0.4" />
          </linearGradient>
        </defs>

        {/* 3D Extruded Back Layers */}
        {[8, 6, 4, 2].map((offset) => (
          <g key={offset} transform={`translate(${offset}, ${offset})`}>
            <path
              d="M 70 16 C 98 16 114 31 114 51 C 114 66 105 76 93 82 C 108 89 118 101 118 119 C 118 142 98 156 70 156 C 42 156 22 142 22 119 C 22 101 32 89 47 82 C 35 76 26 66 26 51 C 26 31 42 16 70 16 Z M 70 40 C 57 40 50 46 50 55 C 50 64 57 71 70 71 C 83 71 90 64 90 55 C 90 46 83 40 70 40 Z M 70 95 C 55 95 46 103 46 114 C 46 126 55 133 70 133 C 85 133 94 126 94 114 C 94 103 85 95 70 95 Z"
              fill="url(#eightDepth)"
            />
          </g>
        ))}

        {/* Front Beveled Glowing 8 */}
        <path
          fillRule="evenodd"
          d="M 70 16 C 98 16 114 31 114 51 C 114 66 105 76 93 82 C 108 89 118 101 118 119 C 118 142 98 156 70 156 C 42 156 22 142 22 119 C 22 101 32 89 47 82 C 35 76 26 66 26 51 C 26 31 42 16 70 16 Z M 70 40 C 57 40 50 46 50 55 C 50 64 57 71 70 71 C 83 71 90 64 90 55 C 90 46 83 40 70 40 Z M 70 95 C 55 95 46 103 46 114 C 46 126 55 133 70 133 C 85 133 94 126 94 114 C 94 103 85 95 70 95 Z"
          fill="url(#eightFace)"
          stroke="url(#eightRim)"
          strokeWidth="1.8"
        />
      </svg>
    </div>
  );
};

export const EbookMockup3D: React.FC<{ onOpenLibrary?: () => void }> = ({ onOpenLibrary }) => {
  return (
    <div className="ebook-stage relative flex items-center justify-center py-4">
      <div
        className="pointer-events-none absolute inset-4 rounded-2xl blur-2xl opacity-60"
        style={{
          background: 'radial-gradient(circle, rgba(30,107,255,0.3) 0%, transparent 70%)',
        }}
      />
      <div className="ebook-3d relative w-52 h-72 sm:w-56 sm:h-80">
        {/* Book Spine (flush to left cover edge) */}
        <div
          className="ebook-spine absolute inset-y-0 bg-gradient-to-b from-[#0C1933] via-[#132952] to-[#081226] border border-[#3B82F6]/35 flex items-center justify-center"
        >
          <span className="font-mono text-[8px] tracking-[0.2em] text-blue-300/85 uppercase -rotate-90 whitespace-nowrap">
            𝐸𝑁𝑅𝐼𝐶𝐾 ™ · 8 DIAS
          </span>
        </div>

        {/* Page Edges (flush to right cover edge) */}
        <div
          className="ebook-pages absolute inset-y-2 bg-gradient-to-r from-[#E2E8F0] via-[#F8FAFC] to-[#94A3B8] rounded-r-sm"
        />

        {/* Front Cover */}
        <div className="relative w-full h-full rounded-r-lg rounded-l-none bg-[#070B14] border border-[#3B82F6]/45 shadow-[0_24px_48px_rgba(0,0,0,0.85)] overflow-hidden flex flex-col justify-between p-5">
          {/* Subtle grid texture on cover */}
          <div className="tech-grid-bg absolute inset-0 opacity-70" />
          <div
            className="absolute -top-12 -right-12 w-36 h-36 rounded-full blur-2xl"
            style={{ background: 'rgba(30, 107, 255, 0.32)' }}
          />

          <div className="relative z-10">
            <p className="font-mono text-[10px] tracking-[0.2em] text-[#60A5FA] uppercase">
              𝐸𝑁𝑅𝐼𝐶𝐾 ™
            </p>
            <div className="mt-2 h-px w-10 bg-[#1E6BFF]" />
          </div>

          <div className="relative z-10 my-auto">
            <p className="text-[11px] font-medium tracking-wider text-slate-400 uppercase">
              Protocolo de Execução
            </p>
            <h4 className="mt-1 font-display text-xl font-extrabold leading-tight tracking-tight text-white">
              VENDA BRUTAL
            </h4>
            <div className="mt-2 flex items-center gap-2">
              <span className="font-display text-4xl font-black text-[#1E6BFF] drop-shadow-[0_0_14px_rgba(30,107,255,0.8)]">
                8
              </span>
              <span className="font-display text-lg font-bold tracking-wide text-slate-200">
                DIAS
              </span>
            </div>
          </div>

          <div className="relative z-10 flex items-center justify-between gap-2 border-t border-white/10 pt-3">
            <span className="font-mono text-[9px] text-slate-400 whitespace-nowrap">EDIÇÃO 01 · 24 PÁGS</span>
            {onOpenLibrary ? (
              <button
                type="button"
                onClick={onOpenLibrary}
                className="text-[11px] font-semibold text-[#60A5FA] hover:text-white transition-colors whitespace-nowrap"
              >
                Abrir PDF →
              </button>
            ) : (
              <span className="font-mono text-[9px] text-[#60A5FA] whitespace-nowrap">EXCLUSIVO</span>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

import React from 'react';
import { Agent, Zone } from '../types';
import { Compass, Eye, Users, Bell, Sparkles, Navigation, Layers, ShieldCheck, Flame } from 'lucide-react';

interface HUDProps {
  agents: Agent[];
  zones: Zone[];
  activeAgent: Agent | null;
  cameraMode: 'fps' | 'orbital';
  onToggleCamera: () => void;
  onOpenMeeting: () => void;
  onSelectAgent: (agent: Agent) => void;
  nearAgent: Agent | null;
  playerPos: [number, number, number];
}

export const HUD: React.FC<HUDProps> = ({
  agents,
  zones,
  cameraMode,
  onToggleCamera,
  onOpenMeeting,
  onSelectAgent,
  nearAgent,
  playerPos,
}) => {
  return (
    <div className="fixed inset-0 pointer-events-none z-30 flex flex-col justify-between p-4 sm:p-6 select-none">
      {/* 
        ═══════════════════════════════════════════════════════════════
        BARRE SUPÉRIEURE (Top Glass Bar)
        ═══════════════════════════════════════════════════════════════
      */}
      <div className="flex items-center justify-between w-full pointer-events-auto">
        {/* Badge Marque & Mode Caméra */}
        <div className="flex items-center gap-3">
          <div className="liquid-glass-panel px-4 py-2.5 flex items-center gap-3 rounded-2xl">
            <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-cyan-500 to-blue-600 flex items-center justify-center shadow-lg shadow-cyan-500/30">
              <Flame className="w-4 h-4 text-white" />
            </div>
            <div>
              <h1 className="text-sm font-bold text-white tracking-wide leading-none">Agent Island</h1>
              <span className="text-[10px] text-cyan-300 font-medium">QG 3D Multi-Agents</span>
            </div>
          </div>

          {/* Bouton de bascule de Caméra FPS / Vue du dessus */}
          <button
            onClick={onToggleCamera}
            className="liquid-glass-btn px-3.5 py-2 rounded-2xl flex items-center gap-2 text-xs font-semibold text-slate-200"
          >
            {cameraMode === 'fps' ? (
              <>
                <Eye className="w-4 h-4 text-cyan-400" />
                <span className="hidden sm:inline">Vue FPS (1ère pers.)</span>
              </>
            ) : (
              <>
                <Layers className="w-4 h-4 text-amber-400" />
                <span className="hidden sm:inline">Vue Aérienne (Drone)</span>
              </>
            )}
          </button>
        </div>

        {/* Bouton Sifflet de Réunion + Minimap */}
        <div className="flex items-center gap-3">
          {/* Le fameux Sifflet de réunion plénière */}
          <button
            onClick={onOpenMeeting}
            className="liquid-glass-btn px-4 py-2.5 rounded-2xl flex items-center gap-2.5 text-xs font-bold text-white shadow-lg"
            style={{
              background: 'linear-gradient(135deg, rgba(244, 63, 94, 0.45) 0%, rgba(245, 158, 11, 0.3) 100%)',
              border: '1.5px solid rgba(255, 255, 255, 0.35)',
            }}
          >
            <Bell className="w-4 h-4 text-amber-300 animate-bounce" />
            <span>Sifflet de Réunion</span>
          </button>

          {/* Minimap Circulaire en Verre Liquide */}
          <div 
            className="relative w-24 h-24 sm:w-28 sm:h-28 rounded-full liquid-glass-panel overflow-hidden flex items-center justify-center border-2 border-white/30 shadow-2xl"
          >
            {/* Lignes radar */}
            <div className="absolute inset-2 rounded-full border border-white/10" />
            <div className="absolute inset-6 rounded-full border border-white/15" />
            <div className="absolute w-full h-[1px] bg-white/15" />
            <div className="absolute h-full w-[1px] bg-white/15" />

            {/* Position du joueur (point blanc au centre avec faisceau) */}
            <div className="absolute w-3 h-3 rounded-full bg-cyan-400 shadow-[0_0_10px_#00D2FF] border border-white" />

            {/* Points des agents sur la minimap (normalisés sur le rayon) */}
            {agents.map((ag) => {
              // coordonnées normalisées [-30, 30] -> [-40px, 40px]
              const relX = (ag.position[0] / 35) * 38;
              const relY = (ag.position[2] / 35) * 38;
              return (
                <div
                  key={ag.id}
                  className="absolute w-2 h-2 rounded-full border border-white/50 cursor-pointer"
                  style={{
                    backgroundColor: ag.avatarColor,
                    transform: `translate(${relX}px, ${relY}px)`,
                    boxShadow: `0 0 6px ${ag.avatarColor}`,
                  }}
                  title={ag.name}
                />
              );
            })}
          </div>
        </div>
      </div>

      {/* 
        ═══════════════════════════════════════════════════════════════
        ZONE DU CENTRE (Réticule de visée en mode FPS)
        ═══════════════════════════════════════════════════════════════
      */}
      {cameraMode === 'fps' && (
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
          <div className="w-2.5 h-2.5 rounded-full border-2 border-white/60 bg-white/20 shadow-sm" />
        </div>
      )}

      {/* 
        ═══════════════════════════════════════════════════════════════
        BANNIÈRE D'INTERACTION DE PROXIMITÉ (Bottom Center)
        ═══════════════════════════════════════════════════════════════
      */}
      <div className="flex flex-col items-center gap-3 w-full">
        {nearAgent ? (
          <div className="pointer-events-auto animate-glass-pop">
            <button
              onClick={() => onSelectAgent(nearAgent)}
              className="liquid-glass-btn px-6 py-3.5 rounded-3xl flex items-center gap-3 text-sm font-bold text-white shadow-2xl"
              style={{
                background: 'linear-gradient(135deg, rgba(0, 210, 255, 0.45) 0%, rgba(99, 102, 241, 0.45) 100%)',
                border: '1.5px solid rgba(255, 255, 255, 0.45)',
                boxShadow: '0 12px 35px rgba(0, 210, 255, 0.35)',
              }}
            >
              <div 
                className="w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold"
                style={{ backgroundColor: nearAgent.avatarColor }}
              >
                {nearAgent.name[0]}
              </div>
              <div className="text-left">
                <div className="leading-tight">Parler à {nearAgent.name}</div>
                <div className="text-[11px] text-cyan-200 font-normal">{nearAgent.role}</div>
              </div>
              <span className="ml-2 px-2.5 py-1 text-[11px] font-semibold bg-white/20 rounded-full">
                Appuyer
              </span>
            </button>
          </div>
        ) : (
          cameraMode === 'fps' && (
            <div className="liquid-glass-pill px-4 py-1.5 text-xs text-slate-300/80 backdrop-blur-md">
              Approchez-vous d'un agent pour interagir
            </div>
          )
        )}
      </div>
    </div>
  );
};

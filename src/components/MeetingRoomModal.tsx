import React, { useState } from 'react';
import { Agent } from '../types';
import { X, Users, Bell, Sparkles, CheckCircle2, ChevronRight, Play } from 'lucide-react';

interface MeetingRoomModalProps {
  agents: Agent[];
  onClose: () => void;
  onSelectAgent: (agent: Agent) => void;
}

export const MeetingRoomModal: React.FC<MeetingRoomModalProps> = ({ agents, onClose, onSelectAgent }) => {
  const [meetingTopic, setMeetingTopic] = useState("Synchronisation QG — Déploiement Version Mobile & Three.js");
  const [inProgress, setInProgress] = useState(false);
  const [logs, setLogs] = useState<string[]>([
    "🔔 Sifflet activé : Tous les agents sont rassemblés dans la Board Room.",
    "Emma (Chief of Staff) préside la séance.",
    "Lucas confirme l'état de compilation de l'APK Android.",
    "Marcus valide la disponibilité des 70 modèles sur FreeLLMAPI.",
    "Alexandre présente le pipeline de rendu Three.js 60 FPS.",
  ]);

  const handleLaunchGeneralSync = () => {
    setInProgress(true);
    setTimeout(() => {
      setLogs(prev => [
        ...prev,
        "✓ Audit de sécurité Thomas : Aucun token exposé.",
        "✓ Sarah lance la campagne TikTok virale (objectif 300 000 vues).",
        "✓ Hector a servi les cafés à l'ensemble du comité exécutif.",
        "🎉 Tous les pôles sont synchronisés et opérationnels !"
      ]);
      setInProgress(false);
    }, 1500);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/70 backdrop-blur-md animate-fade-in pointer-events-auto">
      <div 
        className="relative w-full max-w-3xl max-h-[88vh] flex flex-col liquid-glass-panel rounded-3xl overflow-hidden animate-glass-pop"
        style={{
          border: '1.5px solid rgba(255, 255, 255, 0.3)',
          boxShadow: '0 24px 70px rgba(0, 0, 0, 0.7), inset 0 1px 1px rgba(255, 255, 255, 0.55)',
        }}
      >
        {/* En-tête de la Board Room */}
        <div className="relative px-6 py-4 flex items-center justify-between border-b border-white/10 bg-white/[0.04]">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-gradient-to-tr from-rose-500 to-amber-500 flex items-center justify-center shadow-lg shadow-rose-500/30">
              <Bell className="w-6 h-6 text-white animate-bounce" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-lg font-bold text-white tracking-wide">Board Room — Réunion Plénière</h3>
                <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full liquid-glass-pill text-amber-300">
                  {agents.length} Agents Convoqués
                </span>
              </div>
              <p className="text-xs text-slate-300">Quartier Général des Agents IA</p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="w-9 h-9 rounded-full flex items-center justify-center text-slate-300 hover:text-white liquid-glass-btn"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Corps de la réunion */}
        <div className="p-5 flex-1 flex flex-col gap-4 overflow-hidden">
          {/* Sujet de la réunion */}
          <div className="liquid-glass-plate p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <span className="text-[11px] font-semibold uppercase tracking-wider text-cyan-400">Ordre du Jour</span>
              <h4 className="text-sm font-semibold text-white mt-0.5">{meetingTopic}</h4>
            </div>
            <button
              onClick={handleLaunchGeneralSync}
              disabled={inProgress}
              className="liquid-glass-btn px-4 py-2 text-xs font-semibold text-white flex items-center gap-2 self-start sm:self-auto"
              style={{
                background: 'linear-gradient(135deg, rgba(244, 63, 94, 0.6) 0%, rgba(245, 158, 11, 0.5) 100%)',
              }}
            >
              <Play className="w-3.5 h-3.5 fill-current" />
              {inProgress ? "Délibération en cours..." : "Lancer le Tour de Table"}
            </button>
          </div>

          {/* Grille des agents présents */}
          <div className="flex-1 overflow-y-auto pr-1 space-y-2 max-h-[38vh]">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 px-1">
              Statuts des Pôles ({agents.length} membres)
            </span>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {agents.map((ag) => (
                <div
                  key={ag.id}
                  onClick={() => {
                    onClose();
                    onSelectAgent(ag);
                  }}
                  className="liquid-glass-plate p-3 flex items-center justify-between gap-3 cursor-pointer hover:border-cyan-400/50 hover:bg-white/[0.09] transition-all"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div 
                      className="w-8 h-8 rounded-xl flex items-center justify-center text-xs font-bold text-white flex-shrink-0"
                      style={{ backgroundColor: ag.avatarColor }}
                    >
                      {ag.name[0]}
                    </div>
                    <div className="min-w-0">
                      <div className="text-xs font-semibold text-white truncate">{ag.name}</div>
                      <div className="text-[10px] text-slate-400 truncate">{ag.currentTask}</div>
                    </div>
                  </div>
                  <ChevronRight className="w-4 h-4 text-slate-400 flex-shrink-0" />
                </div>
              ))}
            </div>
          </div>

          {/* Console de compte-rendu en direct */}
          <div className="liquid-glass-plate p-3.5 font-mono text-[11px] text-slate-300 max-h-28 overflow-y-auto space-y-1">
            {logs.map((log, index) => (
              <div key={index} className="flex items-start gap-2">
                <span className="text-cyan-400">›</span>
                <span>{log}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

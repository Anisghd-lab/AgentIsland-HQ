import React, { useState, useRef, useEffect } from 'react';
import { Agent, ChatMessage } from '../types';
import { askAgent } from '../services/aiService';
import { X, Send, Sparkles, Terminal, Activity, CheckCircle2, Loader2, Bot } from 'lucide-react';

interface AgentModalProps {
  agent: Agent;
  onClose: () => void;
}

export const AgentModal: React.FC<AgentModalProps> = ({ agent, onClose }) => {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'init-1',
      sender: 'agent',
      agentId: agent.id,
      text: `Bonjour ! Je suis **${agent.name}**, ${agent.role} au sein du quartier général.\n\n*Activité actuelle :* ${agent.currentTask}.\n\nQue puis-je faire pour vous aujourd'hui ?`,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, loading]);

  const handleSend = async (textToSend?: string) => {
    const prompt = textToSend || input.trim();
    if (!prompt || loading) return;

    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      sender: 'user',
      text: prompt,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setLoading(true);

    try {
      const response = await askAgent(agent, prompt);
      const agentMsg: ChatMessage = {
        id: `a-${Date.now()}`,
        sender: 'agent',
        agentId: agent.id,
        text: response.text,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        tokens: response.tokens,
      };
      setMessages(prev => [...prev, agentMsg]);
    } catch {
      const errorMsg: ChatMessage = {
        id: `err-${Date.now()}`,
        sender: 'system',
        text: "Désolé, une erreur est survenue lors de l'exécution de la tâche.",
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };
      setMessages(prev => [...prev, errorMsg]);
    } finally {
      setLoading(false);
    }
  };

  const quickPrompts = [
    "Quel est ton statut en cours ?",
    "Lance une session Claude Code sur ton périmètre",
    "Résume tes actions prioritaires du jour",
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/60 backdrop-blur-sm animate-fade-in pointer-events-auto">
      {/* 
        ═══════════════════════════════════════════════════════════════
        COQUILLE EXTERNE (Outer Shell) - PURE LIQUID GLASS 
        ═══════════════════════════════════════════════════════════════
      */}
      <div 
        className="relative w-full max-w-2xl max-h-[85vh] flex flex-col liquid-glass-panel rounded-3xl overflow-hidden animate-glass-pop"
        style={{
          border: '1.5px solid rgba(255, 255, 255, 0.28)',
          boxShadow: '0 24px 60px rgba(0, 0, 0, 0.6), inset 0 1px 1px rgba(255, 255, 255, 0.5)',
        }}
      >
        {/* En-tête de la fenêtre Glass */}
        <div className="relative px-6 py-4 flex items-center justify-between border-b border-white/10 bg-white/[0.04]">
          <div className="flex items-center gap-3">
            <div 
              className="w-11 h-11 rounded-2xl flex items-center justify-center shadow-lg relative"
              style={{
                backgroundColor: agent.avatarColor,
                boxShadow: `0 0 20px ${agent.avatarColor}66`
              }}
            >
              <Bot className="w-6 h-6 text-white" />
              <span className="absolute -bottom-1 -right-1 w-3.5 h-3.5 bg-emerald-400 border-2 border-[#0B0D12] rounded-full animate-pulse" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-lg font-bold text-white tracking-wide">{agent.name}</h3>
                <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full liquid-glass-pill text-cyan-300">
                  {agent.department}
                </span>
              </div>
              <p className="text-xs text-slate-300/80 font-medium">{agent.role}</p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="w-9 h-9 rounded-full flex items-center justify-center text-slate-300 hover:text-white liquid-glass-btn transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* 
          ═══════════════════════════════════════════════════════════════
          PLAQUE INTERNE STABILISATRICE (Inner Plate) - Lisibilité Maximale
          ═══════════════════════════════════════════════════════════════
        */}
        <div className="p-4 sm:p-5 flex-1 flex flex-col gap-4 overflow-hidden">
          {/* Badge de tâche active */}
          <div className="liquid-glass-plate p-3 flex items-center gap-3">
            <Activity className="w-4 h-4 text-cyan-400 animate-spin" />
            <div className="text-xs flex-1 truncate">
              <span className="text-slate-400">Mission actuelle : </span>
              <span className="text-slate-200 font-medium">{agent.currentTask}</span>
            </div>
          </div>

          {/* Zone de discussion & flux de réponses */}
          <div 
            ref={scrollRef}
            className="flex-1 overflow-y-auto space-y-3.5 pr-2 liquid-glass-plate p-4 max-h-[46vh]"
          >
            {messages.map((m) => (
              <div
                key={m.id}
                className={`flex flex-col ${m.sender === 'user' ? 'items-end' : 'items-start'}`}
              >
                <div
                  className={`max-w-[88%] p-3.5 rounded-2xl text-sm leading-relaxed ${
                    m.sender === 'user'
                      ? 'bg-gradient-to-r from-blue-600 to-cyan-600 text-white shadow-lg'
                      : 'bg-white/[0.08] border border-white/15 text-slate-100 shadow-md backdrop-blur-md'
                  }`}
                  style={{
                    borderRadius: m.sender === 'user' ? '20px 20px 4px 20px' : '20px 20px 20px 4px',
                  }}
                >
                  <p className="whitespace-pre-wrap">{m.text}</p>
                  {m.tokens && (
                    <div className="mt-2 text-[10px] text-cyan-300/80 font-mono flex items-center gap-1">
                      <Sparkles className="w-3 h-3" />
                      Inférence FreeLLMAPI : {m.tokens} tokens
                    </div>
                  )}
                </div>
                <span className="text-[10px] text-slate-400 mt-1 px-1 font-mono">
                  {m.timestamp}
                </span>
              </div>
            ))}

            {loading && (
              <div className="flex items-center gap-2 text-cyan-300 text-xs p-3 liquid-glass-pill w-fit animate-pulse">
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Session active... {agent.name} compile sa réponse</span>
              </div>
            )}
          </div>

          {/* Suggestions de Prompts Rapides */}
          <div className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar">
            {quickPrompts.map((q, idx) => (
              <button
                key={idx}
                onClick={() => handleSend(q)}
                disabled={loading}
                className="whitespace-nowrap text-xs px-3 py-1.5 liquid-glass-pill text-slate-200 hover:text-white hover:border-cyan-400/50 transition-all flex items-center gap-1.5 flex-shrink-0"
              >
                <Terminal className="w-3 h-3 text-cyan-400" />
                {q}
              </button>
            ))}
          </div>

          {/* Barre de saisie en verre liquide */}
          <div className="relative flex items-center gap-2 pt-1">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSend()}
              placeholder={`Donner une instruction à ${agent.name}...`}
              disabled={loading}
              className="flex-1 bg-white/[0.07] border border-white/20 rounded-2xl px-4 py-3 text-sm text-white placeholder-slate-400 focus:outline-none focus:border-cyan-400/70 focus:ring-2 focus:ring-cyan-500/20 backdrop-blur-md transition-all"
            />
            <button
              onClick={() => handleSend()}
              disabled={!input.trim() || loading}
              className="liquid-glass-btn w-12 h-12 rounded-2xl flex items-center justify-center text-white disabled:opacity-40 disabled:pointer-events-none"
              style={{
                background: 'linear-gradient(135deg, rgba(0, 210, 255, 0.5) 0%, rgba(67, 141, 255, 0.4) 100%)',
              }}
            >
              {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : <Send className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

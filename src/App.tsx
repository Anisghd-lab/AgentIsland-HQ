import React, { useState } from 'react';
import { AGENTS, ZONES } from './data/agents';
import { Agent } from './types';
import { IslandScene } from './components/IslandScene';
import { HUD } from './components/HUD';
import { AgentModal } from './components/AgentModal';
import { MeetingRoomModal } from './components/MeetingRoomModal';
import { VirtualJoystick } from './components/VirtualJoystick';

export function App() {
  const [agents] = useState<Agent[]>(AGENTS);
  const [zones] = useState(ZONES);
  const [selectedAgent, setSelectedAgent] = useState<Agent | null>(null);
  const [meetingOpen, setMeetingOpen] = useState(false);
  const [cameraMode, setCameraMode] = useState<'fps' | 'orbital'>('fps');
  const [nearAgent, setNearAgent] = useState<Agent | null>(null);
  const [playerPos, setPlayerPos] = useState<[number, number, number]>([0, 1.8, 10]);

  // Entrées tactiles Mobile (Joysticks)
  const [moveInput, setMoveInput] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [lookInput, setLookInput] = useState<{ x: number; y: number }>({ x: 0, y: 0 });

  const handleToggleCamera = () => {
    setCameraMode(prev => (prev === 'fps' ? 'orbital' : 'fps'));
  };

  return (
    <div className="relative w-screen h-screen overflow-hidden bg-[#05070c] select-none touch-none">
      {/* Moteur 3D Three.js : L'île des agents */}
      <IslandScene
        agents={agents}
        zones={zones}
        cameraMode={cameraMode}
        onSelectAgent={(ag) => setSelectedAgent(ag)}
        onProximityChange={(near, pos) => {
          setNearAgent(near);
          setPlayerPos(pos);
        }}
        moveInput={moveInput}
        lookInput={lookInput}
      />

      {/* HUD & Interface Utilisateur en Liquid Glass */}
      <HUD
        agents={agents}
        zones={zones}
        activeAgent={selectedAgent}
        cameraMode={cameraMode}
        onToggleCamera={handleToggleCamera}
        onOpenMeeting={() => setMeetingOpen(true)}
        onSelectAgent={(ag) => setSelectedAgent(ag)}
        nearAgent={nearAgent}
        playerPos={playerPos}
      />

      {/* Double Joystick Virtuel pour Mobile (Mode FPS) */}
      {cameraMode === 'fps' && !selectedAgent && !meetingOpen && (
        <>
          <VirtualJoystick
            side="left"
            label="Déplacement"
            onMove={(val) => setMoveInput(val)}
            onStop={() => setMoveInput({ x: 0, y: 0 })}
          />
          <VirtualJoystick
            side="right"
            label="Regard"
            onMove={(val) => setLookInput(val)}
            onStop={() => setLookInput({ x: 0, y: 0 })}
          />
        </>
      )}

      {/* Fenêtre Modale Agent en Verre Liquide Pur (Style Vidéo TikTok) */}
      {selectedAgent && (
        <AgentModal
          agent={selectedAgent}
          onClose={() => setSelectedAgent(null)}
        />
      )}

      {/* Fenêtre Modale de la Salle du Conseil (Sifflet de Réunion) */}
      {meetingOpen && (
        <MeetingRoomModal
          agents={agents}
          onClose={() => setMeetingOpen(false)}
          onSelectAgent={(ag) => setSelectedAgent(ag)}
        />
      )}
    </div>
  );
}

export default App;

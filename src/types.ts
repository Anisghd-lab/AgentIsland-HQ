export interface Agent {
  id: string;
  name: string;
  role: string;
  department: string;
  zone: string;
  avatarColor: string;
  position: [number, number, number]; // x, y, z
  rotationY?: number;
  description: string;
  currentTask: string;
  status: 'idle' | 'working' | 'thinking' | 'chatting';
  specialty: string[];
  systemPrompt: string;
}

export interface Zone {
  id: string;
  name: string;
  description: string;
  position: [number, number, number];
  color: string;
  iconName: string;
  agentIds: string[];
}

export interface ChatMessage {
  id: string;
  sender: 'user' | 'agent' | 'system';
  agentId?: string;
  text: string;
  timestamp: string;
  tokens?: number;
  status?: 'sending' | 'streaming' | 'done';
}

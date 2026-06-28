import { create } from 'zustand';
import type { AgentStep, Conversation, MemoryState, Message } from '../types';

interface Settings {
  apiKey: string;
  model: string;
  temperature: number;
}

interface AppState {
  conversations: Conversation[];
  activeConversationId?: string;
  messages: Message[];
  memory?: MemoryState;
  agentSteps: AgentStep[];
  settings: Settings;
  setConversations: (conversations: Conversation[]) => void;
  setActiveConversationId: (id?: string) => void;
  setMessages: (messages: Message[]) => void;
  appendMessage: (message: Message) => void;
  patchLastAssistant: (token: string) => void;
  setMemory: (memory: MemoryState) => void;
  setAgentSteps: (steps: AgentStep[]) => void;
  updateSettings: (settings: Partial<Settings>) => void;
}

export const useAppStore = create<AppState>((set) => ({
  conversations: [],
  messages: [],
  agentSteps: [],
  settings: {
    apiKey: '',
    model: 'gpt-4o-mini',
    temperature: 0.3
  },
  setConversations: (conversations) => set({ conversations }),
  setActiveConversationId: (activeConversationId) => set({ activeConversationId }),
  setMessages: (messages) => set({ messages }),
  appendMessage: (message) => set((state) => ({ messages: [...state.messages, message] })),
  patchLastAssistant: (token) =>
    set((state) => {
      const messages = [...state.messages];
      const last = messages[messages.length - 1];
      if (last?.role === 'assistant') last.content += token;
      return { messages };
    }),
  setMemory: (memory) => set({ memory }),
  setAgentSteps: (agentSteps) => set({ agentSteps }),
  updateSettings: (settings) => set((state) => ({ settings: { ...state.settings, ...settings } }))
}));

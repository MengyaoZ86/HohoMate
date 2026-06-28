import axios from 'axios';
import type { AgentStep, Conversation, KnowledgeDocument, MemoryState, Message, Reference } from '../types';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:4000/api';

export const api = axios.create({ baseURL: API_URL });

export async function fetchConversations() {
  const { data } = await api.get<Conversation[]>('/conversations');
  return data;
}

export async function createConversation(title = 'New chat') {
  const { data } = await api.post<Conversation>('/conversations', { title });
  return data;
}

export async function deleteConversation(id: string) {
  await api.delete(`/conversations/${id}`);
}

export async function fetchMessages(conversationId: string) {
  const { data } = await api.get<Message[]>(`/conversations/${conversationId}/messages`);
  return data;
}

export async function streamChat(
  input: { conversationId?: string; message: string; temperature: number },
  onToken: (token: string) => void
) {
  const response = await fetch(`${API_URL}/chat`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(input)
  });
  if (!response.body) throw new Error('Streaming is not supported in this browser.');
  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let final: { conversationId: string; message: Message } | null = null;
  let buffer = '';

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    buffer += decoder.decode(value, { stream: true });
    const lines = buffer.split('\n');
    buffer = lines.pop() || '';
    for (const line of lines) {
      if (!line.startsWith('data: ')) continue;
      const event = JSON.parse(line.replace('data: ', ''));
      if (event.token) onToken(event.token);
      if (event.done) final = event;
      if (event.error) throw new Error(event.error);
    }
  }
  return final;
}

export async function runAgent(conversationId: string | undefined, message: string, temperature: number) {
  const { data } = await api.post<{ conversationId: string; message: Message; steps: AgentStep[] }>('/chat', {
    conversationId,
    message,
    temperature,
    useAgent: true
  });
  return data;
}

export async function fetchKnowledge() {
  const { data } = await api.get<KnowledgeDocument[]>('/knowledge');
  return data;
}

export async function uploadKnowledge(file: File) {
  const form = new FormData();
  form.append('file', file);
  const { data } = await api.post<KnowledgeDocument>('/upload', form);
  return data;
}

export async function searchKnowledge(query: string) {
  const { data } = await api.post<Reference[]>('/search', { query });
  return data;
}

export async function fetchMemory() {
  const { data } = await api.get<MemoryState>('/memory');
  return data;
}

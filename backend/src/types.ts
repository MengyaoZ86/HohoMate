export type Role = 'system' | 'user' | 'assistant';

export interface Message {
  id?: string;
  conversationId: string;
  role: Role;
  content: string;
  time: string;
  reference?: Reference[];
}

export interface Conversation {
  id: string;
  title: string;
  createdAt: string;
  updatedAt: string;
}

export interface KnowledgeChunk {
  id: string;
  text: string;
  index: number;
  embedding: number[];
}

export interface KnowledgeDocument {
  id: string;
  title: string;
  type: string;
  chunks: KnowledgeChunk[];
  createdAt: string;
}

export interface Reference {
  documentId: string;
  title: string;
  chunkIndex: number;
  text: string;
  score: number;
}

export interface MemoryState {
  profile: string[];
  summary: string;
  updatedAt: string;
}

export interface AgentStep {
  agent: 'Coordinator' | 'Researcher' | 'Writer';
  status: 'Running' | 'Finished';
  output: string;
}

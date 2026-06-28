import { MongoClient, ObjectId } from 'mongodb';
import type { Conversation, KnowledgeDocument, MemoryState, Message } from '../types.js';

const uri = process.env.MONGODB_URI;
const dbName = process.env.MONGODB_DB || 'hohomate';

let client: MongoClient | null = null;
let warned = false;

const memoryStore = {
  conversations: [] as Conversation[],
  messages: [] as Message[],
  knowledge: [] as KnowledgeDocument[],
  memory: {
    profile: ['正在准备 AI 前端/全栈求职作品集'],
    summary: '',
    updatedAt: new Date().toISOString()
  } as MemoryState
};

export async function getDb() {
  if (!uri) return null;
  try {
    client ??= new MongoClient(uri);
    await client.connect();
    return client.db(dbName);
  } catch (error) {
    if (!warned) {
      warned = true;
      console.warn('MongoDB unavailable, using in-memory storage.');
    }
    return null;
  }
}

export function makeId() {
  return new ObjectId().toString();
}

export const store = {
  async listConversations() {
    const db = await getDb();
    if (!db) return memoryStore.conversations.sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
    const rows = await db.collection<Conversation>('conversations').find().sort({ updatedAt: -1 }).toArray();
    return rows.map(({ _id, ...row }) => ({ ...row, id: _id.toString() }));
  },
  async createConversation(title: string) {
    const conversation: Conversation = {
      id: makeId(),
      title,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    const db = await getDb();
    if (!db) memoryStore.conversations.unshift(conversation);
    else await db.collection('conversations').insertOne({ ...conversation, _id: new ObjectId(conversation.id) });
    return conversation;
  },
  async deleteConversation(id: string) {
    const db = await getDb();
    if (!db) {
      memoryStore.conversations = memoryStore.conversations.filter((item) => item.id !== id);
      memoryStore.messages = memoryStore.messages.filter((item) => item.conversationId !== id);
      return;
    }
    await db.collection('conversations').deleteOne({ _id: new ObjectId(id) });
    await db.collection('messages').deleteMany({ conversationId: id });
  },
  async touchConversation(id: string, title?: string) {
    const updatedAt = new Date().toISOString();
    const db = await getDb();
    if (!db) {
      const found = memoryStore.conversations.find((item) => item.id === id);
      if (found) {
        found.updatedAt = updatedAt;
        if (title) found.title = title;
      }
      return;
    }
    await db.collection('conversations').updateOne(
      { _id: new ObjectId(id) },
      { $set: { updatedAt, ...(title ? { title } : {}) } }
    );
  },
  async listMessages(conversationId: string) {
    const db = await getDb();
    if (!db) return memoryStore.messages.filter((item) => item.conversationId === conversationId);
    const rows = await db.collection<Message>('messages').find({ conversationId }).sort({ time: 1 }).toArray();
    return rows.map(({ _id, ...row }) => ({ ...row, id: _id.toString() }));
  },
  async addMessage(message: Message) {
    const item = { ...message, id: message.id || makeId() };
    const db = await getDb();
    if (!db) memoryStore.messages.push(item);
    else await db.collection('messages').insertOne({ ...item, _id: new ObjectId(item.id) });
    await this.touchConversation(item.conversationId, item.role === 'user' ? item.content.slice(0, 42) : undefined);
    return item;
  },
  async listKnowledge() {
    const db = await getDb();
    if (!db) return memoryStore.knowledge.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    const rows = await db.collection<KnowledgeDocument>('knowledge').find().sort({ createdAt: -1 }).toArray();
    return rows.map(({ _id, ...row }) => ({ ...row, id: _id.toString() }));
  },
  async addKnowledge(document: KnowledgeDocument) {
    const db = await getDb();
    if (!db) memoryStore.knowledge.unshift(document);
    else await db.collection('knowledge').insertOne({ ...document, _id: new ObjectId(document.id) });
    return document;
  },
  async getMemory() {
    const db = await getDb();
    if (!db) return memoryStore.memory;
    const row = await db.collection('memory').findOne({ key: 'default' });
    if (!row) return memoryStore.memory;
    return row.state as MemoryState;
  },
  async setMemory(state: MemoryState) {
    const db = await getDb();
    if (!db) {
      memoryStore.memory = state;
      return state;
    }
    await db.collection('memory').updateOne({ key: 'default' }, { $set: { state } }, { upsert: true });
    return state;
  }
};

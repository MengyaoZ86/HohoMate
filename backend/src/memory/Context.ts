import { store } from '../database/db.js';
import { extractProfile } from './Profile.js';
import { summarize } from './Summary.js';

export class ContextBuilder {
  async build(conversationId: string) {
    const memory = await store.getMemory();
    const recent = (await store.listMessages(conversationId)).slice(-6);
    return {
      memory,
      recent,
      system: [
        '你是 HohoMate，一个支持 RAG、多 Agent 协作和长期记忆的 AI 助手。',
        `Profile: ${memory.profile.join('；') || '暂无'}`,
        `Summary: ${memory.summary || '暂无'}`,
        `Recent:\n${recent.map((item) => `${item.role}: ${item.content}`).join('\n') || '暂无'}`
      ].join('\n\n')
    };
  }

  async updateAfterTurn(conversationId: string, userText: string) {
    const current = await store.getMemory();
    const messages = await store.listMessages(conversationId);
    const profile = extractProfile(current.profile, userText);
    let summary = current.summary;
    if (messages.length > 0 && messages.length % 20 === 0) {
      summary = await summarize(messages.slice(-20), current.summary);
    }
    return store.setMemory({ profile, summary, updatedAt: new Date().toISOString() });
  }
}

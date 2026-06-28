import { complete } from '../services/openai.js';
import type { Reference } from '../types.js';

export class WriterAgent {
  async run(question: string, context: string, references: Reference[]) {
    const knowledge = references.map((item, index) => `[${index + 1}] ${item.title}: ${item.text}`).join('\n\n');
    return complete([
      { role: 'system', content: '你是 Writer，负责基于上下文与检索结果生成结构清晰、可执行的中文回答。' },
      { role: 'user', content: `${context}\n\n知识库：\n${knowledge || '无'}\n\n问题：${question}` }
    ]);
  }
}

import { complete } from '../services/openai.js';
import type { Message } from '../types.js';

export async function summarize(messages: Message[], previous = '') {
  const content = messages.map((item) => `${item.role}: ${item.content}`).join('\n');
  return complete([
    { role: 'system', content: '你负责总结用户与助手的长期对话记忆，保留偏好、目标、约束和已完成事项。' },
    { role: 'user', content: `已有摘要：${previous || '无'}\n\n新增对话：\n${content}\n\n请输出 200 字以内中文摘要。` }
  ]);
}

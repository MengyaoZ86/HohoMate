import { complete } from '../services/openai.js';

export class Coordinator {
  async run(question: string) {
    const output = await complete([
      { role: 'system', content: '你是 Coordinator，负责把用户任务拆成最少步骤，只输出简洁计划。' },
      { role: 'user', content: `任务：${question}\n判断是否需要知识库检索、计算器、写作回答。` }
    ]);
    return output;
  }
}

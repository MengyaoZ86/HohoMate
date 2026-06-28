import { Calculator } from '../tools/Calculator.js';
import { KnowledgeSearch } from '../tools/KnowledgeSearch.js';

export class ResearchAgent {
  private knowledge = new KnowledgeSearch();
  private calculator = new Calculator();

  async run(question: string) {
    const references = await this.knowledge.execute(question);
    const expression = question.match(/(?:计算|calculate)?\s*([\d\s+\-*/().%]{3,})/)?.[1];
    const calculation = expression ? this.calculator.execute(expression) : '';
    return {
      output: [
        references.length ? `检索到 ${references.length} 条知识库片段。` : '知识库暂无相关片段。',
        calculation ? `计算结果：${calculation}` : ''
      ].filter(Boolean).join('\n'),
      references,
      calculation
    };
  }
}

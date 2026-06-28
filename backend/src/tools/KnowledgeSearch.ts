import { Retriever } from '../rag/Retriever.js';
import type { Reference } from '../types.js';
import type { Tool } from './Tool.js';

export class KnowledgeSearch implements Tool<string, Reference[]> {
  name = 'KnowledgeSearch';
  private retriever = new Retriever();

  execute(input: string) {
    return this.retriever.search(input, 3);
  }
}

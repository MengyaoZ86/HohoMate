import { embed } from '../services/openai.js';

export class Embedding {
  create(text: string) {
    return embed(text);
  }
}

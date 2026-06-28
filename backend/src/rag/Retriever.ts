import { store } from '../database/db.js';
import { embed } from '../services/openai.js';
import type { Reference } from '../types.js';

export class Retriever {
  async search(query: string, topK = 3): Promise<Reference[]> {
    const queryVector = await embed(query);
    const documents = await store.listKnowledge();
    const scored = documents.flatMap((document) =>
      document.chunks.map((chunk) => ({
        documentId: document.id,
        title: document.title,
        chunkIndex: chunk.index,
        text: chunk.text,
        score: cosine(queryVector, chunk.embedding)
      }))
    );
    return scored.sort((a, b) => b.score - a.score).slice(0, topK);
  }
}

function cosine(a: number[], b: number[]) {
  const size = Math.min(a.length, b.length);
  let dot = 0;
  let left = 0;
  let right = 0;
  for (let index = 0; index < size; index += 1) {
    dot += a[index] * b[index];
    left += a[index] * a[index];
    right += b[index] * b[index];
  }
  return dot / ((Math.sqrt(left) || 1) * (Math.sqrt(right) || 1));
}

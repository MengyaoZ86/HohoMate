import type { Request, Response } from 'express';
import { makeId, store } from '../database/db.js';
import { Chunker } from '../rag/Chunker.js';
import { Embedding } from '../rag/Embedding.js';
import { Loader } from '../rag/Loader.js';
import { Retriever } from '../rag/Retriever.js';

const loader = new Loader();
const chunker = new Chunker();
const embedding = new Embedding();
const retriever = new Retriever();

export async function listKnowledge(_req: Request, res: Response) {
  res.json(await store.listKnowledge());
}

export async function uploadKnowledge(req: Request, res: Response) {
  if (!req.file) {
    res.status(400).json({ message: 'file is required' });
    return;
  }
  const text = await loader.load(req.file);
  const chunks = await Promise.all(
    chunker.split(text).map(async (chunk, index) => ({
      id: makeId(),
      text: chunk,
      index,
      embedding: await embedding.create(chunk)
    }))
  );
  const document = await store.addKnowledge({
    id: makeId(),
    title: req.file.originalname,
    type: req.file.mimetype,
    chunks,
    createdAt: new Date().toISOString()
  });
  res.json(document);
}

export async function searchKnowledge(req: Request, res: Response) {
  const { query } = req.body as { query?: string };
  if (!query) {
    res.status(400).json({ message: 'query is required' });
    return;
  }
  res.json(await retriever.search(query));
}

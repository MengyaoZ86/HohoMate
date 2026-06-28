import type { Request, Response } from 'express';
import { store } from '../database/db.js';

export async function getMemory(_req: Request, res: Response) {
  res.json(await store.getMemory());
}

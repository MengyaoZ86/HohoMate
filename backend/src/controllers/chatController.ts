import type { Request, Response } from 'express';
import { AgentManager } from '../agent/AgentManager.js';
import { store } from '../database/db.js';
import { ContextBuilder } from '../memory/Context.js';
import { Retriever } from '../rag/Retriever.js';
import { streamComplete } from '../services/openai.js';

const contextBuilder = new ContextBuilder();
const retriever = new Retriever();
const agentManager = new AgentManager();

export async function listConversations(_req: Request, res: Response) {
  res.json(await store.listConversations());
}

export async function createConversation(req: Request, res: Response) {
  res.json(await store.createConversation(req.body.title || 'New chat'));
}

export async function deleteConversation(req: Request, res: Response) {
  await store.deleteConversation(req.params.id);
  res.status(204).send();
}

export async function listMessages(req: Request, res: Response) {
  res.json(await store.listMessages(req.params.id));
}

export async function chat(req: Request, res: Response) {
  const { conversationId, message, temperature = 0.3, useAgent = false } = req.body as {
    conversationId?: string;
    message?: string;
    temperature?: number;
    useAgent?: boolean;
  };
  if (!message) {
    res.status(400).json({ message: 'message is required' });
    return;
  }

  const conversation = conversationId ? null : await store.createConversation(message.slice(0, 42));
  const id = conversationId || conversation!.id;
  await store.addMessage({ conversationId: id, role: 'user', content: message, time: new Date().toISOString() });

  if (useAgent) {
    const result = await agentManager.run(id, message);
    const saved = await store.addMessage({
      conversationId: id,
      role: 'assistant',
      content: result.answer,
      reference: result.references,
      time: new Date().toISOString()
    });
    await contextBuilder.updateAfterTurn(id, message);
    res.json({ conversationId: id, message: saved, steps: result.steps });
    return;
  }

  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache');
  res.setHeader('Connection', 'keep-alive');

  const built = await contextBuilder.build(id);
  const references = await retriever.search(message, 3);
  const knowledge = references.map((item, index) => `[${index + 1}] ${item.title}: ${item.text}`).join('\n\n');
  let answer = '';
  try {
    answer = await streamComplete(
      [
        { role: 'system', content: built.system },
        { role: 'user', content: `知识库片段：\n${knowledge || '无'}\n\n用户问题：${message}` }
      ],
      (token) => res.write(`data: ${JSON.stringify({ token })}\n\n`),
      temperature
    );
    const saved = await store.addMessage({
      conversationId: id,
      role: 'assistant',
      content: answer,
      reference: references,
      time: new Date().toISOString()
    });
    await contextBuilder.updateAfterTurn(id, message);
    res.write(`data: ${JSON.stringify({ done: true, conversationId: id, message: saved })}\n\n`);
    res.end();
  } catch (error) {
    res.write(`data: ${JSON.stringify({ error: error instanceof Error ? error.message : 'chat failed' })}\n\n`);
    res.end();
  }
}

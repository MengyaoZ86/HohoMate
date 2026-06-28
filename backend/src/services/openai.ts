import OpenAI from 'openai';
import type { ChatCompletionMessageParam } from 'openai/resources/chat/completions';

const apiKey = process.env.OPENAI_API_KEY;
const model = process.env.OPENAI_MODEL || 'gpt-4o-mini';
const embeddingModel = process.env.OPENAI_EMBEDDING_MODEL || 'text-embedding-3-small';
const client = apiKey ? new OpenAI({ apiKey }) : null;

export async function complete(messages: ChatCompletionMessageParam[], temperature = 0.3) {
  if (!client) {
    const last = messages.at(-1)?.content;
    return `本地演示回答：我已经收到问题「${String(last).slice(0, 80)}」。配置 OPENAI_API_KEY 后，这里会返回真实模型结果。`;
  }
  const response = await client.chat.completions.create({ model, messages, temperature });
  return response.choices[0]?.message.content || '';
}

export async function streamComplete(
  messages: ChatCompletionMessageParam[],
  onToken: (token: string) => void,
  temperature = 0.3
) {
  if (!client) {
    const text = await complete(messages, temperature);
    for (const token of text.match(/.{1,12}/g) || []) {
      onToken(token);
      await new Promise((resolve) => setTimeout(resolve, 20));
    }
    return text;
  }
  const stream = await client.chat.completions.create({ model, messages, temperature, stream: true });
  let full = '';
  for await (const part of stream) {
    const token = part.choices[0]?.delta.content || '';
    if (token) {
      full += token;
      onToken(token);
    }
  }
  return full;
}

export async function embed(text: string) {
  if (!client) return localEmbedding(text);
  const response = await client.embeddings.create({
    model: embeddingModel,
    input: text.slice(0, 8000)
  });
  return response.data[0].embedding;
}

function localEmbedding(text: string) {
  const vector = Array.from({ length: 128 }, () => 0);
  for (const [index, char] of Array.from(text).entries()) {
    vector[(char.charCodeAt(0) + index) % vector.length] += 1;
  }
  const length = Math.sqrt(vector.reduce((sum, value) => sum + value * value, 0)) || 1;
  return vector.map((value) => value / length);
}

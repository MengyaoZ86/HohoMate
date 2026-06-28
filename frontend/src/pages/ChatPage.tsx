import { Plus, Send, Trash2, Workflow } from 'lucide-react';
import { FormEvent, ReactNode, useEffect, useState } from 'react';
import { Button } from '../components/Button';
import { MarkdownMessage } from '../components/MarkdownMessage';
import {
  createConversation,
  deleteConversation,
  fetchConversations,
  fetchMemory,
  fetchMessages,
  runAgent,
  streamChat
} from '../services/api';
import { useAppStore } from '../store/useAppStore';

export function ChatPage() {
  const {
    conversations,
    activeConversationId,
    messages,
    memory,
    settings,
    setConversations,
    setActiveConversationId,
    setMessages,
    appendMessage,
    patchLastAssistant,
    setMemory,
    setAgentSteps
  } = useAppStore();
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    void refresh();
  }, []);

  useEffect(() => {
    if (!activeConversationId) return;
    fetchMessages(activeConversationId).then(setMessages);
  }, [activeConversationId, setMessages]);

  async function refresh() {
    const [nextConversations, nextMemory] = await Promise.all([fetchConversations(), fetchMemory()]);
    setConversations(nextConversations);
    setMemory(nextMemory);
    if (!activeConversationId && nextConversations[0]) setActiveConversationId(nextConversations[0].id);
  }

  async function handleNewChat() {
    const created = await createConversation('New chat');
    setConversations([created, ...conversations]);
    setActiveConversationId(created.id);
    setMessages([]);
  }

  async function handleDelete(id: string) {
    await deleteConversation(id);
    const next = conversations.filter((item) => item.id !== id);
    setConversations(next);
    setActiveConversationId(next[0]?.id);
    if (!next[0]) setMessages([]);
  }

  async function sendMessage(useAgent = false) {
    const text = input.trim();
    if (!text || loading) return;
    setInput('');
    setLoading(true);
    appendMessage({ conversationId: activeConversationId || 'pending', role: 'user', content: text, time: new Date().toISOString() });
    appendMessage({ conversationId: activeConversationId || 'pending', role: 'assistant', content: '', time: new Date().toISOString() });
    try {
      if (useAgent) {
        const result = await runAgent(activeConversationId, text, settings.temperature);
        setActiveConversationId(result.conversationId);
        setAgentSteps(result.steps);
        setMessages(await fetchMessages(result.conversationId));
      } else {
        const result = await streamChat(
          { conversationId: activeConversationId, message: text, temperature: settings.temperature },
          patchLastAssistant
        );
        if (result) {
          setActiveConversationId(result.conversationId);
          setMessages(await fetchMessages(result.conversationId));
        }
      }
      await refresh();
    } finally {
      setLoading(false);
    }
  }

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    await sendMessage(false);
  }

  return (
    <div className="grid h-screen grid-cols-[260px_minmax(0,1fr)_300px]">
      <section className="border-r border-ink/10 bg-white p-3">
        <div className="mb-3 flex items-center justify-between">
          <h1 className="text-lg font-semibold">HohoMate</h1>
          <Button variant="ghost" onClick={handleNewChat} title="New chat">
            <Plus size={16} />
          </Button>
        </div>
        <div className="space-y-2">
          {conversations.map((item) => (
            <div
              key={item.id}
              className={`group flex items-center gap-2 rounded-md px-3 py-2 text-sm ${
                item.id === activeConversationId ? 'bg-mist' : 'hover:bg-ink/5'
              }`}
            >
              <button className="min-w-0 flex-1 truncate text-left" onClick={() => setActiveConversationId(item.id)}>
                {item.title}
              </button>
              <button className="opacity-0 transition group-hover:opacity-100" onClick={() => handleDelete(item.id)} title="Delete">
                <Trash2 size={15} />
              </button>
            </div>
          ))}
        </div>
      </section>

      <section className="flex min-w-0 flex-col">
        <div className="border-b border-ink/10 bg-white px-5 py-3">
          <div className="font-semibold">Chat</div>
        </div>
        <div className="min-h-0 flex-1 space-y-4 overflow-y-auto p-5">
          {messages.map((message, index) => (
            <article
              key={message.id || index}
              className={`rounded-md border p-4 ${message.role === 'user' ? 'ml-auto max-w-2xl border-coral/30 bg-white' : 'mr-auto max-w-3xl border-ink/10 bg-white'}`}
            >
              <div className="mb-2 text-xs font-semibold uppercase text-ink/45">{message.role}</div>
              <MarkdownMessage content={message.content || (loading ? '...' : '')} />
              {message.reference?.length ? (
                <div className="mt-3 border-t border-ink/10 pt-2 text-xs text-ink/55">
                  {message.reference.map((ref) => (
                    <div key={`${ref.documentId}-${ref.chunkIndex}`}>{ref.title} · chunk {ref.chunkIndex + 1}</div>
                  ))}
                </div>
              ) : null}
            </article>
          ))}
        </div>
        <form className="border-t border-ink/10 bg-white p-4" onSubmit={handleSubmit}>
          <textarea
            value={input}
            onChange={(event) => setInput(event.target.value)}
            rows={3}
            placeholder="Ask with memory, RAG, or multi-agent..."
            className="mb-3 w-full resize-none rounded-md border border-ink/15 bg-white p-3 outline-none focus:border-coral"
          />
          <div className="flex justify-end gap-2">
            <Button type="button" variant="ghost" disabled={loading} onClick={() => sendMessage(true)}>
              <Workflow size={16} />
              Agent
            </Button>
            <Button type="submit" disabled={loading}>
              <Send size={16} />
              Send
            </Button>
          </div>
        </form>
      </section>

      <aside className="border-l border-ink/10 bg-white p-4">
        <h2 className="mb-4 font-semibold">Context</h2>
        <Panel title="Memory">
          <div className="space-y-1">
            {memory?.profile.map((item) => <div key={item}>• {item}</div>) || 'No profile yet'}
          </div>
        </Panel>
        <Panel title="Summary">{memory?.summary || 'No summary yet'}</Panel>
        <Panel title="Agent">Use the Agent button to run Coordinator → Researcher → Writer.</Panel>
      </aside>
    </div>
  );
}

function Panel({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="mb-3 rounded-md border border-ink/10 p-3 text-sm">
      <div className="mb-2 font-medium">{title}</div>
      <div className="text-ink/65">{children}</div>
    </section>
  );
}

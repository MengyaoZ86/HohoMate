import { Search, Upload } from 'lucide-react';
import { ChangeEvent, useEffect, useState } from 'react';
import { Button } from '../components/Button';
import { fetchKnowledge, searchKnowledge, uploadKnowledge } from '../services/api';
import type { KnowledgeDocument, Reference } from '../types';

export function KnowledgePage() {
  const [documents, setDocuments] = useState<KnowledgeDocument[]>([]);
  const [active, setActive] = useState<KnowledgeDocument | null>(null);
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<Reference[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchKnowledge().then((items) => {
      setDocuments(items);
      setActive(items[0] || null);
    });
  }, []);

  async function handleFile(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;
    setLoading(true);
    try {
      const uploaded = await uploadKnowledge(file);
      setDocuments([uploaded, ...documents]);
      setActive(uploaded);
    } finally {
      setLoading(false);
    }
  }

  async function handleSearch() {
    if (!query.trim()) return;
    setResults(await searchKnowledge(query));
  }

  return (
    <div className="grid h-screen grid-cols-[300px_minmax(0,1fr)]">
      <section className="border-r border-ink/10 bg-white p-4">
        <div className="mb-4 flex items-center justify-between">
          <h1 className="text-lg font-semibold">Knowledge</h1>
          <label className="inline-flex h-9 cursor-pointer items-center gap-2 rounded-md bg-ink px-3 text-sm font-medium text-white">
            <Upload size={16} />
            Upload
            <input type="file" accept=".pdf,.txt,.md" className="hidden" onChange={handleFile} />
          </label>
        </div>
        {loading ? <div className="text-sm text-ink/50">Parsing and embedding...</div> : null}
        <div className="space-y-2">
          {documents.map((document) => (
            <button
              key={document.id}
              onClick={() => setActive(document)}
              className={`w-full rounded-md border p-3 text-left text-sm ${
                active?.id === document.id ? 'border-coral bg-mist' : 'border-ink/10 bg-white hover:bg-ink/5'
              }`}
            >
              <div className="truncate font-medium">{document.title}</div>
              <div className="text-xs text-ink/50">{document.chunks.length} chunks</div>
            </button>
          ))}
        </div>
      </section>
      <section className="min-w-0 overflow-y-auto p-6">
        <div className="mb-5 flex gap-2">
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search knowledge..."
            className="h-10 flex-1 rounded-md border border-ink/15 bg-white px-3 outline-none focus:border-coral"
          />
          <Button onClick={handleSearch}>
            <Search size={16} />
            Search
          </Button>
        </div>
        {results.length ? (
          <div className="mb-6 grid gap-3">
            {results.map((result) => (
              <article key={`${result.documentId}-${result.chunkIndex}`} className="rounded-md border border-gold/40 bg-white p-4">
                <div className="mb-2 text-sm font-semibold">{result.title} · score {result.score.toFixed(3)}</div>
                <p className="text-sm leading-6 text-ink/70">{result.text}</p>
              </article>
            ))}
          </div>
        ) : null}
        <h2 className="mb-3 text-lg font-semibold">{active?.title || 'Document preview'}</h2>
        <div className="grid gap-3">
          {active?.chunks.map((chunk) => (
            <article key={chunk.id} className="rounded-md border border-ink/10 bg-white p-4">
              <div className="mb-2 text-xs font-semibold uppercase text-ink/45">Chunk {chunk.index + 1}</div>
              <p className="text-sm leading-6 text-ink/70">{chunk.text}</p>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}

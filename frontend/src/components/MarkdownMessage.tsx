import hljs from 'highlight.js';
import { useEffect } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import 'highlight.js/styles/github.css';

export function MarkdownMessage({ content }: { content: string }) {
  useEffect(() => {
    document.querySelectorAll('pre code').forEach((block) => hljs.highlightElement(block as HTMLElement));
  }, [content]);

  return (
    <div className="prose prose-sm max-w-none prose-pre:rounded-md prose-pre:bg-ink prose-pre:text-white">
      <ReactMarkdown remarkPlugins={[remarkGfm]}>{content}</ReactMarkdown>
    </div>
  );
}

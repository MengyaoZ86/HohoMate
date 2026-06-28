# HohoMate

HohoMate is a React + Node.js + MongoDB portfolio project for an AI assistant with RAG, memory, tools, and a small multi-agent workflow.

## Quick Start

```bash
npm install
cp backend/.env.example backend/.env
npm run dev
```

Frontend: `http://localhost:5173`

Backend: `http://localhost:4000`

## Features

- Streaming chat UI with Markdown, code highlighting, and Mermaid blocks.
- Knowledge base upload for PDF, TXT, and Markdown files.
- RAG pipeline: parse, chunk, embed, persist, retrieve top matches, answer with references.
- Three-layer memory: recent messages, periodic summary, profile.
- Multi-agent flow: Coordinator, Researcher, Writer.
- Tool interface with KnowledgeSearch and Calculator.

The backend works best with `OPENAI_API_KEY` and `MONGODB_URI`, but includes a local fallback model and in-memory storage for first-run demos.

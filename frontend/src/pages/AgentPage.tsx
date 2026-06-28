import { CheckCircle2, CircleDotDashed } from 'lucide-react';
import { useAppStore } from '../store/useAppStore';

const agents = ['Coordinator', 'Researcher', 'Writer'] as const;

export function AgentPage() {
  const steps = useAppStore((state) => state.agentSteps);

  return (
    <div className="h-screen overflow-y-auto p-6">
      <h1 className="mb-5 text-xl font-semibold">Agent</h1>
      <div className="grid gap-4 lg:grid-cols-3">
        {agents.map((agent) => {
          const step = steps.find((item) => item.agent === agent);
          const finished = step?.status === 'Finished';
          return (
            <article key={agent} className="rounded-md border border-ink/10 bg-white p-5">
              <div className="mb-4 flex items-center justify-between">
                <h2 className="font-semibold">{agent}</h2>
                {finished ? <CheckCircle2 className="text-moss" size={20} /> : <CircleDotDashed className="text-ink/35" size={20} />}
              </div>
              <div className="mb-3 text-sm text-ink/50">{step?.status || 'Idle'}</div>
              <p className="whitespace-pre-wrap text-sm leading-6 text-ink/70">{step?.output || promptFor(agent)}</p>
            </article>
          );
        })}
      </div>
    </div>
  );
}

function promptFor(agent: (typeof agents)[number]) {
  const prompts = {
    Coordinator: '负责拆解任务，决定是否需要检索、计算和写作。',
    Researcher: '负责调用 KnowledgeSearch 和 Calculator 工具。',
    Writer: '负责整合上下文、检索结果和用户问题生成答案。'
  };
  return prompts[agent];
}

import { ContextBuilder } from '../memory/Context.js';
import type { AgentStep } from '../types.js';
import { Coordinator } from './Coordinator.js';
import { ResearchAgent } from './ResearchAgent.js';
import { WriterAgent } from './WriterAgent.js';

export class AgentManager {
  private coordinator = new Coordinator();
  private researcher = new ResearchAgent();
  private writer = new WriterAgent();
  private context = new ContextBuilder();

  async run(conversationId: string, question: string) {
    const steps: AgentStep[] = [];
    steps.push({ agent: 'Coordinator', status: 'Running', output: '' });
    const plan = await this.coordinator.run(question);
    steps[0] = { agent: 'Coordinator', status: 'Finished', output: plan };

    steps.push({ agent: 'Researcher', status: 'Running', output: '' });
    const research = await this.researcher.run(question);
    steps[1] = { agent: 'Researcher', status: 'Finished', output: research.output };

    steps.push({ agent: 'Writer', status: 'Running', output: '' });
    const built = await this.context.build(conversationId);
    const answer = await this.writer.run(question, built.system, research.references);
    steps[2] = { agent: 'Writer', status: 'Finished', output: answer };

    return { answer, references: research.references, steps };
  }
}

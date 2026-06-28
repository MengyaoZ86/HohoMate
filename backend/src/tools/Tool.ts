export interface Tool<TInput = unknown, TOutput = unknown> {
  name: string;
  execute(input: TInput): Promise<TOutput> | TOutput;
}

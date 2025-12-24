import axios from 'axios';

const aiEnabled = import.meta.env.VITE_AI_ENABLED === 'true';
const model = import.meta.env.VITE_AI_MODEL || 'gpt-5_1-codex-preview';
const endpoint = import.meta.env.VITE_AI_ENDPOINT || 'https://api.example.com/v1/chat/completions';
const apiKey = import.meta.env.VITE_AI_API_KEY;

const client = axios.create({
  baseURL: endpoint,
  timeout: 15_000,
});

function ensureAiConfigured() {
  if (!aiEnabled) throw new Error('AI model (GPT-5.1-Codex preview) not enabled: set VITE_AI_ENABLED=true');
}

export interface AIMessage {
  role: 'system' | 'user' | 'assistant';
  content: string;
}

export interface AICompletionOptions {
  temperature?: number;
  maxTokens?: number;
  topP?: number;
  presencePenalty?: number;
  frequencyPenalty?: number;
}

export interface AICompletionResponse {
  id: string;
  model: string;
  created: number;
  choices: Array<{
    index: number;
    finish_reason: string;
    message: { role: 'assistant'; content: string };
  }>;
  usage?: { prompt_tokens: number; completion_tokens: number; total_tokens: number };
}

function formatAxiosError(err: unknown) {
  if (axios.isAxiosError(err)) {
    if (err.code === 'ECONNABORTED') return new Error('AI request timed out');
    if (err.response) return new Error(`AI API error: ${err.response.status} ${err.response.statusText}`);
    return new Error(`Network error: ${err.message}`);
  }
  return new Error(String(err || 'Unknown AI error'));
}

export async function getAICompletion(messages: AIMessage[], opts: AICompletionOptions = {}): Promise<string> {
  ensureAiConfigured();
  if (!messages.length) throw new Error('No messages provided');

  try {
    const headers: Record<string, string> = { 'Content-Type': 'application/json' };
    if (apiKey) headers['Authorization'] = `Bearer ${apiKey}`;

    const { data } = await client.post<AICompletionResponse>('', {
      model,
      messages,
      temperature: opts.temperature ?? 0.3,
      max_tokens: opts.maxTokens ?? 512,
      top_p: opts.topP ?? 1,
      presence_penalty: opts.presencePenalty ?? 0,
      frequency_penalty: opts.frequencyPenalty ?? 0,
    }, { headers });

    const choice = data.choices[0];
    return choice?.message?.content ?? '';
  } catch (err) {
    throw formatAxiosError(err);
  }
}

export function isAIEnabled(): boolean {
  return aiEnabled;
}

export function getAIModel(): string {
  return model;
}

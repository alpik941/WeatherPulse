import { useQuery } from '@tanstack/react-query';
import { getAICompletion, isAIEnabled, AIMessage, getAIModel } from '../services/ai';

interface UseAICompletionParams {
  messages: AIMessage[];
  enabled?: boolean; // optional extra toggle
}

export function useAICompletion({ messages, enabled = true }: UseAICompletionParams) {
  const queryKey = ['aiCompletion', getAIModel(), messages.map(m => `${m.role}:${m.content}`).join('|')];

  return useQuery({
    queryKey,
    enabled: isAIEnabled() && enabled,
    staleTime: 1000 * 60 * 5,
    queryFn: async () => {
      return await getAICompletion(messages);
    },
  });
}

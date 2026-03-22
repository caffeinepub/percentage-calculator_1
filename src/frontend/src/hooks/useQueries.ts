import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useActor } from "./useActor";

export interface HistoryEntry {
  id: bigint;
  calcType: string;
  expression: string;
  result: number;
  timestamp: bigint;
}

export function useGetHistory() {
  const { actor, isFetching } = useActor();
  return useQuery<HistoryEntry[]>({
    queryKey: ["history"],
    queryFn: async () => {
      if (!actor) return [];
      return (actor as any).getHistory();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useAddHistory() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      calcType,
      expression,
      result,
    }: {
      calcType: string;
      expression: string;
      result: number;
    }) => (actor as any).addHistory(calcType, expression, result),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["history"] });
    },
  });
}

export function useClearHistory() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: () => (actor as any).clearHistory(),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["history"] });
    },
  });
}

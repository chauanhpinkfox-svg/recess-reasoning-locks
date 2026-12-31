import { createContext, useContext, type ReactNode } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useHydrated } from "@tanstack/react-router";
import { getGameSession, updateGameSession } from "@/lib/game-session.functions";
import type { Action, Snapshot } from "@/lib/game-session";
const Context = createContext<{ data: Snapshot | undefined; busy: boolean; error: string; act: (action: Action) => Promise<Snapshot>; refresh: () => void } | null>(null);
export function PlayerProvider({ children }: { children: ReactNode }) {
  const client = useQueryClient(); const hydrated = useHydrated();
  const load = useServerFn(getGameSession); const save = useServerFn(updateGameSession);
  const query = useQuery({ queryKey: ["player"], queryFn: () => load(), enabled: hydrated, retry: false, staleTime: Infinity });
  const mutation = useMutation({ mutationFn: (action: Action) => save({ data: action }), onSuccess: data => { client.setQueryData(["player"],data); }, onError: () => { client.invalidateQueries({ queryKey: ["player"] }); } });
  return <Context.Provider value={{ data: query.data, busy: mutation.isPending || query.isLoading, error: mutation.error instanceof Error ? mutation.error.message : query.error instanceof Error ? query.error.message : "", act: action => mutation.mutateAsync(action), refresh: () => { mutation.reset(); client.invalidateQueries({ queryKey: ["player"] }); } }}>{children}</Context.Provider>;
}
export function usePlayer() { const value = useContext(Context); if (!value) throw new Error("Missing PlayerProvider"); return value; }

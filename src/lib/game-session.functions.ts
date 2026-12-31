import { createServerFn } from "@tanstack/react-start";
import { actionSchema } from "./game-session";
export const getGameSession = createServerFn({ method: "GET" }).handler(async () => {
  const { loadSnapshot } = await import("./game-session.server");
  return loadSnapshot();
});
export const updateGameSession = createServerFn({ method: "POST" }).inputValidator((data) => actionSchema.parse(data)).handler(async ({ data }) => {
  const { act } = await import("./game-session.server");
  return act(data);
});

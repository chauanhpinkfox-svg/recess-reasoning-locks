import { createServerFn } from "@tanstack/react-start";
import { guidanceInputSchema } from "./topic-guidance";

export const getTopicGuidance = createServerFn({ method: "POST" })
  .inputValidator((data) => guidanceInputSchema.parse(data))
  .handler(async ({ data }) => {
    const { topicGuidance } = await import("./tutor.server");
    return topicGuidance(data);
  });
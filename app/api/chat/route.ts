import { handleChat } from "@/features/ask-assistant/index.server";

export const maxDuration = 30;

export function POST(req: Request): Promise<Response> {
  return handleChat(req);
}

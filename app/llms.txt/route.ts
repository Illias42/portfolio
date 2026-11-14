import { portfolioDigest } from "@/features/ask-assistant/index.server";

export const dynamic = "force-static";

export function GET(): Response {
  return new Response(portfolioDigest(), {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
}

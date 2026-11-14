import "server-only";
import { assistantLimits } from "../config/assistant";

export type AssistantErrorCode =
  | "disabled"
  | "rate_limit"
  | "quota_exceeded"
  | "invalid_request"
  | "service_error";

interface Bucket {
  count: number;
  resetAt: number;
}

const buckets = new Map<string, Bucket>();

function prune(now: number) {
  for (const [key, bucket] of buckets) {
    if (now > bucket.resetAt) buckets.delete(key);
  }
}

function clientIp(req: Request): string {
  return (
    req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ??
    req.headers.get("x-real-ip") ??
    "unknown"
  );
}

export function jsonError(status: number, error: AssistantErrorCode): Response {
  return Response.json({ error }, { status });
}

export function rateLimit(req: Request): Response | null {
  const now = Date.now();
  if (buckets.size > 5000) prune(now);
  const key = clientIp(req);
  const bucket = buckets.get(key);
  if (!bucket || now > bucket.resetAt) {
    buckets.set(key, { count: 1, resetAt: now + assistantLimits.rateWindowMs });
    return null;
  }
  if (bucket.count >= assistantLimits.rateMaxRequests) return jsonError(429, "rate_limit");
  buckets.set(key, { ...bucket, count: bucket.count + 1 });
  return null;
}

export async function readJson(req: Request): Promise<unknown> {
  try {
    return await req.json();
  } catch {
    return null;
  }
}

export function upstreamStatus(error: unknown): number | undefined {
  if (typeof error !== "object" || error === null || !("statusCode" in error)) return undefined;
  return typeof error.statusCode === "number" ? error.statusCode : undefined;
}

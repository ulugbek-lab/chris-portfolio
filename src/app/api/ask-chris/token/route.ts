import { GoogleGenAI } from "@google/genai";
import {
  FREE_LIVE_MODEL,
  SESSION_SECONDS,
  liveConfig,
} from "@/lib/ask-chris/config";
import {
  publicGuardConfigured,
  reserveSession,
  verifyChallenge,
} from "@/lib/ask-chris/guard";

const headers = {
  "Cache-Control": "no-store, private",
  "X-Content-Type-Options": "nosniff",
};
const fail = (code: string, status: number) =>
  Response.json(
    { code },
    {
      status,
      headers: {
        ...headers,
        ...(status === 429 ? { "Retry-After": "210" } : {}),
      },
    },
  );

export async function POST(request: Request) {
  const production = process.env.NODE_ENV === "production";
  const origin = production
    ? process.env.ASK_CHRIS_ORIGIN
    : new URL(request.url).origin;
  if (
    !origin ||
    request.headers.get("origin") !== origin ||
    request.headers.get("sec-fetch-site") === "cross-site"
  )
    return fail("FORBIDDEN", 403);
  if (!request.headers.get("content-type")?.startsWith("application/json"))
    return fail("INVALID_REQUEST", 400);
  const model = process.env.GEMINI_LIVE_MODEL || FREE_LIVE_MODEL;
  // Allowlist protects against accidentally selecting a paid replacement.
  if (
    process.env.ASK_CHRIS_ENABLED !== "true" ||
    process.env.GEMINI_FREE_TIER_CONFIRMED !== "true" ||
    !process.env.GEMINI_API_KEY ||
    model !== FREE_LIVE_MODEL
  )
    return fail("UNAVAILABLE", 503);
  if (production && !publicGuardConfigured()) return fail("UNAVAILABLE", 503);
  try {
    const raw = await request.text();
    if (raw.length > 4096) return fail("INVALID_REQUEST", 400);
    let body;
    try {
      body = JSON.parse(raw);
    } catch {
      return fail("INVALID_REQUEST", 400);
    }
    if (!body || !["en", "ko"].includes(body.locale))
      return fail("INVALID_REQUEST", 400);
    // Vercel overwrites this header; never trust generic x-forwarded-for.
    const ip = production
      ? request.headers.get("x-vercel-forwarded-for")?.split(",")[0]?.trim()
      : "local";
    if (!ip) return fail("UNAVAILABLE", 503);
    if (
      production &&
      (typeof body.challenge !== "string" ||
        body.challenge.length > 2048 ||
        !(await verifyChallenge(body.challenge, ip)))
    )
      return fail("CHALLENGE_REQUIRED", 403);
    if (!(await reserveSession(ip, production)))
      return fail("RATE_LIMITED", 429);
    const now = Date.now();
    const expiresAt = now + SESSION_SECONDS * 1000;
    const client = new GoogleGenAI({
      apiKey: process.env.GEMINI_API_KEY,
      httpOptions: { apiVersion: "v1beta", timeout: 10000, retryOptions: { attempts: 1 } },
    });
    const token = await client.authTokens.create({
      config: {
        uses: 1,
        expireTime: new Date(expiresAt).toISOString(),
        newSessionExpireTime: new Date(now + 30000).toISOString(),
        liveConnectConstraints: { model, config: liveConfig(body.locale) },
        // Omitted lockAdditionalFields locks the complete effective config.
      },
    });
    if (!token.name) return fail("UNAVAILABLE", 503);
    return Response.json(
      { token: token.name, model, expiresAt, apiVersion: "v1beta" },
      { headers },
    );
  } catch (error) {
    const status =
      typeof error === "object" && error !== null && "status" in error
        ? Number(error.status)
        : 0;
    // Never return/log upstream messages, credentials or conversation content.
    return fail(
      status === 429
        ? "QUOTA_EXHAUSTED"
        : status === 401 || status === 403
          ? "CREDENTIALS"
          : "UNAVAILABLE",
      status === 429 ? 429 : 503,
    );
  }
}

import { createHmac } from "node:crypto";

// One shared lease reserves a slot for the token's entire lifetime, including
// connection setup. Never release early based on an untrusted browser message.
const LEASE_SECONDS = 210;
const lua = `
if redis.call('EXISTS', KEYS[1]) == 1 then return 0 end
if tonumber(redis.call('GET', KEYS[2]) or '0') >= 3 then return 0 end
if tonumber(redis.call('GET', KEYS[3]) or '0') >= 20 then return 0 end
redis.call('SET', KEYS[1], '1', 'EX', 210)
local n = redis.call('INCR', KEYS[2]); if n == 1 then redis.call('EXPIRE', KEYS[2], 3600) end
local d = redis.call('INCR', KEYS[3]); if d == 1 then redis.call('EXPIRE', KEYS[3], 86400) end
return 1`;
const local = { lease: 0, hour: 0, hourly: 0, day: 0, daily: 0 };
export function publicGuardConfigured() {
  return Boolean(
    process.env.VERCEL === "1" &&
    process.env.ASK_CHRIS_ORIGIN &&
    process.env.ASK_CHRIS_RATE_SECRET &&
    process.env.UPSTASH_REDIS_REST_URL &&
    process.env.UPSTASH_REDIS_REST_TOKEN &&
    process.env.TURNSTILE_SECRET_KEY &&
    process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY,
  );
}
export async function reserveSession(ip: string, production: boolean) {
  if (!production) {
    const now = Date.now();
    if (now - local.hour >= 3600000) {
      local.hour = now;
      local.hourly = 0;
    }
    if (now - local.day >= 86400000) {
      local.day = now;
      local.daily = 0;
    }
    if (local.lease > now || local.hourly >= 3 || local.daily >= 20)
      return false;
    local.lease = now + LEASE_SECONDS * 1000;
    local.hourly++;
    local.daily++;
    return true;
  }
  if (!publicGuardConfigured()) throw new Error("guard unavailable");
  const hash = createHmac("sha256", process.env.ASK_CHRIS_RATE_SECRET!)
    .update(ip)
    .digest("hex");
  const response = await fetch(process.env.UPSTASH_REDIS_REST_URL!, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${process.env.UPSTASH_REDIS_REST_TOKEN}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify([
      "EVAL",
      lua,
      "3",
      "ask-chris:lease",
      `ask-chris:ip:${hash}`,
      "ask-chris:daily",
    ]),
    signal: AbortSignal.timeout(5000),
    cache: "no-store",
  });
  if (!response.ok) throw new Error("guard unavailable");
  const result = await response.json();
  if (result.error || ![0, 1].includes(result.result))
    throw new Error("guard unavailable");
  return result.result === 1;
}
export async function verifyChallenge(token: string, ip: string) {
  const response = await fetch(
    "https://challenges.cloudflare.com/turnstile/v0/siteverify",
    {
      method: "POST",
      body: new URLSearchParams({
        secret: process.env.TURNSTILE_SECRET_KEY!,
        response: token,
        remoteip: ip,
      }),
      signal: AbortSignal.timeout(5000),
    },
  );
  if (!response.ok) return false;
  const data = await response.json();
  return (
    data.success === true &&
    data.action === "ask-chris" &&
    data.hostname === new URL(process.env.ASK_CHRIS_ORIGIN!).hostname
  );
}

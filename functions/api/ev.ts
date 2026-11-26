interface D1PreparedStatement {
  bind(...values: unknown[]): D1PreparedStatement;
  run(): Promise<unknown>;
}

interface D1Database {
  prepare(query: string): D1PreparedStatement;
}

interface Env {
  DB: D1Database;
}

interface CfProps {
  country?: string;
  region?: string;
  city?: string;
}

interface EventContext {
  request: Request & { cf?: CfProps };
  env: Env;
}

const ALLOWED_EVENTS = new Set([
  'visit',
  'search',
  'publisher',
  'pdf',
  'share_link',
  'copy_text',
  'promo',
]);

function clean(value: unknown, maxLen = 64): string {
  if (typeof value !== 'string') return '';
  return value.trim().slice(0, maxLen);
}

function noContent(): Response {
  return new Response(null, {
    status: 204,
    headers: { 'Cache-Control': 'no-store' },
  });
}

async function dailyUid(day: string, ip: string, ua: string): Promise<string> {
  const raw = new TextEncoder().encode(`${day}|${ip}|${ua}`);
  const digest = await crypto.subtle.digest('SHA-256', raw);
  const bytes = new Uint8Array(digest);
  let hex = '';
  for (let i = 0; i < 6; i++) {
    hex += bytes[i].toString(16).padStart(2, '0');
  }
  return hex;
}

export async function onRequestPost(context: EventContext): Promise<Response> {
  try {
    const raw = await context.request.text();
    if (!raw || raw.length > 1024) return noContent();

    const body = JSON.parse(raw) as Record<string, unknown>;
    const ev = clean(body.ev, 24);
    if (!ALLOWED_EVENTS.has(ev)) return noContent();
    if (ev === 'search' && Math.random() >= 0.25) return noContent();

    const label = clean(body.label, 80);
    const valNum = typeof body.val === 'number' && Number.isFinite(body.val)
      ? Math.max(0, Math.min(1_000_000, Math.round(body.val)))
      : 0;
    const device = clean(body.device, 16);
    const ref = clean(body.ref, 80);
    const utm = clean(body.utm, 80);

    const nowMs = Date.now();
    const ts = Math.floor(nowMs / 1000);
    const brt = new Date(nowMs - 3 * 3_600_000);
    const day = brt.toISOString().slice(0, 10);
    const hour = brt.getUTCHours();

    const ip = context.request.headers.get('CF-Connecting-IP') ?? '';
    const ua = context.request.headers.get('User-Agent') ?? '';
    const uid = await dailyUid(day, ip, ua);

    const cf = context.request.cf ?? {};
    const country = clean(cf.country, 8);
    const region = clean(cf.region, 64);
    const city = clean(cf.city, 64);

    await context.env.DB.prepare(
      'INSERT INTO events (ts, day, hour, uid, ev, label, val, country, region, city, device, ref, utm) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
    )
      .bind(ts, day, hour, uid, ev, label, valNum, country, region, city, device, ref, utm)
      .run();
  } catch {
    // Telemetry must never break user flows
  }
  return noContent();
}

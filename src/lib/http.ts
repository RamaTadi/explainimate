import 'server-only';
import { NextResponse } from 'next/server';
import type { z } from 'zod';
import { DbNotConfiguredError } from '@/db/client';

export const json = (data: unknown, status = 200, headers?: Record<string, string>) =>
  NextResponse.json(data, { status, headers: { 'cache-control': 'no-store', ...headers } });
export const fail = (status: number, error: string, extra?: Record<string, unknown>) => json({ error, ...extra }, status);

/** CSRF defense for cookie-authenticated mutations: Origin must match Host. */
export function sameOrigin(req: Request): boolean {
  const origin = req.headers.get('origin');
  if (!origin) return req.headers.get('sec-fetch-site') === 'same-origin';
  try {
    const host = req.headers.get('x-forwarded-host') ?? req.headers.get('host');
    return new URL(origin).host === host;
  } catch {
    return false;
  }
}

export function clientIp(req: Request): string {
  return req.headers.get('x-real-ip') ?? req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ?? 'unknown';
}

export async function parseBody<T extends z.ZodType>(req: Request, schema: T, maxBytes = 64_000): Promise<{ ok: true; data: z.infer<T> } | { ok: false; res: Response }> {
  const text = await req.text();
  if (text.length > maxBytes) return { ok: false, res: fail(413, 'Request too large.') };
  let raw: unknown;
  try {
    raw = JSON.parse(text || '{}');
  } catch {
    return { ok: false, res: fail(400, 'Invalid JSON.') };
  }
  const p = schema.safeParse(raw);
  if (!p.success) return { ok: false, res: fail(400, p.error.issues[0]?.message ?? 'Invalid request.') };
  return { ok: true, data: p.data };
}

/** Wraps a route handler: maps "no database" to 503 and hides internal errors. */
export function route<A extends unknown[]>(fn: (...args: A) => Promise<Response>) {
  return async (...args: A): Promise<Response> => {
    try {
      return await fn(...args);
    } catch (e) {
      if (e instanceof DbNotConfiguredError) return fail(503, e.message, { code: 'accounts_disabled' });
      console.error('[api]', e);
      return fail(500, 'Something went wrong. Please try again.');
    }
  };
}

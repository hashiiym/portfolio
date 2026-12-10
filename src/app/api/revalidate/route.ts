import crypto from 'node:crypto';
import { revalidatePath, revalidateTag } from 'next/cache';
import { NextResponse, type NextRequest } from 'next/server';

export const dynamic = 'force-dynamic';

const MAX_CLOCK_SKEW_MS = 300_000;
const NONCE_TTL_MS = 310_000;
const MAX_NONCE_ENTRIES = 2000;
const VALID_TAG_REGEX = /^portfolio:[a-z0-9:_-]{1,240}$/;

// In-memory replay guard per server instance.
const seenNonces = new Map<string, number>();

function pruneNonces(nowMs: number): void {
  for (const [nonce, expiresAt] of seenNonces.entries()) {
    if (expiresAt <= nowMs) {
      seenNonces.delete(nonce);
    }
  }
  while (seenNonces.size >= MAX_NONCE_ENTRIES) {
    const oldestKey = seenNonces.keys().next().value;
    if (!oldestKey) break;
    seenNonces.delete(oldestKey);
  }
}

/**
 * Accepts ISO-8601 date strings OR numeric Unix epochs (10-digit seconds or 13-digit ms).
 */
function parseTimestampMs(raw: string | null): number | null {
  if (!raw) return null;
  const trimmed = raw.trim();
  if (!trimmed) return null;

  if (/^\d{10,13}$/.test(trimmed)) {
    const numeric = Number(trimmed);
    if (!Number.isFinite(numeric)) return null;
    return trimmed.length <= 10 ? numeric * 1000 : numeric;
  }

  const parsedMs = Date.parse(trimmed);
  return Number.isNaN(parsedMs) ? null : parsedMs;
}

function isValidPath(candidate: unknown): candidate is string {
  return (
    typeof candidate === 'string' &&
    candidate.length > 0 &&
    candidate.length <= 1024 &&
    candidate.startsWith('/') &&
    !candidate.startsWith('//') &&
    !candidate.includes('..')
  );
}

function isValidTag(candidate: unknown): candidate is string {
  return typeof candidate === 'string' && VALID_TAG_REGEX.test(candidate);
}

export async function POST(request: NextRequest) {
  const secret = process.env.REVALIDATION_SECRET?.trim();
  if (!secret) {
    return NextResponse.json(
      { error: 'Revalidation secret is not configured.' },
      { status: 503 }
    );
  }

  const rawTimestamp = request.headers.get('x-revalidation-timestamp');
  const rawNonce = request.headers.get('x-revalidation-nonce')?.trim() ?? '';
  const rawSignature =
    request.headers.get('x-revalidation-signature')?.trim() ?? '';

  const timestampMs = parseTimestampMs(rawTimestamp);
  const nowMs = Date.now();

  if (
    timestampMs === null ||
    Number.isNaN(timestampMs) ||
    Math.abs(nowMs - timestampMs) > MAX_CLOCK_SKEW_MS
  ) {
    return NextResponse.json(
      { error: 'Invalid or expired revalidation timestamp.' },
      { status: 401 }
    );
  }

  if (!rawNonce || rawNonce.length < 8 || rawNonce.length > 128) {
    return NextResponse.json(
      { error: 'Invalid revalidation nonce.' },
      { status: 401 }
    );
  }

  pruneNonces(nowMs);
  if (seenNonces.has(rawNonce)) {
    return NextResponse.json(
      { error: 'Revalidation nonce replay detected.' },
      { status: 401 }
    );
  }

  if (!/^sha256=[a-f0-9]{64}$/i.test(rawSignature)) {
    return NextResponse.json(
      { error: 'Malformed revalidation signature.' },
      { status: 401 }
    );
  }

  const rawBody = await request.text();
  const expectedHex = crypto
    .createHmac('sha256', secret)
    .update(rawBody, 'utf8')
    .digest('hex');

  const expectedSignature = `sha256=${expectedHex}`;
  const receivedSignature = rawSignature.toLowerCase();

  const expectedBuf = Buffer.from(expectedSignature, 'utf8');
  const receivedBuf = Buffer.from(receivedSignature, 'utf8');

  if (
    expectedBuf.length !== receivedBuf.length ||
    !crypto.timingSafeEqual(expectedBuf, receivedBuf)
  ) {
    return NextResponse.json(
      { error: 'Invalid revalidation signature.' },
      { status: 401 }
    );
  }

  // Record nonce only after signature verification succeeds.
  seenNonces.set(rawNonce, nowMs + NONCE_TTL_MS);

  let payload: Record<string, unknown> = {};
  if (rawBody.trim().length > 0) {
    try {
      const parsed = JSON.parse(rawBody);
      if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
        return NextResponse.json(
          { error: 'Invalid JSON payload.' },
          { status: 400 }
        );
      }
      payload = parsed as Record<string, unknown>;
    } catch {
      return NextResponse.json(
        { error: 'Malformed JSON body.' },
        { status: 400 }
      );
    }
  }

  const tagSet = new Set<string>();
  const pathSet = new Set<string>();

  if (Array.isArray(payload.tags)) {
    for (const t of payload.tags) {
      if (isValidTag(t)) tagSet.add(t);
    }
  }
  if (isValidTag(payload.tag)) {
    tagSet.add(payload.tag);
  }

  if (typeof payload.scope === 'string') {
    const scopeTag = `portfolio:${payload.scope.trim().toLowerCase()}`;
    if (isValidTag(scopeTag)) {
      tagSet.add(scopeTag);
      if (typeof payload.slug === 'string') {
        const slugTag = `${scopeTag}:${payload.slug.trim().toLowerCase()}`;
        if (isValidTag(slugTag)) tagSet.add(slugTag);
      }
    }
  }

  if (Array.isArray(payload.paths)) {
    for (const p of payload.paths) {
      if (isValidPath(p)) pathSet.add(p);
    }
  }
  if (isValidPath(payload.path)) {
    pathSet.add(payload.path);
  }

  if (tagSet.size === 0 && pathSet.size === 0) {
    return NextResponse.json(
      { error: 'No valid revalidation tags or paths provided.' },
      { status: 400 }
    );
  }

  const revalidatedTags = Array.from(tagSet);
  const revalidatedPaths = Array.from(pathSet);

  for (const tag of revalidatedTags) {
    revalidateTag(tag, { expire: 0 });
  }

  for (const p of revalidatedPaths) {
    revalidatePath(p);
  }

  return NextResponse.json({
    revalidated: true,
    tags: revalidatedTags,
    paths: revalidatedPaths,
    timestamp: Math.floor(nowMs / 1000),
  });
}

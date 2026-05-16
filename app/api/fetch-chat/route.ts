// ============================================================
// API Route: POST /api/fetch-chat
// Fetches a shared conversation URL server-side (bypasses CORS),
// parses it locally, caches result, returns structured ChatData.
// Zero AI involved.
// ============================================================

import { NextRequest, NextResponse } from 'next/server';
import { detectProvider, isValidChatUrl } from '@/utils/detect-provider';
import { parseConversation, parseRawHtml } from '@/services/parser';
import { getCacheKey, getCached, setCached } from '@/utils/cache';
import { FetchChatResponse } from '@/types';

// Rate limiting: simple in-memory counter
const rateLimitMap = new Map<string, { count: number; resetAt: number }>();
const RATE_LIMIT = 10; // requests per window
const RATE_WINDOW_MS = 60_000; // 1 minute

function getRateLimitKey(req: NextRequest): string {
  return req.headers.get('x-forwarded-for') || req.headers.get('x-real-ip') || 'unknown';
}

function isRateLimited(key: string): boolean {
  const now = Date.now();
  const entry = rateLimitMap.get(key);

  if (!entry || now > entry.resetAt) {
    rateLimitMap.set(key, { count: 1, resetAt: now + RATE_WINDOW_MS });
    return false;
  }

  if (entry.count >= RATE_LIMIT) return true;
  entry.count++;
  return false;
}

export async function POST(req: NextRequest): Promise<NextResponse<FetchChatResponse>> {
  try {
    const body = await req.json();
    const { url, rawHtml, provider: providerHint } = body;

    // ── Handle manual HTML paste ──────────────────────────
    if (rawHtml && typeof rawHtml === 'string') {
      const { chatData, warnings } = parseRawHtml(rawHtml.trim(), providerHint || 'unknown');

      if (chatData.messages.length === 0) {
        return NextResponse.json({
          success: false,
          error: 'Could not extract any messages from the provided HTML. Make sure you copied the full page source.',
        });
      }

      return NextResponse.json({ success: true, data: chatData });
    }

    // ── Validate URL ──────────────────────────────────────
    if (!url || typeof url !== 'string') {
      return NextResponse.json({ success: false, error: 'A valid URL is required.' }, { status: 400 });
    }

    const trimmedUrl = url.trim();

    if (!isValidChatUrl(trimmedUrl)) {
      return NextResponse.json({
        success: false,
        error: 'Unsupported link. Please paste a shared ChatGPT, Claude, or Gemini conversation URL.',
      }, { status: 400 });
    }

    // ── Rate limiting ─────────────────────────────────────
    const clientKey = getRateLimitKey(req);
    if (isRateLimited(clientKey)) {
      return NextResponse.json({
        success: false,
        error: 'Too many requests. Please wait a minute before trying again.',
      }, { status: 429 });
    }

    // ── Check cache ───────────────────────────────────────
    const cacheKey = getCacheKey(trimmedUrl);
    const cached = getCached(cacheKey);
    if (cached) {
      return NextResponse.json({ success: true, data: cached });
    }

    // ── Detect provider ───────────────────────────────────
    const provider = detectProvider(trimmedUrl);

    // ── Fetch the shared page ─────────────────────────────
    let html: string;
    try {
      const response = await fetch(trimmedUrl, {
        headers: {
          // Mimic a real browser to avoid bot detection
          'User-Agent':
            'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
          Accept:
            'text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,*/*;q=0.8',
          'Accept-Language': 'en-US,en;q=0.9',
          'Cache-Control': 'no-cache',
          Referer: 'https://www.google.com/',
        },
        signal: AbortSignal.timeout(15_000), // 15s timeout
      });

      if (!response.ok) {
        // 403 often means CORS/bot detection — suggest manual paste
        if (response.status === 403 || response.status === 401) {
          return NextResponse.json({
            success: false,
            isCorsBlocked: true,
            error:
              'This page requires browser-level access. Please use the "Paste HTML" fallback option.',
          });
        }

        return NextResponse.json({
          success: false,
          error: `Failed to fetch page: HTTP ${response.status}. The link may be private or expired.`,
        });
      }

      html = await response.text();
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Network error';
      if (message.includes('timeout') || message.includes('AbortError')) {
        return NextResponse.json({
          success: false,
          error: 'Request timed out. The server took too long to respond.',
        });
      }
      return NextResponse.json({
        success: false,
        isCorsBlocked: true,
        error:
          'Could not reach the conversation. It may be private, expired, or blocked. Try the "Paste HTML" fallback.',
      });
    }

    // ── Parse locally ─────────────────────────────────────
    const { chatData, warnings } = parseConversation(html, provider, trimmedUrl);

    if (chatData.messages.length === 0) {
      return NextResponse.json({
        success: false,
        isCorsBlocked: true,
        error:
          'No messages could be extracted. The page may be dynamically rendered (requires JavaScript). Try the "Paste HTML" option.',
      });
    }

    // ── Cache the result ──────────────────────────────────
    setCached(cacheKey, chatData);

    return NextResponse.json({ success: true, data: chatData });
  } catch (err) {
    console.error('[fetch-chat] Unexpected error:', err);
    return NextResponse.json(
      { success: false, error: 'An unexpected server error occurred.' },
      { status: 500 }
    );
  }
}

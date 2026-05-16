// ============================================================
// Parser Orchestrator
// Routes HTML to the correct provider parser.
// Handles title inference and post-processing.
// Zero AI calls — entirely local.
// ============================================================

import { ChatData, Message, Provider } from '@/types';
import { parseChatGPT } from './chatgpt';
import { parseClaude } from './claude';
import { parseGemini } from './gemini';
import { estimateChatTokens } from '@/utils/chunker';
import { getCacheKey } from '@/utils/cache';
import { v4 as uuidv4 } from 'uuid';

interface ParseResult {
  chatData: ChatData;
  warnings: string[];
}

/**
 * Main entry point: given raw HTML and provider, return structured ChatData.
 * All processing is local — no network, no AI.
 */
export function parseConversation(
  html: string,
  provider: Provider,
  sourceUrl: string
): ParseResult {
  const warnings: string[] = [];
  let title = 'Untitled Conversation';
  let messages: Message[] = [];

  // ── Route to provider parser ──────────────────────────────
  try {
    if (provider === 'chatgpt') {
      const result = parseChatGPT(html);
      title = result.title;
      messages = result.messages;
    } else if (provider === 'claude') {
      const result = parseClaude(html);
      title = result.title;
      messages = result.messages;
    } else if (provider === 'gemini') {
      const result = parseGemini(html);
      title = result.title;
      messages = result.messages;
    } else {
      // Unknown provider — attempt generic extraction
      warnings.push(
        'Unknown provider. Attempting generic HTML extraction.'
      );
      const result = parseChatGPT(html); // fallback to ChatGPT parser (most common)
      title = result.title;
      messages = result.messages;
    }
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    warnings.push(`Parser error: ${message}`);
  }

  // ── Validate extraction ────────────────────────────────────
  if (messages.length === 0) {
    warnings.push(
      'No messages were extracted. The page may require JavaScript rendering or the content is private.'
    );
  }

  // ── Deduplicate consecutive identical messages ─────────────
  messages = deduplicateMessages(messages);

  // ── Filter empty messages ──────────────────────────────────
  messages = messages.filter((m) => m.content.trim().length > 0);

  // ── Build ChatData ─────────────────────────────────────────
  const chatData: ChatData = {
    id: getCacheKey(sourceUrl),
    provider,
    title,
    messages,
    extractedAt: new Date().toISOString(),
    totalMessages: messages.length,
    tokenEstimate: estimateChatTokens(messages),
    sourceUrl,
  };

  return { chatData, warnings };
}

/**
 * Parse raw HTML pasted directly by the user (fallback for CORS-blocked pages).
 * Tries all parsers and returns the one with the most messages.
 */
export function parseRawHtml(
  html: string,
  hint: Provider = 'unknown'
): ParseResult {
  if (hint !== 'unknown') {
    return parseConversation(html, hint, `manual:${uuidv4()}`);
  }

  // Try all parsers and pick best result
  const attempts = [
    () => parseChatGPT(html),
    () => parseClaude(html),
    () => parseGemini(html),
  ];

  let bestResult = { title: 'Pasted Conversation', messages: [] as Message[] };
  for (const attempt of attempts) {
    try {
      const result = attempt();
      if (result.messages.length > bestResult.messages.length) {
        bestResult = result;
      }
    } catch {
      // ignore
    }
  }

  const chatData: ChatData = {
    id: getCacheKey(`manual:${Date.now()}`),
    provider: hint,
    title: bestResult.title,
    messages: deduplicateMessages(bestResult.messages).filter(
      (m) => m.content.trim().length > 0
    ),
    extractedAt: new Date().toISOString(),
    totalMessages: bestResult.messages.length,
    tokenEstimate: estimateChatTokens(bestResult.messages),
    sourceUrl: 'manual-paste',
  };

  return {
    chatData,
    warnings:
      chatData.messages.length === 0
        ? ['Could not extract messages from the pasted HTML.']
        : [],
  };
}

// ── Utility ───────────────────────────────────────────────────

/**
 * Remove consecutive messages with identical content.
 * Prevents duplicate messages from multiple selector strategies.
 */
function deduplicateMessages(messages: Message[]): Message[] {
  const result: Message[] = [];
  for (const msg of messages) {
    const last = result[result.length - 1];
    if (last && last.content.trim() === msg.content.trim()) continue;
    result.push(msg);
  }
  return result;
}

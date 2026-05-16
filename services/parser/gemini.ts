// ============================================================
// Gemini Shared Link Parser
// Parses the HTML of a Gemini shared conversation page.
// Multiple selector strategies. No AI involved.
// ============================================================

import * as cheerio from 'cheerio';
import { v4 as uuidv4 } from 'uuid';
import { Message, MessageRole } from '@/types';
import { renderMarkdown, extractCodeBlocks } from './markdown';

/**
 * Parse the raw HTML of a Gemini shared page.
 */
export function parseGemini(html: string): {
  title: string;
  messages: Message[];
} {
  const $ = cheerio.load(html);
  const messages: Message[] = [];

  // ── Title ──────────────────────────────────────────────────
  let title =
    $('title').first().text().trim() ||
    $('h1').first().text().trim() ||
    'Gemini Conversation';
  title = title.replace(/\s*[-|]\s*Gemini$/i, '').trim() || 'Gemini Conversation';

  // ── Strategy 1: Gemini-specific selectors ─────────────────
  let found = false;

  // Gemini uses user-query and model-response wrappers
  $('user-query, model-response, [class*="user-query"], [class*="model-response"]').each(
    (_, el) => {
      found = true;
      const tagName = (el as any).tagName?.toLowerCase() || '';
      const classStr = ($(el).attr('class') || '').toLowerCase();

      const role: MessageRole =
        tagName === 'model-response' || classStr.includes('model-response')
          ? 'assistant'
          : 'user';

      const content = extractGeminiContent($, el);
      if (!content.trim()) return;

      messages.push({
        id: uuidv4(),
        role,
        content,
        contentHtml: renderMarkdown(content),
        codeBlocks: extractCodeBlocks(content),
        images: extractImages($, el),
      });
    }
  );

  // ── Strategy 2: data attributes ───────────────────────────
  if (!found) {
    $('[data-turn-type], [data-speaker]').each((_, el) => {
      found = true;
      const turnType = $(el).attr('data-turn-type') || $(el).attr('data-speaker') || '';
      const role: MessageRole = turnType.includes('user') ? 'user' : 'assistant';

      const content = $(el).text().trim();
      if (!content || content.length < 2) return;

      messages.push({
        id: uuidv4(),
        role,
        content,
        contentHtml: renderMarkdown(content),
        codeBlocks: extractCodeBlocks(content),
        images: extractImages($, el),
      });
    });
  }

  // ── Strategy 3: structured JSON in scripts ─────────────────
  if (!found) {
    $('script[type="application/json"], script[type="application/ld+json"]')
      .toArray()
      .forEach((script) => {
        try {
          const json = JSON.parse($(script).html() || '{}');
          const extracted = extractFromGeminiJson(json);
          if (extracted.length > 0) {
            messages.push(...extracted);
            found = true;
          }
        } catch {
          // ignore
        }
      });
  }

  // ── Strategy 4: generic alternating content ───────────────
  if (!found) {
    let currentRole: MessageRole = 'user';
    $('p, div').each((_, el) => {
      const text = $(el).text().trim();
      if (!text || text.length < 20) return;
      // Skip navigation / header elements
      if (
        $(el).parents('header, nav, footer, aside').length > 0
      ) return;

      messages.push({
        id: uuidv4(),
        role: currentRole,
        content: text,
        contentHtml: renderMarkdown(text),
        codeBlocks: [],
        images: [],
      });
      currentRole = currentRole === 'user' ? 'assistant' : 'user';
    });
  }

  return { title, messages };
}

// ── Helpers ───────────────────────────────────────────────────

function extractGeminiContent($: any, el: any): string {
  const parts: string[] = [];

  $(el)
    .find('p, pre, code, h1, h2, h3, h4, h5, h6, li, blockquote')
    .each((i: number, child: any) => {
      const tag = (child as any).name?.toLowerCase() || '';

      if (tag === 'pre') {
        const lang =
          $(child).find('code').attr('class')?.replace(/.*language-(\w+).*/, '$1') || '';
        parts.push(`\`\`\`${lang}\n${$(child).text().trim()}\n\`\`\``);
        return;
      }

      if (['h1', 'h2', 'h3', 'h4', 'h5', 'h6'].includes(tag)) {
        const level = parseInt(tag.replace('h', ''));
        parts.push('#'.repeat(level) + ' ' + $(child).text().trim());
        return;
      }

      const text = $(child).text().trim();
      if (text) parts.push(text);
    });

  return parts.length ? parts.join('\n\n') : $(el).text().trim();
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function extractFromGeminiJson(json: any): Message[] {
  const messages: Message[] = [];
  try {
    // Attempt common Gemini JSON shapes
    const turns = json?.conversation?.turns || json?.turns || [];
    for (const turn of turns) {
      const role: MessageRole = turn.role === 'model' ? 'assistant' : 'user';
      const content = turn.text || turn.content || '';
      if (!content) continue;
      messages.push({
        id: uuidv4(),
        role,
        content,
        contentHtml: renderMarkdown(content),
        codeBlocks: extractCodeBlocks(content),
        images: [],
      });
    }
  } catch {
    // ignore
  }
  return messages;
}

function extractImages($: any, el: any): string[] {
  const images: string[] = [];
  $(el)
    .find('img')
    .each((i: number, img: any) => {
      const src = $(img).attr('src');
      if (src && !src.startsWith('data:')) images.push(src);
    });
  return images;
}

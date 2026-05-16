// ============================================================
// ChatGPT Shared Link Parser
// Parses the HTML of a ChatGPT shared conversation page.
// Strategy: cheerio CSS selector traversal → local markdown rendering.
// No AI involved.
// ============================================================

import * as cheerio from 'cheerio';
import { v4 as uuidv4 } from 'uuid';
import { Message, MessageRole } from '@/types';
import { renderMarkdown, extractCodeBlocks } from './markdown';

/**
 * Parse the raw HTML of a ChatGPT shared page.
 * Returns an array of structured Message objects.
 */
export function parseChatGPT(html: string): {
  title: string;
  messages: Message[];
} {
  const $ = cheerio.load(html);
  const messages: Message[] = [];

  // ── Extract page title ────────────────────────────────────
  let title =
    $('title').first().text().trim() ||
    $('h1').first().text().trim() ||
    'ChatGPT Conversation';

  // Remove common suffixes added by OpenAI
  title = title.replace(/\s*[-|]\s*ChatGPT$/i, '').trim() || 'ChatGPT Conversation';

  // ── Strategy 1: data-message-author-role attribute ────────
  // ChatGPT shared pages use this attribute on message containers
  const roleElements = $('[data-message-author-role]');

  if (roleElements.length > 0) {
    roleElements.each((_, el) => {
      const roleAttr = $(el).attr('data-message-author-role') || 'user';
      const role: MessageRole =
        roleAttr === 'assistant' ? 'assistant' : 'user';

      // Get message content div — look for markdown-rendered content
      const contentEl =
        $(el).find('.markdown, .text-message, [class*="prose"]').first();
      const rawText = contentEl.length
        ? contentEl.text().trim()
        : $(el).text().trim();

      // Get inner HTML for better markdown detection
      const innerHtml = contentEl.length
        ? contentEl.html() || ''
        : $(el).html() || '';

      if (!rawText) return;

      const content = extractTextContent($, el);
      const contentHtml = renderMarkdown(content);
      const codeBlocks = extractCodeBlocks(content);

      messages.push({
        id: uuidv4(),
        role,
        content,
        contentHtml,
        codeBlocks,
        images: extractImages($, el),
      });
    });
  }

  // ── Strategy 2: article / turn-based containers ──────────
  // Fallback if data-message-author-role is absent
  if (messages.length === 0) {
    $('article, [class*="turn"], [class*="message"], [class*="chat"]').each(
      (_, el) => {
        const classStr = ($(el).attr('class') || '').toLowerCase();
        let role: MessageRole = 'user';

        if (
          classStr.includes('assistant') ||
          classStr.includes('gpt') ||
          classStr.includes('bot') ||
          classStr.includes('response')
        ) {
          role = 'assistant';
        }

        const content = $(el).text().trim();
        if (!content || content.length < 2) return;

        const contentHtml = renderMarkdown(content);

        messages.push({
          id: uuidv4(),
          role,
          content,
          contentHtml,
          codeBlocks: extractCodeBlocks(content),
          images: extractImages($, el),
        });
      }
    );
  }

  // ── Strategy 3: JSON embedded in script tags ──────────────
  // ChatGPT sometimes embeds conversation JSON in __NEXT_DATA__
  if (messages.length === 0) {
    const nextData = $('#__NEXT_DATA__').html();
    if (nextData) {
      try {
        const json = JSON.parse(nextData);
        const extracted = extractFromNextData(json);
        messages.push(...extracted);
      } catch {
        // ignore JSON parse errors
      }
    }
  }

  return { title, messages };
}

// ── Helpers ──────────────────────────────────────────────────

/**
 * Extract clean text content from an element,
 * preserving code blocks as markdown fences.
 */
function extractTextContent($: any, el: any): string {
  const parts: string[] = [];

  $(el)
    .find('p, pre, code, h1, h2, h3, h4, h5, h6, li, td, blockquote')
    .each((index: number, child: any) => {
      const tag = (child as any).name?.toLowerCase() || (child as any).tagName?.toLowerCase();
      const text = $(child).text().trim();

      if (!text) return;

      if (tag === 'pre') {
        const lang =
          $(child).find('code').attr('class')?.replace('language-', '') || '';
        parts.push(`\`\`\`${lang}\n${text}\n\`\`\``);
      } else if (['h1', 'h2', 'h3', 'h4', 'h5', 'h6'].includes(tag || '')) {
        const level = parseInt(tag?.replace('h', '') || '1');
        parts.push('#'.repeat(level) + ' ' + text);
      } else {
        parts.push(text);
      }
    });

  // Fallback: just get text if nothing was extracted
  if (parts.length === 0) {
    return $(el).text().trim();
  }

  return parts.join('\n\n');
}

/**
 * Extract image src URLs from an element.
 */
function extractImages($: any, el: any): string[] {
  const images: string[] = [];
  $(el)
    .find('img')
    .each((index: number, img: any) => {
      const src = $(img).attr('src');
      if (src && !src.startsWith('data:')) {
        images.push(src);
      }
    });
  return images;
}

/**
 * Attempt to extract messages from Next.js __NEXT_DATA__ JSON.
 */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
function extractFromNextData(json: any): Message[] {
  const messages: Message[] = [];

  try {
    const mapping =
      json?.props?.pageProps?.serverResponse?.data?.linear_conversation ||
      json?.props?.pageProps?.serverResponse?.data?.mapping;

    if (!mapping) return messages;

    // mapping is an object with UUID keys
    const nodes = Array.isArray(mapping) ? mapping : Object.values(mapping);

    for (const node of nodes) {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const msg = (node as any)?.message;
      if (!msg) continue;

      const role: MessageRole =
        msg.author?.role === 'assistant' ? 'assistant' : 'user';
      const parts: string[] = msg.content?.parts || [];
      const content = parts.filter((p) => typeof p === 'string').join('\n\n');

      if (!content.trim()) continue;

      messages.push({
        id: msg.id || uuidv4(),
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

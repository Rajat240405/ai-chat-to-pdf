// ============================================================
// Claude Shared Link Parser
// Parses the HTML of a Claude.ai shared conversation page.
// Multiple selector strategies with HTML paste fallback.
// No AI involved.
// ============================================================

import * as cheerio from 'cheerio';
import { v4 as uuidv4 } from 'uuid';
import { Message, MessageRole } from '@/types';
import { renderMarkdown, extractCodeBlocks } from './markdown';

/**
 * Parse the raw HTML of a Claude shared conversation page.
 */
export function parseClaude(html: string): {
  title: string;
  messages: Message[];
} {
  const $ = cheerio.load(html);
  const messages: Message[] = [];

  // ── Title extraction ──────────────────────────────────────
  let title =
    $('title').first().text().trim() ||
    $('h1').first().text().trim() ||
    'Claude Conversation';
  title = title.replace(/\s*[-|]\s*Claude$/i, '').trim() || 'Claude Conversation';

  // ── Strategy 1: data-testid selectors ─────────────────────
  // Claude uses data-testid="human-turn" and "ai-turn"
  let found = false;

  $('[data-testid="human-turn"], [data-testid="ai-turn"]').each((i: number, el: any) => {
    found = true;
    const testId = $(el).attr('data-testid') || '';
    const role: MessageRole = testId === 'ai-turn' ? 'assistant' : 'user';
    const content = extractClaudeContent($, el);
    if (!content.trim()) return;

    messages.push({
      id: uuidv4(),
      role,
      content,
      contentHtml: renderMarkdown(content),
      codeBlocks: extractCodeBlocks(content),
      images: extractImages($, el),
    });
  });

  // ── Strategy 2: role-based class names ────────────────────
  if (!found) {
    $(
      '[class*="human"], [class*="user-message"], [class*="assistant"], [class*="claude-message"]'
    ).each((i: number, el: any) => {
      const classStr = ($(el).attr('class') || '').toLowerCase();
      let role: MessageRole = 'user';

      if (
        classStr.includes('assistant') ||
        classStr.includes('claude') ||
        classStr.includes('ai-message')
      ) {
        role = 'assistant';
      }

      const content = $(el).text().trim();
      if (!content || content.length < 2) return;

      found = true;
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

  // ── Strategy 3: Generic paragraph-based extraction ────────
  // Last resort: try to find alternating blocks of text
  if (!found) {
    const mainContent = $('main, [role="main"], #content, .content').first();
    const container = mainContent.length ? mainContent : $('body');

    let currentRole: MessageRole = 'user';
    container.children().each((i: number, el: any) => {
      const text = $(el).text().trim();
      if (!text || text.length < 10) return;

      messages.push({
        id: uuidv4(),
        role: currentRole,
        content: text,
        contentHtml: renderMarkdown(text),
        codeBlocks: [],
        images: extractImages($, el),
      });

      // Alternate roles (simple heuristic)
      currentRole = currentRole === 'user' ? 'assistant' : 'user';
    });
  }

  return { title, messages };
}

// ── Helpers ──────────────────────────────────────────────────

/**
 * Extract message content from a Claude turn element,
 * reconstructing markdown structure.
 */
function extractClaudeContent($: any, el: any): string {
  const parts: string[] = [];

  $(el)
    .find('p, pre, h1, h2, h3, h4, h5, h6, ul, ol, blockquote, table')
    .each((i: number, child: any) => {
      const tag = (child as any).name?.toLowerCase() || '';

      if (tag === 'pre') {
        const codeEl = $(child).find('code');
        const lang =
          codeEl.attr('class')?.replace(/.*language-(\w+).*/, '$1') || '';
        const code = codeEl.text().trim() || $(child).text().trim();
        parts.push(`\`\`\`${lang}\n${code}\n\`\`\``);
        return;
      }

      if (['h1', 'h2', 'h3', 'h4', 'h5', 'h6'].includes(tag)) {
        const level = parseInt(tag.replace('h', ''));
        parts.push('#'.repeat(level) + ' ' + $(child).text().trim());
        return;
      }

      if (tag === 'ul' || tag === 'ol') {
        $(child)
          .find('li')
          .each((i: number, li: any) => {
            const bullet = tag === 'ul' ? '-' : `${i + 1}.`;
            parts.push(`${bullet} ${$(li).text().trim()}`);
          });
        return;
      }

      if (tag === 'blockquote') {
        parts.push('> ' + $(child).text().trim().split('\n').join('\n> '));
        return;
      }

      if (tag === 'table') {
        parts.push(extractTable($, child));
        return;
      }

      const text = $(child).text().trim();
      if (text) parts.push(text);
    });

  if (parts.length === 0) return $(el).text().trim();
  return parts.join('\n\n');
}

/**
 * Convert an HTML table element to a markdown table string.
 */
function extractTable($: any, el: any): string {
  const rows: string[][] = [];

  $(el)
    .find('tr')
    .each((i: number, tr: any) => {
      const cells: string[] = [];
      $(tr)
        .find('th, td')
        .each((j: number, cell: any) => {
          cells.push($(cell).text().trim().replace(/\|/g, '\\|'));
        });
      if (cells.length > 0) rows.push(cells);
    });

  if (rows.length === 0) return '';

  const header = `| ${rows[0].join(' | ')} |`;
  const divider = `| ${rows[0].map(() => '---').join(' | ')} |`;
  const body = rows
    .slice(1)
    .map((r) => `| ${r.join(' | ')} |`)
    .join('\n');

  return [header, divider, body].filter(Boolean).join('\n');
}

function extractImages($: any, el: any): string[] {
  const images: string[] = [];
  $(el)
    .find('img')
    .each((_index: number, img: any) => {
      const src = $(img).attr('src');
      if (src && !src.startsWith('data:')) images.push(src);
    });
  return images;
}

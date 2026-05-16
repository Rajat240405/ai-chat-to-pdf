// ============================================================
// Markdown Post-Processor
// Converts raw markdown/text content to rendered HTML using
// markdown-it with syntax highlighting. 100% local — no AI.
// ============================================================

import MarkdownIt from 'markdown-it';
import hljs from 'highlight.js';
import { CodeBlock } from '@/types';

// ── Configure markdown-it ────────────────────────────────────
const md: MarkdownIt = new MarkdownIt({
  html: true,
  linkify: true,
  typographer: true,
  highlight(str, lang) {
    if (lang && hljs.getLanguage(lang)) {
      try {
        return (
          `<pre class="hljs-pre"><code class="hljs language-${lang}" data-lang="${lang}">` +
          hljs.highlight(str, { language: lang, ignoreIllegals: true }).value +
          '</code></pre>'
        );
      } catch {
        // fall through to default
      }
    }
    // Auto-detect language
    try {
      const result = hljs.highlightAuto(str);
      return (
        `<pre class="hljs-pre"><code class="hljs language-${result.language}" data-lang="${result.language || 'text'}">` +
        result.value +
        '</code></pre>'
      );
    } catch {
      return (
        `<pre class="hljs-pre"><code class="hljs" data-lang="text">` +
        md.utils.escapeHtml(str) +
        '</code></pre>'
      );
    }
  },
});

/**
 * Render raw markdown string to HTML string.
 * All processing is local — no network calls.
 */
export function renderMarkdown(content: string): string {
  if (!content || typeof content !== 'string') return '';
  return md.render(content);
}

/**
 * Render inline markdown (no block wrapping).
 */
export function renderMarkdownInline(content: string): string {
  if (!content || typeof content !== 'string') return '';
  return md.renderInline(content);
}

/**
 * Extract all code blocks from a markdown string.
 * Returns metadata (language, code) without rendering.
 */
export function extractCodeBlocks(markdown: string): CodeBlock[] {
  const blocks: CodeBlock[] = [];
  // Match fenced code blocks: ```lang\ncode\n```
  const fenceRegex = /^```(\w*)\n([\s\S]*?)^```/gm;
  let match: RegExpExecArray | null;

  while ((match = fenceRegex.exec(markdown)) !== null) {
    blocks.push({
      language: match[1] || 'text',
      code: match[2].trimEnd(),
    });
  }

  return blocks;
}

/**
 * Strip all markdown syntax and return plain text.
 * Used for token estimation and AI summarization input.
 */
export function stripMarkdown(markdown: string): string {
  return markdown
    .replace(/^#{1,6}\s+/gm, '')           // headings
    .replace(/\*\*(.+?)\*\*/g, '$1')        // bold
    .replace(/\*(.+?)\*/g, '$1')            // italic
    .replace(/`{3}[\s\S]*?`{3}/gm, '')      // fenced code blocks
    .replace(/`(.+?)`/g, '$1')              // inline code
    .replace(/\[(.+?)\]\(.+?\)/g, '$1')     // links
    .replace(/!\[.*?\]\(.+?\)/g, '')        // images
    .replace(/^[-*+]\s+/gm, '')             // unordered list
    .replace(/^\d+\.\s+/gm, '')             // ordered list
    .replace(/^>\s+/gm, '')                 // blockquotes
    .replace(/---+/g, '')                   // horizontal rules
    .replace(/\n{3,}/g, '\n\n')             // excess newlines
    .trim();
}

/**
 * Detect if a string contains markdown syntax.
 */
export function containsMarkdown(text: string): boolean {
  const markdownPatterns = [
    /^#{1,6}\s/m,          // headings
    /\*\*.+?\*\*/,         // bold
    /`{3}/,                // code block
    /\[.+?\]\(.+?\)/,      // link
    /^[-*+]\s/m,           // list
    /\|.+\|.+\|/,          // table
  ];
  return markdownPatterns.some((p) => p.test(text));
}

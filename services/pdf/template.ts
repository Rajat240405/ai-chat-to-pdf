// ============================================================
// PDF HTML Template Generator
// Builds a full self-contained HTML document that Puppeteer
// renders to PDF. Includes: TOC, syntax highlighting CSS,
// message bubbles, header, footer with page numbers.
// ============================================================

import { ChatData, ExportMode, Message, PageSize, PdfSettings } from '@/types';
import { generateThemeCss } from './themes';
import { getProviderLabel } from '@/utils/detect-provider';
import { escapeHtml } from '@/lib/utils';

// highlight.js CSS CDN — embedded directly to avoid network calls
const HLJS_LIGHT_CSS =
  'https://cdnjs.cloudflare.com/ajax/libs/highlight.js/11.9.0/styles/github.min.css';
const HLJS_DARK_CSS =
  'https://cdnjs.cloudflare.com/ajax/libs/highlight.js/11.9.0/styles/github-dark.min.css';

export function buildPdfTemplate(
  chatData: ChatData,
  settings: PdfSettings,
  mode: ExportMode,
  selectedIds?: string[]
): string {
  const { theme, fontSize, includeTimestamps, includeToc } = settings;

  // ── Filter messages based on export mode ─────────────────
  let messages = filterMessages(chatData.messages, mode, selectedIds);

  // ── Generate TOC entries from messages ────────────────────
  const tocEntries = generateToc(messages);

  // ── Build message HTML blocks ─────────────────────────────
  const messagesHtml = messages
    .map((msg, idx) => buildMessageBlock(msg, idx, includeTimestamps))
    .join('\n');

  // ── Build TOC HTML ────────────────────────────────────────
  const tocHtml = includeToc && tocEntries.length > 0
    ? buildTocHtml(tocEntries)
    : '';

  // ── Theme CSS ──────────────────────────────────────────────
  const themeCss = generateThemeCss(theme, fontSize);
  const hljsCss = theme === 'dark' ? HLJS_DARK_CSS : HLJS_LIGHT_CSS;

  const providerLabel = getProviderLabel(chatData.provider);
  const exportDate = new Date().toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${escapeHtml(chatData.title)}</title>
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500&display=swap" rel="stylesheet" />
  <link rel="stylesheet" href="${hljsCss}" />
  <style>
    ${themeCss}

    @page {
      margin: 0;
    }

    .pdf-content-wrapper {
      padding: 24px 32px 60px;
    }

    /* Ensure page numbers work */
    .page-num::after {
      content: counter(page);
    }

    .page-total::after {
      content: counter(pages);
    }

    @media print {
      .pdf-footer {
        position: fixed;
        bottom: 0;
      }
    }
  </style>
</head>
<body>

  <!-- Fixed Footer with page numbers -->
  <div class="pdf-footer">
    <span>${escapeHtml(chatData.title)} — ${providerLabel}</span>
    <span>Exported ${exportDate}</span>
    <span>Page <span class="page-num"></span> of <span class="page-total"></span></span>
  </div>

  <div class="page">
    <!-- Header -->
    <div class="pdf-header">
      <div>
        <div class="title">${escapeHtml(chatData.title)}</div>
        <div style="font-size:9pt; color: var(--text-muted); margin-top:3px;">
          ${messages.length} messages · ${chatData.totalMessages} total · ${exportDate}
        </div>
      </div>
      <span class="provider-badge">${providerLabel}</span>
    </div>

    <!-- Table of Contents -->
    ${tocHtml}

    <!-- Conversation -->
    <div class="pdf-content-wrapper">
      <div class="conversation">
        ${messagesHtml}
      </div>
    </div>
  </div>

</body>
</html>`;
}

// ── Helpers ───────────────────────────────────────────────────

function filterMessages(
  messages: Message[],
  mode: ExportMode,
  selectedIds?: string[]
): Message[] {
  if (mode === 'assistant-only') {
    return messages.filter((m) => m.role === 'assistant');
  }
  if (mode === 'selected' && selectedIds && selectedIds.length > 0) {
    return messages.filter((m) => selectedIds.includes(m.id));
  }
  return messages;
}

interface TocEntry {
  index: number;
  label: string;
  id: string;
}

function generateToc(messages: Message[]): TocEntry[] {
  return messages
    .filter((m) => m.role === 'user')
    .slice(0, 30) // cap TOC at 30 entries
    .map((msg, idx) => ({
      index: idx + 1,
      label: msg.content.replace(/\n/g, ' ').slice(0, 80) + (msg.content.length > 80 ? '…' : ''),
      id: `msg-${msg.id}`,
    }));
}

function buildTocHtml(entries: TocEntry[]): string {
  const items = entries
    .map(
      (e) =>
        `<li><a href="#${e.id}">${e.index}. ${escapeHtml(e.label)}</a><span style="color:var(--text-muted)">&nbsp;</span></li>`
    )
    .join('\n');

  return `
    <div class="toc">
      <h2>Table of Contents</h2>
      <ul>${items}</ul>
    </div>
  `;
}

function buildMessageBlock(
  msg: Message,
  index: number,
  includeTimestamps: boolean
): string {
  const isUser = msg.role === 'user';
  const roleLabel = isUser ? 'You' : 'Assistant';
  const roleInitial = isUser ? 'U' : 'AI';
  const roleClass = isUser ? 'user' : 'assistant';
  const anchorId = `msg-${msg.id}`;

  const timestampHtml =
    includeTimestamps && msg.timestamp
      ? `<span class="timestamp">${escapeHtml(msg.timestamp)}</span>`
      : '';

  // Add code language labels to code blocks
  const contentHtml = addCodeHeaders(msg.contentHtml);

  const divider = index > 0 ? '<hr class="message-divider" />' : '';

  return `
    ${divider}
    <div class="message ${roleClass}" id="${anchorId}">
      <div class="message-header">
        <div class="role-icon ${roleClass}">${roleInitial}</div>
        <span class="role-label">${roleLabel}</span>
        ${timestampHtml}
      </div>
      <div class="message-body">
        ${contentHtml}
      </div>
    </div>
  `;
}

/**
 * Inject language labels above code blocks in the rendered HTML.
 */
function addCodeHeaders(html: string): string {
  return html.replace(
    /<pre class="hljs-pre"><code[^>]*data-lang="([^"]*)"[^>]*>/g,
    (match, lang) => {
      const label = lang && lang !== 'text' ? lang.toUpperCase() : 'CODE';
      return `<div class="code-header"><span>${label}</span></div>${match}`;
    }
  );
}

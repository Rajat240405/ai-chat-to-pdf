// ============================================================
// PDF Themes — light and dark CSS styles for generated PDFs
// ============================================================

import { PdfTheme } from '@/types';

export interface ThemeConfig {
  background: string;
  surface: string;
  text: string;
  textMuted: string;
  accent: string;
  border: string;
  codeBg: string;
  codeText: string;
  userBubbleBg: string;
  assistantBubbleBg: string;
  headerBg: string;
  footerText: string;
}

export const THEMES: Record<PdfTheme, ThemeConfig> = {
  light: {
    background: '#ffffff',
    surface: '#f8f9fa',
    text: '#1a1a2e',
    textMuted: '#6b7280',
    accent: '#6366f1',
    border: '#e5e7eb',
    codeBg: '#f3f4f6',
    codeText: '#1f2937',
    userBubbleBg: '#eff6ff',
    assistantBubbleBg: '#f0fdf4',
    headerBg: '#f9fafb',
    footerText: '#9ca3af',
  },
  dark: {
    background: '#0f172a',
    surface: '#1e293b',
    text: '#f1f5f9',
    textMuted: '#94a3b8',
    accent: '#818cf8',
    border: '#334155',
    codeBg: '#1e293b',
    codeText: '#e2e8f0',
    userBubbleBg: '#1e3a5f',
    assistantBubbleBg: '#14532d',
    headerBg: '#1e293b',
    footerText: '#64748b',
  },
};

export function getTheme(theme: PdfTheme): ThemeConfig {
  return THEMES[theme];
}

/**
 * Generate a CSS string for a given theme.
 * Used in the Puppeteer HTML template.
 */
export function generateThemeCss(theme: PdfTheme, fontSize: number): string {
  const t = getTheme(theme);
  const margin =
    theme === 'dark' ? '0' : '0'; // always start with 0, margin set via page options

  return `
    :root {
      --bg: ${t.background};
      --surface: ${t.surface};
      --text: ${t.text};
      --text-muted: ${t.textMuted};
      --accent: ${t.accent};
      --border: ${t.border};
      --code-bg: ${t.codeBg};
      --code-text: ${t.codeText};
      --user-bg: ${t.userBubbleBg};
      --assistant-bg: ${t.assistantBubbleBg};
      --header-bg: ${t.headerBg};
      --footer-text: ${t.footerText};
      --font-size: ${fontSize}pt;
    }

    * { margin: ${margin}; padding: 0; box-sizing: border-box; }

    body {
      font-family: 'Inter', 'Segoe UI', system-ui, sans-serif;
      font-size: var(--font-size);
      color: var(--text);
      background: var(--bg);
      line-height: 1.7;
    }

    .page {
      max-width: 100%;
      padding: 0;
    }

    /* ── Header ── */
    .pdf-header {
      background: var(--header-bg);
      border-bottom: 1px solid var(--border);
      padding: 16px 32px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      margin-bottom: 0;
    }

    .pdf-header .title {
      font-size: 14pt;
      font-weight: 700;
      color: var(--text);
    }

    .pdf-header .provider-badge {
      font-size: 9pt;
      font-weight: 600;
      padding: 3px 10px;
      border-radius: 12px;
      background: var(--accent);
      color: #fff;
    }

    /* ── TOC ── */
    .toc {
      padding: 24px 32px;
      background: var(--surface);
      border-bottom: 1px solid var(--border);
      page-break-after: always;
    }

    .toc h2 {
      font-size: 14pt;
      margin-bottom: 12px;
      color: var(--accent);
    }

    .toc ul {
      list-style: none;
      padding: 0;
    }

    .toc li {
      padding: 4px 0;
      border-bottom: 1px dotted var(--border);
      display: flex;
      justify-content: space-between;
      font-size: 10pt;
    }

    .toc li a {
      color: var(--text);
      text-decoration: none;
    }

    /* ── Conversation content ── */
    .conversation {
      padding: 24px 32px;
    }

    /* ── Message bubble ── */
    .message {
      margin-bottom: 24px;
      page-break-inside: avoid;
    }

    .message-header {
      display: flex;
      align-items: center;
      gap: 8px;
      margin-bottom: 8px;
    }

    .role-icon {
      width: 28px;
      height: 28px;
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 11px;
      font-weight: 700;
      color: #fff;
      flex-shrink: 0;
    }

    .role-icon.user { background: var(--accent); }
    .role-icon.assistant { background: #10b981; }

    .role-label {
      font-size: 9pt;
      font-weight: 600;
      color: var(--text-muted);
      text-transform: uppercase;
      letter-spacing: 0.05em;
    }

    .timestamp {
      font-size: 8pt;
      color: var(--text-muted);
      margin-left: auto;
    }

    .message-body {
      padding: 14px 16px;
      border-radius: 8px;
      border-left: 3px solid transparent;
    }

    .message.user .message-body {
      background: var(--user-bg);
      border-left-color: var(--accent);
    }

    .message.assistant .message-body {
      background: var(--assistant-bg);
      border-left-color: #10b981;
    }

    /* ── Typography inside messages ── */
    .message-body h1 { font-size: 16pt; margin: 12px 0 6px; }
    .message-body h2 { font-size: 14pt; margin: 10px 0 5px; }
    .message-body h3 { font-size: 12pt; margin: 8px 0 4px; }
    .message-body h4, .message-body h5 { font-size: 11pt; margin: 6px 0 4px; }

    .message-body p { margin: 0 0 8px; }
    .message-body p:last-child { margin-bottom: 0; }

    .message-body ul, .message-body ol {
      margin: 6px 0 8px 20px;
    }

    .message-body li { margin: 3px 0; }

    .message-body blockquote {
      border-left: 3px solid var(--border);
      padding-left: 12px;
      color: var(--text-muted);
      margin: 8px 0;
      font-style: italic;
    }

    /* ── Code blocks ── */
    .hljs-pre {
      background: var(--code-bg) !important;
      border: 1px solid var(--border);
      border-radius: 6px;
      overflow: hidden;
      margin: 10px 0;
      page-break-inside: avoid;
    }

    .code-header {
      background: var(--border);
      padding: 4px 12px;
      font-size: 8pt;
      color: var(--text-muted);
      font-family: 'JetBrains Mono', 'Fira Code', monospace;
      display: flex;
      justify-content: space-between;
    }

    .hljs-pre code {
      display: block;
      padding: 12px;
      font-family: 'JetBrains Mono', 'Fira Code', 'Courier New', monospace;
      font-size: 9pt;
      line-height: 1.5;
      overflow-x: auto;
      white-space: pre;
      color: var(--code-text) !important;
      background: transparent !important;
    }

    /* inline code */
    code:not(.hljs) {
      background: var(--code-bg);
      color: var(--accent);
      padding: 1px 5px;
      border-radius: 4px;
      font-family: 'JetBrains Mono', 'Fira Code', monospace;
      font-size: 85%;
    }

    /* ── Tables ── */
    table {
      width: 100%;
      border-collapse: collapse;
      margin: 10px 0;
      font-size: 9pt;
      page-break-inside: avoid;
    }

    th {
      background: var(--surface);
      border: 1px solid var(--border);
      padding: 8px 12px;
      text-align: left;
      font-weight: 600;
    }

    td {
      border: 1px solid var(--border);
      padding: 6px 12px;
    }

    tr:nth-child(even) td { background: var(--surface); }

    /* ── Links ── */
    a { color: var(--accent); text-decoration: underline; }

    /* ── Images ── */
    img {
      max-width: 100%;
      border-radius: 6px;
      margin: 8px 0;
    }

    /* ── Divider between messages ── */
    .message-divider {
      border: none;
      border-top: 1px solid var(--border);
      margin: 16px 0;
    }

    /* ── Page footer ── */
    .pdf-footer {
      position: fixed;
      bottom: 0;
      left: 0;
      right: 0;
      height: 32px;
      padding: 0 32px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      font-size: 8pt;
      color: var(--footer-text);
      background: var(--bg);
      border-top: 1px solid var(--border);
    }
  `;
}

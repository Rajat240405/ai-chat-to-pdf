// ============================================================
// Shared TypeScript Types for Chat-to-PDF
// ============================================================

export type Provider = 'chatgpt' | 'claude' | 'gemini' | 'unknown';

export type MessageRole = 'user' | 'assistant' | 'system';

export type ExportMode = 'full' | 'assistant-only' | 'selected';

export type ExportFormat = 'pdf' | 'markdown' | 'docx';

export type PdfTheme = 'light' | 'dark';

export type PageSize = 'A4' | 'Letter' | 'Legal';

// ── Individual code block inside a message ──────────────────
export interface CodeBlock {
  language: string;
  code: string;
}

// ── A single message in the conversation ────────────────────
export interface Message {
  id: string;
  role: MessageRole;
  content: string;        // raw markdown / plain text
  contentHtml: string;    // locally-rendered HTML (cheerio + markdown-it)
  timestamp?: string;
  images?: string[];
  codeBlocks?: CodeBlock[];
  isSelected?: boolean;   // for selective export
}

// ── Full extracted conversation ──────────────────────────────
export interface ChatData {
  id: string;                    // unique hash of the URL
  provider: Provider;
  title: string;
  messages: Message[];
  extractedAt: string;           // ISO timestamp
  totalMessages: number;
  tokenEstimate: number;         // rough character/4 estimate
  sourceUrl: string;
}

// ── Chunk produced by the chunker ───────────────────────────
export interface ChatChunk {
  chunkIndex: number;
  totalChunks: number;
  messages: Message[];
}

// ── API response shapes ──────────────────────────────────────
export interface FetchChatResponse {
  success: boolean;
  data?: ChatData;
  error?: string;
  isCorsBlocked?: boolean;       // signals manual HTML paste fallback
}

export interface ExportPdfRequest {
  chatData: ChatData;
  mode: ExportMode;
  theme: PdfTheme;
  pageSize: PageSize;
  fontSize: number;
  selectedMessageIds?: string[];
  includeTimestamps: boolean;
  includeToc: boolean;
}

export interface ExportMarkdownRequest {
  chatData: ChatData;
  mode: ExportMode;
  selectedMessageIds?: string[];
}

export interface ExportDocxRequest {
  chatData: ChatData;
  mode: ExportMode;
  selectedMessageIds?: string[];
}

// ── PDF settings stored in settings modal ───────────────────
export interface PdfSettings {
  theme: PdfTheme;
  pageSize: PageSize;
  fontSize: number;
  includeTimestamps: boolean;
  includeToc: boolean;
  margins: 'narrow' | 'normal' | 'wide';
}

// ── UI state ─────────────────────────────────────────────────
export type ProcessingStep =
  | 'idle'
  | 'detecting'
  | 'fetching'
  | 'parsing'
  | 'rendering'
  | 'done'
  | 'error';

export interface ProcessingState {
  step: ProcessingStep;
  progress: number;     // 0-100
  message: string;
  error?: string;
}

// ── Zustand store shape ───────────────────────────────────────
export interface AppStore {
  chatData: ChatData | null;
  processingState: ProcessingState;
  exportMode: ExportMode;
  exportFormat: ExportFormat;
  pdfSettings: PdfSettings;
  setChatData: (data: ChatData | null) => void;
  setProcessingState: (state: Partial<ProcessingState>) => void;
  setExportMode: (mode: ExportMode) => void;
  setExportFormat: (format: ExportFormat) => void;
  setPdfSettings: (settings: Partial<PdfSettings>) => void;
  toggleMessageSelection: (id: string) => void;
  selectAllMessages: () => void;
  deselectAllMessages: () => void;
  reset: () => void;
}

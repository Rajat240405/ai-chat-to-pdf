// ============================================================
// Zustand Global Store — app-wide state management
// ============================================================

import { create } from 'zustand';
import { devtools } from 'zustand/middleware';
import {
  AppStore,
  ChatData,
  ExportFormat,
  ExportMode,
  PdfSettings,
  ProcessingState,
} from '@/types';

const DEFAULT_PDF_SETTINGS: PdfSettings = {
  theme: 'light',
  pageSize: 'A4',
  fontSize: 12,
  includeTimestamps: false,
  includeToc: true,
  margins: 'normal',
};

const DEFAULT_PROCESSING_STATE: ProcessingState = {
  step: 'idle',
  progress: 0,
  message: '',
  error: undefined,
};

export const useAppStore = create<AppStore>()(
  devtools(
    (set) => ({
      // ── State ─────────────────────────────────────────────
      chatData: null,
      processingState: DEFAULT_PROCESSING_STATE,
      exportMode: 'full',
      exportFormat: 'pdf',
      pdfSettings: DEFAULT_PDF_SETTINGS,

      // ── Actions ───────────────────────────────────────────
      setChatData: (data: ChatData | null) =>
        set({ chatData: data }, false, 'setChatData'),

      setProcessingState: (partial: Partial<ProcessingState>) =>
        set(
          (state) => ({
            processingState: { ...state.processingState, ...partial },
          }),
          false,
          'setProcessingState'
        ),

      setExportMode: (mode: ExportMode) =>
        set({ exportMode: mode }, false, 'setExportMode'),

      setExportFormat: (format: ExportFormat) =>
        set({ exportFormat: format }, false, 'setExportFormat'),

      setPdfSettings: (settings: Partial<PdfSettings>) =>
        set(
          (state) => ({
            pdfSettings: { ...state.pdfSettings, ...settings },
          }),
          false,
          'setPdfSettings'
        ),

      toggleMessageSelection: (id: string) =>
        set(
          (state) => {
            if (!state.chatData) return {};
            const messages = state.chatData.messages.map((msg) =>
              msg.id === id ? { ...msg, isSelected: !msg.isSelected } : msg
            );
            return { chatData: { ...state.chatData, messages } };
          },
          false,
          'toggleMessageSelection'
        ),

      selectAllMessages: () =>
        set(
          (state) => {
            if (!state.chatData) return {};
            const messages = state.chatData.messages.map((msg) => ({
              ...msg,
              isSelected: true,
            }));
            return { chatData: { ...state.chatData, messages } };
          },
          false,
          'selectAllMessages'
        ),

      deselectAllMessages: () =>
        set(
          (state) => {
            if (!state.chatData) return {};
            const messages = state.chatData.messages.map((msg) => ({
              ...msg,
              isSelected: false,
            }));
            return { chatData: { ...state.chatData, messages } };
          },
          false,
          'deselectAllMessages'
        ),

      reset: () =>
        set(
          {
            chatData: null,
            processingState: DEFAULT_PROCESSING_STATE,
            exportMode: 'full',
            exportFormat: 'pdf',
          },
          false,
          'reset'
        ),
    }),
    { name: 'ChatToPdfStore' }
  )
);

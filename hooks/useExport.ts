'use client';
// ============================================================
// useExport — handles all export format downloads
// ============================================================

import { useCallback, useState } from 'react';
import { useAppStore } from '@/lib/store';
import { ExportFormat, ExportMode, ChatData, PdfSettings } from '@/types';
import { downloadBlob, toSafeFilename } from '@/lib/utils';
import toast from 'react-hot-toast';

export function useExport() {
  const { chatData, exportMode, exportFormat, pdfSettings } = useAppStore();
  const [isExporting, setIsExporting] = useState(false);

  const getSelectedIds = (): string[] | undefined => {
    if (!chatData) return undefined;
    const selected = chatData.messages.filter((m) => m.isSelected).map((m) => m.id);
    return selected.length > 0 ? selected : undefined;
  };

  const exportAs = useCallback(
    async (format?: ExportFormat, mode?: ExportMode) => {
      if (!chatData) {
        toast.error('No conversation loaded.');
        return;
      }

      const targetFormat = format || exportFormat;
      const targetMode = mode || exportMode;
      const selectedIds = targetMode === 'selected' ? getSelectedIds() : undefined;

      if (targetMode === 'selected' && !selectedIds?.length) {
        toast.error('No messages selected. Please select at least one message.');
        return;
      }

      setIsExporting(true);
      const toastId = toast.loading(`Generating ${targetFormat.toUpperCase()}…`);

      try {
        if (targetFormat === 'pdf') {
          await exportPdf(chatData, targetMode, pdfSettings, selectedIds, toastId);
        } else if (targetFormat === 'markdown') {
          await exportMarkdown(chatData, targetMode, selectedIds, toastId);
        } else if (targetFormat === 'docx') {
          await exportDocx(chatData, targetMode, selectedIds, toastId);
        }
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Export failed';
        toast.error(message, { id: toastId });
      } finally {
        setIsExporting(false);
      }
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [chatData, exportMode, exportFormat, pdfSettings]
  );

  return { exportAs, isExporting };
}

// ── Individual export functions ───────────────────────────────

async function exportPdf(
  chatData: ChatData | null,
  mode: ExportMode,
  pdfSettings: PdfSettings,
  selectedIds: string[] | undefined,
  toastId: string
) {
  const res = await fetch('/api/export-pdf', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      chatData,
      mode,
      theme: pdfSettings.theme,
      pageSize: pdfSettings.pageSize,
      fontSize: pdfSettings.fontSize,
      selectedMessageIds: selectedIds,
      includeTimestamps: pdfSettings.includeTimestamps,
      includeToc: pdfSettings.includeToc,
    }),
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: 'Export failed' }));
    throw new Error(err.error || 'PDF generation failed');
  }

  const blob = await res.blob();
  downloadBlob(blob, toSafeFilename(chatData!.title) + '.pdf');
  toast.success('PDF downloaded!', { id: toastId });
}

async function exportMarkdown(
  chatData: ChatData | null,
  mode: ExportMode,
  selectedIds: string[] | undefined,
  toastId: string
) {
  const res = await fetch('/api/export-markdown', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ chatData, mode, selectedMessageIds: selectedIds }),
  });

  if (!res.ok) throw new Error('Markdown export failed');

  const blob = await res.blob();
  downloadBlob(blob, toSafeFilename(chatData!.title) + '.md');
  toast.success('Markdown downloaded!', { id: toastId });
}

async function exportDocx(
  chatData: ChatData | null,
  mode: ExportMode,
  selectedIds: string[] | undefined,
  toastId: string
) {
  const res = await fetch('/api/export-docx', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ chatData, mode, selectedMessageIds: selectedIds }),
  });

  if (!res.ok) throw new Error('DOCX export failed');

  const blob = await res.blob();
  downloadBlob(blob, toSafeFilename(chatData!.title) + '.docx');
  toast.success('Word document downloaded!', { id: toastId });
}


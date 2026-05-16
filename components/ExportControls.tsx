'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import {
  FileText, FileCode, FileDown, Loader2,
  ChevronDown, LayoutTemplate, AlignLeft, CheckSquare,
} from 'lucide-react';
import { useAppStore } from '@/lib/store';
import { useExport } from '@/hooks/useExport';
import { ExportFormat, ExportMode } from '@/types';
import { SettingsModal } from './SettingsModal';

export function ExportControls() {
  const {
    chatData,
    exportMode,
    exportFormat,
    setExportMode,
    setExportFormat,
  } = useAppStore();
  const { exportAs, isExporting } = useExport();
  const [showSettings, setShowSettings] = useState(false);

  if (!chatData) return null;

  const selectedCount = chatData.messages.filter((m) => m.isSelected).length;

  return (
    <>
      <div
        className="glass"
        style={{ padding: '20px', display: 'flex', flexDirection: 'column', gap: 20 }}
      >
        <h3 style={{ fontSize: 14, fontWeight: 600, color: '#94a3b8', margin: 0, textTransform: 'uppercase', letterSpacing: '0.06em' }}>
          Export Options
        </h3>

        {/* Export Mode */}
        <div>
          <label style={{ fontSize: 12, color: '#64748b', display: 'block', marginBottom: 8 }}>
            Content
          </label>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            {([
              { mode: 'full', icon: LayoutTemplate, label: 'Full conversation', desc: 'All messages' },
              { mode: 'assistant-only', icon: AlignLeft, label: 'Assistant only', desc: 'AI replies only' },
              { mode: 'selected', icon: CheckSquare, label: 'Selected messages', desc: `${selectedCount} selected` },
            ] as { mode: ExportMode; icon: React.ElementType; label: string; desc: string }[]).map(({ mode, icon: Icon, label, desc }) => (
              <button
                key={mode}
                onClick={() => setExportMode(mode)}
                id={`mode-${mode}`}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 10,
                  padding: '10px 12px',
                  borderRadius: 8,
                  border: `1px solid ${exportMode === mode ? 'rgba(99,102,241,0.4)' : 'rgba(255,255,255,0.06)'}`,
                  background: exportMode === mode ? 'rgba(99,102,241,0.12)' : 'rgba(255,255,255,0.02)',
                  cursor: 'pointer',
                  textAlign: 'left',
                  transition: 'all 0.2s',
                  width: '100%',
                }}
              >
                <Icon size={15} style={{ color: exportMode === mode ? '#a5b4fc' : '#475569', flexShrink: 0 }} />
                <div>
                  <div style={{ fontSize: 13, color: exportMode === mode ? '#f1f5f9' : '#94a3b8', fontWeight: exportMode === mode ? 500 : 400 }}>
                    {label}
                  </div>
                  <div style={{ fontSize: 11, color: '#475569' }}>{desc}</div>
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Format Tabs */}
        <div>
          <label style={{ fontSize: 12, color: '#64748b', display: 'block', marginBottom: 8 }}>
            Format
          </label>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 6 }}>
            {([
              { format: 'pdf', icon: FileText, label: 'PDF' },
              { format: 'markdown', icon: FileCode, label: 'MD' },
              { format: 'docx', icon: FileDown, label: 'DOCX' },
            ] as { format: ExportFormat; icon: React.ElementType; label: string }[]).map(({ format, icon: Icon, label }) => (
              <button
                key={format}
                onClick={() => setExportFormat(format)}
                id={`format-${format}`}
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  gap: 4,
                  padding: '10px 8px',
                  borderRadius: 8,
                  border: `1px solid ${exportFormat === format ? 'rgba(99,102,241,0.4)' : 'rgba(255,255,255,0.06)'}`,
                  background: exportFormat === format ? 'rgba(99,102,241,0.12)' : 'rgba(255,255,255,0.02)',
                  cursor: 'pointer',
                  transition: 'all 0.2s',
                }}
              >
                <Icon size={16} style={{ color: exportFormat === format ? '#a5b4fc' : '#475569' }} />
                <span style={{ fontSize: 11, fontWeight: 600, color: exportFormat === format ? '#a5b4fc' : '#64748b' }}>
                  {label}
                </span>
              </button>
            ))}
          </div>
        </div>

        {/* PDF Settings button (only for PDF) */}
        {exportFormat === 'pdf' && (
          <button
            onClick={() => setShowSettings(true)}
            className="btn-ghost"
            style={{ width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6 }}
          >
            PDF Settings
            <ChevronDown size={13} />
          </button>
        )}

        {/* Export button */}
        <motion.button
          id="export-btn"
          onClick={() => exportAs()}
          disabled={isExporting || !chatData}
          className="btn-primary"
          whileHover={{ scale: isExporting ? 1 : 1.02 }}
          whileTap={{ scale: isExporting ? 1 : 0.98 }}
          style={{ width: '100%', padding: '14px', fontSize: 15 }}
        >
          {isExporting ? (
            <span style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8 }}>
              <Loader2 size={16} style={{ animation: 'spin 1s linear infinite' }} />
              Exporting…
            </span>
          ) : (
            <>Export {exportFormat.toUpperCase()} →</>
          )}
        </motion.button>

        {/* Privacy note */}
        <p style={{ fontSize: 11, color: '#334155', textAlign: 'center', margin: 0, lineHeight: 1.5 }}>
          🔒 Exported locally. No data leaves your browser until export.
        </p>
      </div>

      {/* Settings modal */}
      {showSettings && <SettingsModal onClose={() => setShowSettings(false)} />}
    </>
  );
}

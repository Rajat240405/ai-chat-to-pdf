'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { X } from 'lucide-react';
import { useAppStore } from '@/lib/store';
import { PdfTheme, PageSize } from '@/types';

interface SettingsModalProps {
  onClose: () => void;
}

export function SettingsModal({ onClose }: SettingsModalProps) {
  const { pdfSettings, setPdfSettings } = useAppStore();

  return (
    <AnimatePresence>
      {/* Backdrop */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
        style={{
          position: 'fixed',
          inset: 0,
          background: 'rgba(0,0,0,0.7)',
          backdropFilter: 'blur(8px)',
          zIndex: 100,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: 24,
        }}
      >
        {/* Modal */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 20 }}
          onClick={(e) => e.stopPropagation()}
          className="glass-strong"
          style={{ width: '100%', maxWidth: 480, overflow: 'hidden' }}
        >
          {/* Header */}
          <div style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '20px 24px',
            borderBottom: '1px solid rgba(255,255,255,0.06)',
          }}>
            <h2 style={{ fontSize: 16, fontWeight: 600, margin: 0, color: '#f1f5f9' }}>
              PDF Settings
            </h2>
            <button
              onClick={onClose}
              style={{ background: 'none', border: 'none', color: '#475569', cursor: 'pointer', padding: 4 }}
            >
              <X size={18} />
            </button>
          </div>

          {/* Body */}
          <div style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: 20 }}>

            {/* Theme */}
            <SettingRow label="Theme" hint="Color scheme for the PDF">
              <div style={{ display: 'flex', gap: 8 }}>
                {(['light', 'dark'] as PdfTheme[]).map((t) => (
                  <ThemeButton
                    key={t}
                    theme={t}
                    active={pdfSettings.theme === t}
                    onClick={() => setPdfSettings({ theme: t })}
                  />
                ))}
              </div>
            </SettingRow>

            {/* Page size */}
            <SettingRow label="Page Size" hint="Paper size for the exported PDF">
              <div style={{ display: 'flex', gap: 8 }}>
                {(['A4', 'Letter', 'Legal'] as PageSize[]).map((s) => (
                  <OptionButton
                    key={s}
                    label={s}
                    active={pdfSettings.pageSize === s}
                    onClick={() => setPdfSettings({ pageSize: s })}
                  />
                ))}
              </div>
            </SettingRow>

            {/* Font size */}
            <SettingRow label={`Font Size: ${pdfSettings.fontSize}pt`} hint="Base font size for body text">
              <input
                id="font-size-range"
                type="range"
                min={9}
                max={16}
                step={1}
                value={pdfSettings.fontSize}
                onChange={(e) => setPdfSettings({ fontSize: parseInt(e.target.value) })}
                style={{ width: '100%', accentColor: '#6366f1' }}
              />
            </SettingRow>

            {/* Margins */}
            <SettingRow label="Margins" hint="White space around content">
              <div style={{ display: 'flex', gap: 8 }}>
                {(['narrow', 'normal', 'wide'] as const).map((m) => (
                  <OptionButton
                    key={m}
                    label={m}
                    active={pdfSettings.margins === m}
                    onClick={() => setPdfSettings({ margins: m })}
                  />
                ))}
              </div>
            </SettingRow>

            {/* Toggles */}
            <SettingRow label="Table of Contents" hint="Auto-generated TOC from user messages">
              <Toggle
                id="toggle-toc"
                value={pdfSettings.includeToc}
                onChange={(v) => setPdfSettings({ includeToc: v })}
              />
            </SettingRow>

            <SettingRow label="Include Timestamps" hint="Show message timestamps if available">
              <Toggle
                id="toggle-timestamps"
                value={pdfSettings.includeTimestamps}
                onChange={(v) => setPdfSettings({ includeTimestamps: v })}
              />
            </SettingRow>
          </div>

          {/* Footer */}
          <div style={{
            padding: '16px 24px',
            borderTop: '1px solid rgba(255,255,255,0.06)',
            display: 'flex',
            justifyContent: 'flex-end',
          }}>
            <button onClick={onClose} className="btn-primary" style={{ padding: '10px 28px' }}>
              Done
            </button>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}

// ── Sub-components ────────────────────────────────────────────

function SettingRow({
  label, hint, children,
}: {
  label: string;
  hint: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <div style={{ marginBottom: 6 }}>
        <div style={{ fontSize: 13, fontWeight: 500, color: '#f1f5f9' }}>{label}</div>
        <div style={{ fontSize: 11, color: '#475569' }}>{hint}</div>
      </div>
      {children}
    </div>
  );
}

function ThemeButton({ theme, active, onClick }: { theme: PdfTheme; active: boolean; onClick: () => void }) {
  const isDark = theme === 'dark';
  return (
    <button
      onClick={onClick}
      style={{
        flex: 1,
        padding: '12px',
        borderRadius: 8,
        border: `2px solid ${active ? '#6366f1' : 'rgba(255,255,255,0.08)'}`,
        background: isDark ? '#0f172a' : '#ffffff',
        cursor: 'pointer',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: 6,
        transition: 'border-color 0.2s',
      }}
    >
      <div style={{
        width: '100%',
        height: 30,
        borderRadius: 4,
        background: isDark
          ? 'linear-gradient(135deg, #1e293b, #0f172a)'
          : 'linear-gradient(135deg, #f8fafc, #e2e8f0)',
      }} />
      <span style={{ fontSize: 12, color: isDark ? '#f1f5f9' : '#1a1a2e', fontWeight: active ? 600 : 400 }}>
        {theme.charAt(0).toUpperCase() + theme.slice(1)}
      </span>
    </button>
  );
}

function OptionButton({ label, active, onClick }: { label: string; active: boolean; onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      style={{
        flex: 1,
        padding: '7px 12px',
        borderRadius: 7,
        border: `1px solid ${active ? 'rgba(99,102,241,0.4)' : 'rgba(255,255,255,0.08)'}`,
        background: active ? 'rgba(99,102,241,0.15)' : 'transparent',
        color: active ? '#a5b4fc' : '#64748b',
        fontSize: 12,
        fontWeight: active ? 600 : 400,
        cursor: 'pointer',
        transition: 'all 0.2s',
        textTransform: 'capitalize',
      }}
    >
      {label}
    </button>
  );
}

function Toggle({ id, value, onChange }: { id: string; value: boolean; onChange: (v: boolean) => void }) {
  return (
    <button
      id={id}
      onClick={() => onChange(!value)}
      aria-checked={value}
      role="switch"
      style={{
        width: 44,
        height: 24,
        borderRadius: 12,
        background: value ? '#6366f1' : 'rgba(255,255,255,0.08)',
        border: 'none',
        position: 'relative',
        cursor: 'pointer',
        transition: 'background 0.2s',
      }}
    >
      <motion.div
        animate={{ x: value ? 22 : 2 }}
        transition={{ type: 'spring', stiffness: 500, damping: 30 }}
        style={{
          position: 'absolute',
          top: 2,
          width: 20,
          height: 20,
          borderRadius: '50%',
          background: '#fff',
        }}
      />
    </button>
  );
}

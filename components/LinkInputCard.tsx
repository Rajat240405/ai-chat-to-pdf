'use client';

import { useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Link2, Loader2, Code2, ChevronDown, AlertCircle, CheckCircle2 } from 'lucide-react';
import { detectProvider, getProviderLabel, getProviderColor, isValidChatUrl } from '@/utils/detect-provider';
import { useConversionPipeline } from '@/hooks/useConversionPipeline';
import { useAppStore } from '@/lib/store';
import { Provider } from '@/types';
import { ProcessingLoader } from './ProcessingLoader';

export function LinkInputCard() {
  const [url, setUrl] = useState('');
  const [showHtmlFallback, setShowHtmlFallback] = useState(false);
  const [rawHtml, setRawHtml] = useState('');
  const [provider, setProvider] = useState<Provider>('unknown');
  const { convert, isCorsBlocked } = useConversionPipeline();
  const { processingState } = useAppStore();
  const isProcessing = processingState.step !== 'idle' && processingState.step !== 'error' && processingState.step !== 'done';

  const handleUrlChange = useCallback((val: string) => {
    setUrl(val);
    setProvider(detectProvider(val));
  }, []);

  const handleSubmit = useCallback(async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (isProcessing) return;

    if (showHtmlFallback) {
      if (!rawHtml.trim()) return;
      await convert({ rawHtml: rawHtml.trim(), providerHint: provider !== 'unknown' ? provider : undefined });
    } else {
      if (!isValidChatUrl(url)) return;
      await convert({ url: url.trim() });
    }
  }, [url, rawHtml, showHtmlFallback, provider, convert, isProcessing]);

  const detectedProvider = detectProvider(url);
  const isValid = showHtmlFallback ? rawHtml.trim().length > 0 : isValidChatUrl(url);

  return (
    <div style={{ maxWidth: 700, margin: '0 auto', padding: '0 24px 80px' }}>
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.5 }}
        className="glass-strong glow-accent"
        style={{ padding: 28 }}
      >
        {/* Toggle: URL vs HTML paste */}
        <div style={{ display: 'flex', gap: 8, marginBottom: 20 }}>
          <TabButton
            active={!showHtmlFallback}
            onClick={() => setShowHtmlFallback(false)}
            icon={<Link2 size={14} />}
            label="Paste Link"
          />
          <TabButton
            active={showHtmlFallback}
            onClick={() => setShowHtmlFallback(true)}
            icon={<Code2 size={14} />}
            label="Paste HTML"
          />
        </div>

        <AnimatePresence mode="wait">
          {!showHtmlFallback ? (
            <motion.form
              key="url"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              onSubmit={handleSubmit}
            >
              {/* URL Input */}
              <div style={{ position: 'relative', marginBottom: 16 }}>
                <div style={{
                  position: 'absolute',
                  left: 14,
                  top: '50%',
                  transform: 'translateY(-50%)',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 8,
                  pointerEvents: 'none',
                }}>
                  {detectedProvider !== 'unknown' ? (
                    <ProviderDot provider={detectedProvider} />
                  ) : (
                    <Link2 size={16} style={{ color: '#64748b' }} />
                  )}
                </div>
                <input
                  id="chat-url-input"
                  type="url"
                  placeholder="https://chat.openai.com/share/..."
                  value={url}
                  onChange={(e) => handleUrlChange(e.target.value)}
                  disabled={isProcessing}
                  onKeyDown={(e) => e.key === 'Enter' && handleSubmit()}
                  style={{
                    width: '100%',
                    background: 'rgba(255,255,255,0.04)',
                    border: `1px solid ${isValid && url ? 'rgba(99,102,241,0.4)' : 'rgba(255,255,255,0.08)'}`,
                    borderRadius: 10,
                    padding: '13px 14px 13px 42px',
                    color: '#f1f5f9',
                    fontSize: 14,
                    outline: 'none',
                    transition: 'border-color 0.2s',
                  }}
                />
                {/* Provider badge inside input */}
                {detectedProvider !== 'unknown' && (
                  <div style={{
                    position: 'absolute',
                    right: 12,
                    top: '50%',
                    transform: 'translateY(-50%)',
                  }}>
                    <span style={{
                      background: getProviderColor(detectedProvider) + '22',
                      color: getProviderColor(detectedProvider),
                      border: `1px solid ${getProviderColor(detectedProvider)}44`,
                      borderRadius: 6,
                      padding: '2px 8px',
                      fontSize: 11,
                      fontWeight: 600,
                    }}>
                      {getProviderLabel(detectedProvider)}
                    </span>
                  </div>
                )}
              </div>

              {/* Error from CORS block */}
              <AnimatePresence>
                {isCorsBlocked && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    style={{
                      background: 'rgba(245,158,11,0.08)',
                      border: '1px solid rgba(245,158,11,0.2)',
                      borderRadius: 8,
                      padding: '10px 14px',
                      marginBottom: 16,
                      display: 'flex',
                      alignItems: 'flex-start',
                      gap: 10,
                    }}
                  >
                    <AlertCircle size={16} style={{ color: '#f59e0b', marginTop: 1, flexShrink: 0 }} />
                    <div>
                      <p style={{ color: '#fbbf24', fontSize: 13, fontWeight: 500, margin: 0 }}>
                        Page is dynamically rendered
                      </p>
                      <p style={{ color: '#94a3b8', fontSize: 12, margin: '3px 0 8px' }}>
                        This provider requires a JavaScript browser. Use the HTML fallback:
                      </p>
                      <button
                        type="button"
                        onClick={() => setShowHtmlFallback(true)}
                        style={{
                          background: 'rgba(245,158,11,0.15)',
                          color: '#fbbf24',
                          border: '1px solid rgba(245,158,11,0.3)',
                          borderRadius: 6,
                          padding: '4px 12px',
                          fontSize: 12,
                          fontWeight: 600,
                          cursor: 'pointer',
                        }}
                      >
                        Switch to Paste HTML →
                      </button>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Submit button */}
              <button
                id="convert-btn"
                type="submit"
                disabled={!isValid || isProcessing}
                className="btn-primary"
                style={{ width: '100%', padding: '13px', fontSize: 15 }}
              >
                {isProcessing ? (
                  <span style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8 }}>
                    <Loader2 size={16} style={{ animation: 'spin 1s linear infinite' }} />
                    Processing…
                  </span>
                ) : (
                  'Convert to PDF →'
                )}
              </button>
            </motion.form>
          ) : (
            /* HTML Paste Fallback */
            <motion.div
              key="html"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
            >
              <p style={{ fontSize: 13, color: '#94a3b8', marginBottom: 10 }}>
                Open the chat in your browser → Right-click → "View Page Source" → Select All → Paste here:
              </p>
              {/* Provider selector */}
              <div style={{ marginBottom: 12 }}>
                <ProviderSelect value={provider} onChange={setProvider} />
              </div>
              <textarea
                id="html-paste-input"
                placeholder="<!DOCTYPE html>..."
                value={rawHtml}
                onChange={(e) => setRawHtml(e.target.value)}
                rows={6}
                disabled={isProcessing}
                style={{
                  width: '100%',
                  background: 'rgba(255,255,255,0.04)',
                  border: '1px solid rgba(255,255,255,0.08)',
                  borderRadius: 10,
                  padding: 12,
                  color: '#f1f5f9',
                  fontSize: 12,
                  fontFamily: 'JetBrains Mono, monospace',
                  outline: 'none',
                  resize: 'vertical',
                  marginBottom: 12,
                }}
              />
              <button
                id="parse-html-btn"
                onClick={() => handleSubmit()}
                disabled={!rawHtml.trim() || isProcessing}
                className="btn-primary"
                style={{ width: '100%', padding: '13px' }}
              >
                {isProcessing ? (
                  <span style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8 }}>
                    <Loader2 size={16} style={{ animation: 'spin 1s linear infinite' }} />
                    Parsing…
                  </span>
                ) : (
                  'Parse HTML & Convert →'
                )}
              </button>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Processing progress */}
        <AnimatePresence>
          {isProcessing && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              style={{ marginTop: 20 }}
            >
              <ProcessingLoader />
            </motion.div>
          )}
        </AnimatePresence>

        {/* Helper text */}
        {!isProcessing && (
          <p style={{ textAlign: 'center', color: '#475569', fontSize: 12, marginTop: 16, margin: '16px 0 0' }}>
            Your conversation is processed locally and never stored permanently.
          </p>
        )}
      </motion.div>
    </div>
  );
}

function TabButton({
  active, onClick, icon, label,
}: {
  active: boolean;
  onClick: () => void;
  icon: React.ReactNode;
  label: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      style={{
        flex: 1,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 6,
        padding: '8px 14px',
        borderRadius: 8,
        border: `1px solid ${active ? 'rgba(99,102,241,0.4)' : 'rgba(255,255,255,0.06)'}`,
        background: active ? 'rgba(99,102,241,0.15)' : 'transparent',
        color: active ? '#a5b4fc' : '#64748b',
        fontWeight: active ? 600 : 400,
        fontSize: 13,
        cursor: 'pointer',
        transition: 'all 0.2s',
      }}
    >
      {icon}
      {label}
    </button>
  );
}

function ProviderDot({ provider }: { provider: Provider }) {
  const color = getProviderColor(provider);
  return (
    <div style={{
      width: 10,
      height: 10,
      borderRadius: '50%',
      background: color,
      flexShrink: 0,
    }} />
  );
}

function ProviderSelect({
  value,
  onChange,
}: {
  value: Provider;
  onChange: (p: Provider) => void;
}) {
  return (
    <select
      value={value}
      onChange={(e) => onChange(e.target.value as Provider)}
      style={{
        background: 'rgba(255,255,255,0.04)',
        border: '1px solid rgba(255,255,255,0.08)',
        borderRadius: 8,
        padding: '8px 12px',
        color: '#f1f5f9',
        fontSize: 13,
        outline: 'none',
        cursor: 'pointer',
      }}
    >
      <option value="unknown">Auto-detect provider</option>
      <option value="chatgpt">ChatGPT</option>
      <option value="claude">Claude</option>
      <option value="gemini">Gemini</option>
    </select>
  );
}

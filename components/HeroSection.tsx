'use client';

import { motion } from 'framer-motion';
import { Zap, Shield, FileText } from 'lucide-react';

const FEATURES = [
  { icon: Zap, label: 'Instant parsing', desc: '100% local, zero AI tokens' },
  { icon: FileText, label: 'PDF, DOCX, MD', desc: '3 export formats' },
  { icon: Shield, label: 'Privacy-first', desc: 'No data stored' },
];

const PROVIDERS = [
  { name: 'ChatGPT', color: '#10a37f', initials: 'GPT' },
  { name: 'Claude', color: '#d97706', initials: 'CL' },
  { name: 'Gemini', color: '#4285f4', initials: 'GEM' },
];

export function HeroSection() {
  return (
    <section style={{ textAlign: 'center', padding: '80px 24px 48px' }}>
      {/* Pill badge */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        style={{ marginBottom: 24 }}
      >
        <span style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: 6,
          background: 'rgba(99,102,241,0.12)',
          border: '1px solid rgba(99,102,241,0.25)',
          color: '#a5b4fc',
          borderRadius: 20,
          padding: '6px 16px',
          fontSize: 13,
          fontWeight: 500,
        }}>
          <span style={{ width: 7, height: 7, borderRadius: '50%', background: '#10b981', display: 'inline-block', animation: 'pulse-glow 2s infinite' }} />
          Local parsing · Zero AI token usage
        </span>
      </motion.div>

      {/* Heading */}
      <motion.h1
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.1 }}
        style={{
          fontSize: 'clamp(36px, 6vw, 64px)',
          fontWeight: 800,
          letterSpacing: '-0.04em',
          lineHeight: 1.1,
          marginBottom: 20,
          color: '#f1f5f9',
        }}
      >
        Convert AI Chats to{' '}
        <span className="gradient-text">Beautiful PDFs</span>
      </motion.h1>

      {/* Subtitle */}
      <motion.p
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.2 }}
        style={{
          fontSize: 18,
          color: '#94a3b8',
          maxWidth: 540,
          margin: '0 auto 40px',
          lineHeight: 1.6,
        }}
      >
        Paste a shared link from ChatGPT, Claude, or Gemini and instantly
        export a professionally formatted document — with syntax highlighting,
        tables, and more.
      </motion.p>

      {/* Provider badges */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.5, delay: 0.3 }}
        style={{ display: 'flex', justifyContent: 'center', gap: 10, marginBottom: 48, flexWrap: 'wrap' }}
      >
        {PROVIDERS.map((p) => (
          <div key={p.name} style={{
            display: 'flex',
            alignItems: 'center',
            gap: 8,
            background: 'rgba(255,255,255,0.04)',
            border: '1px solid rgba(255,255,255,0.08)',
            borderRadius: 10,
            padding: '8px 16px',
          }}>
            <div style={{
              width: 26,
              height: 26,
              borderRadius: 6,
              background: p.color,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: 9,
              fontWeight: 700,
              color: '#fff',
            }}>
              {p.initials}
            </div>
            <span style={{ fontSize: 13, fontWeight: 500, color: '#cbd5e1' }}>{p.name}</span>
          </div>
        ))}
      </motion.div>

      {/* Feature pills */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.5, delay: 0.4 }}
        style={{ display: 'flex', justifyContent: 'center', gap: 12, flexWrap: 'wrap' }}
      >
        {FEATURES.map((f) => (
          <div key={f.label} style={{
            display: 'flex',
            alignItems: 'center',
            gap: 8,
            padding: '8px 16px',
            borderRadius: 8,
            background: 'rgba(255,255,255,0.03)',
            border: '1px solid rgba(255,255,255,0.06)',
          }}>
            <f.icon size={15} style={{ color: '#6366f1' }} />
            <span style={{ fontSize: 13, color: '#94a3b8' }}>
              <strong style={{ color: '#cbd5e1' }}>{f.label}</strong> — {f.desc}
            </span>
          </div>
        ))}
      </motion.div>
    </section>
  );
}

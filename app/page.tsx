'use client';

import { Navbar } from '@/components/Navbar';
import { HeroSection } from '@/components/HeroSection';
import { LinkInputCard } from '@/components/LinkInputCard';
import { motion } from 'framer-motion';

export default function HomePage() {
  return (
    <main style={{ minHeight: '100vh' }}>
      <Navbar />
      <HeroSection />
      <LinkInputCard />

      {/* Bottom feature section */}
      <motion.section
        initial={{ opacity: 0 }}
        whileInView={{ opacity: 1 }}
        viewport={{ once: true }}
        transition={{ duration: 0.6 }}
        style={{
          maxWidth: 1100,
          margin: '0 auto',
          padding: '0 24px 100px',
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
          gap: 20,
        }}
      >
        {FEATURE_CARDS.map((card, i) => (
          <motion.div
            key={card.title}
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: i * 0.1 }}
            className="glass"
            style={{ padding: 24 }}
          >
            <div style={{
              width: 42,
              height: 42,
              borderRadius: 10,
              background: `linear-gradient(135deg, ${card.color1}, ${card.color2})`,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: 20,
              marginBottom: 14,
            }}>
              {card.emoji}
            </div>
            <h3 style={{ fontSize: 15, fontWeight: 600, color: '#f1f5f9', marginBottom: 6 }}>
              {card.title}
            </h3>
            <p style={{ fontSize: 13, color: '#64748b', lineHeight: 1.6, margin: 0 }}>
              {card.desc}
            </p>
          </motion.div>
        ))}
      </motion.section>
    </main>
  );
}

const FEATURE_CARDS = [
  {
    emoji: '⚡',
    title: 'Zero AI Token Usage',
    desc: 'All parsing and formatting happens locally in your browser. We never send your conversation to any AI model unless you explicitly request summarization.',
    color1: '#f59e0b',
    color2: '#d97706',
  },
  {
    emoji: '🎨',
    title: 'Beautiful PDF Output',
    desc: 'Syntax-highlighted code blocks, formatted tables, automatic table of contents, headers, footers, and page numbers — all in light or dark themes.',
    color1: '#6366f1',
    color2: '#8b5cf6',
  },
  {
    emoji: '📎',
    title: '3 Export Formats',
    desc: 'Export as PDF for sharing, Markdown for editing, or Word document (DOCX) for compatibility with office tools. Choose what works for you.',
    color1: '#10b981',
    color2: '#059669',
  },
  {
    emoji: '🔒',
    title: 'Privacy First',
    desc: 'Conversations are processed temporarily in memory and never stored on any server. Each export session is isolated and ephemeral.',
    color1: '#3b82f6',
    color2: '#2563eb',
  },
  {
    emoji: '🧩',
    title: 'Selective Export',
    desc: 'Pick exactly which messages to include — export the full conversation, only the AI\'s replies, or hand-select specific messages.',
    color1: '#ec4899',
    color2: '#db2777',
  },
  {
    emoji: '📱',
    title: 'Responsive Design',
    desc: 'Works beautifully on desktop, tablet, and mobile. Convert and export your conversations from any device, any screen size.',
    color1: '#14b8a6',
    color2: '#0d9488',
  },
];

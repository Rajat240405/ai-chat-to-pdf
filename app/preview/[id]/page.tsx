'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { ArrowLeft, RefreshCw } from 'lucide-react';
import { useAppStore } from '@/lib/store';
import { PreviewPanel } from '@/components/PreviewPanel';
import { ExportControls } from '@/components/ExportControls';
import { Navbar } from '@/components/Navbar';

interface PreviewPageProps {
  params: Promise<{ id: string }>;
}

export default function PreviewPage({ params }: PreviewPageProps) {
  const router = useRouter();
  const { chatData, reset } = useAppStore();

  // If no chatData in store (e.g., page refresh), redirect home
  useEffect(() => {
    if (!chatData) {
      router.push('/');
    }
  }, [chatData, router]);

  if (!chatData) {
    return (
      <div style={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        flexDirection: 'column',
        gap: 16,
        color: '#64748b',
      }}>
        <RefreshCw size={32} style={{ animation: 'spin 1s linear infinite' }} />
        <p>Redirecting…</p>
      </div>
    );
  }

  return (
    <main style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <Navbar />

      {/* Sub-header */}
      <div style={{
        borderBottom: '1px solid rgba(255,255,255,0.06)',
        padding: '12px 24px',
        display: 'flex',
        alignItems: 'center',
        gap: 16,
        background: 'rgba(10,10,15,0.5)',
      }}>
        <button
          onClick={() => { reset(); router.push('/'); }}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 6,
            background: 'none',
            border: 'none',
            color: '#64748b',
            cursor: 'pointer',
            fontSize: 13,
            padding: '6px 10px',
            borderRadius: 7,
            transition: 'color 0.2s',
          }}
          onMouseEnter={(e) => (e.currentTarget.style.color = '#f1f5f9')}
          onMouseLeave={(e) => (e.currentTarget.style.color = '#64748b')}
        >
          <ArrowLeft size={15} />
          Back
        </button>
        <span style={{ color: '#334155' }}>|</span>
        <span style={{ fontSize: 14, color: '#94a3b8', flex: 1, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
          {chatData.title}
        </span>
        <span style={{
          fontSize: 11,
          color: '#475569',
          background: 'rgba(255,255,255,0.04)',
          border: '1px solid rgba(255,255,255,0.06)',
          borderRadius: 6,
          padding: '3px 10px',
        }}>
          {chatData.totalMessages} messages
        </span>
      </div>

      {/* Main layout: preview + controls */}
      <div style={{
        flex: 1,
        display: 'grid',
        gridTemplateColumns: '1fr 300px',
        gap: 0,
        overflow: 'hidden',
        height: 'calc(100vh - 112px)',
      }}>
        {/* Preview panel */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.4 }}
          style={{
            overflow: 'hidden',
            borderRight: '1px solid rgba(255,255,255,0.06)',
          }}
        >
          <PreviewPanel />
        </motion.div>

        {/* Export controls sidebar */}
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.4, delay: 0.1 }}
          style={{
            overflowY: 'auto',
            padding: 16,
          }}
        >
          <ExportControls />
        </motion.div>
      </div>
    </main>
  );
}

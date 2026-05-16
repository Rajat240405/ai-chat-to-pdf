'use client';

import { useState, useRef, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';
import { Search, X, Filter, CheckSquare, Square } from 'lucide-react';
import { useAppStore } from '@/lib/store';
import { MessageRenderer } from './MessageRenderer';
import { getProviderLabel, getProviderColor } from '@/utils/detect-provider';

export function PreviewPanel() {
  const { chatData, exportMode, selectAllMessages, deselectAllMessages } = useAppStore();
  const [searchQuery, setSearchQuery] = useState('');
  const [filter, setFilter] = useState<'all' | 'user' | 'assistant'>('all');
  const containerRef = useRef<HTMLDivElement>(null);

  const showCheckboxes = exportMode === 'selected';

  const filteredMessages = (chatData?.messages || []).filter((msg) => {
    const matchesFilter =
      filter === 'all' ||
      (filter === 'user' && msg.role === 'user') ||
      (filter === 'assistant' && msg.role === 'assistant');

    const matchesSearch =
      !searchQuery ||
      msg.content.toLowerCase().includes(searchQuery.toLowerCase());

    return matchesFilter && matchesSearch;
  });

  if (!chatData) return null;

  const providerColor = getProviderColor(chatData.provider);
  const providerLabel = getProviderLabel(chatData.provider);

  return (
    <div
      className="glass"
      style={{ display: 'flex', flexDirection: 'column', height: '100%', overflow: 'hidden' }}
    >
      {/* Panel header */}
      <div style={{
        padding: '16px 20px',
        borderBottom: '1px solid rgba(255,255,255,0.06)',
        flexShrink: 0,
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 12 }}>
          <div style={{
            width: 8,
            height: 8,
            borderRadius: '50%',
            background: providerColor,
          }} />
          <h2 style={{ fontSize: 15, fontWeight: 600, color: '#f1f5f9', margin: 0, flex: 1, minWidth: 0 }}>
            <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', display: 'block' }}>
              {chatData.title}
            </span>
          </h2>
          <span style={{
            background: providerColor + '22',
            color: providerColor,
            border: `1px solid ${providerColor}44`,
            borderRadius: 6,
            padding: '2px 8px',
            fontSize: 11,
            fontWeight: 600,
            flexShrink: 0,
          }}>
            {providerLabel}
          </span>
        </div>

        {/* Stats row */}
        <div style={{ display: 'flex', gap: 16, marginBottom: 12 }}>
          <Stat label="Messages" value={chatData.totalMessages} />
          <Stat label="~Tokens" value={chatData.tokenEstimate.toLocaleString()} />
          <Stat label="Users" value={chatData.messages.filter(m => m.role === 'user').length} />
          <Stat label="AI" value={chatData.messages.filter(m => m.role === 'assistant').length} />
        </div>

        {/* Search + filter row */}
        <div style={{ display: 'flex', gap: 8 }}>
          <div style={{ flex: 1, position: 'relative' }}>
            <Search size={13} style={{
              position: 'absolute',
              left: 10,
              top: '50%',
              transform: 'translateY(-50%)',
              color: '#475569',
              pointerEvents: 'none',
            }} />
            <input
              id="preview-search"
              type="text"
              placeholder="Search messages…"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              style={{
                width: '100%',
                background: 'rgba(255,255,255,0.04)',
                border: '1px solid rgba(255,255,255,0.06)',
                borderRadius: 8,
                padding: '7px 10px 7px 30px',
                color: '#f1f5f9',
                fontSize: 13,
                outline: 'none',
              }}
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                style={{ position: 'absolute', right: 8, top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', color: '#475569', cursor: 'pointer', padding: 0 }}
              >
                <X size={12} />
              </button>
            )}
          </div>

          {/* Filter tabs */}
          {(['all', 'user', 'assistant'] as const).map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              style={{
                padding: '6px 12px',
                borderRadius: 6,
                border: `1px solid ${filter === f ? 'rgba(99,102,241,0.4)' : 'rgba(255,255,255,0.06)'}`,
                background: filter === f ? 'rgba(99,102,241,0.12)' : 'transparent',
                color: filter === f ? '#a5b4fc' : '#64748b',
                fontSize: 12,
                fontWeight: filter === f ? 600 : 400,
                cursor: 'pointer',
                transition: 'all 0.2s',
                textTransform: 'capitalize',
              }}
            >
              {f}
            </button>
          ))}
        </div>

        {/* Select all/none for selective mode */}
        {showCheckboxes && (
          <div style={{ display: 'flex', gap: 8, marginTop: 10 }}>
            <button
              onClick={selectAllMessages}
              style={{ display: 'flex', alignItems: 'center', gap: 4, background: 'none', border: 'none', color: '#6366f1', fontSize: 12, cursor: 'pointer', padding: 0 }}
            >
              <CheckSquare size={13} /> Select all
            </button>
            <span style={{ color: '#334155' }}>·</span>
            <button
              onClick={deselectAllMessages}
              style={{ display: 'flex', alignItems: 'center', gap: 4, background: 'none', border: 'none', color: '#64748b', fontSize: 12, cursor: 'pointer', padding: 0 }}
            >
              <Square size={13} /> Deselect all
            </button>
          </div>
        )}
      </div>

      {/* Message list */}
      <div ref={containerRef} style={{ flex: 1, overflowY: 'auto', padding: '0 20px' }}>
        {filteredMessages.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '40px 0', color: '#475569' }}>
            <p style={{ fontSize: 14 }}>No messages match your filter.</p>
          </div>
        ) : (
          filteredMessages.map((msg, idx) => (
            <motion.div
              key={msg.id}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: Math.min(idx * 0.03, 0.5) }}
            >
              <MessageRenderer
                message={msg}
                showCheckbox={showCheckboxes}
                index={idx}
              />
            </motion.div>
          ))
        )}
      </div>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: number | string }) {
  return (
    <div>
      <div style={{ fontSize: 16, fontWeight: 700, color: '#f1f5f9' }}>{value}</div>
      <div style={{ fontSize: 10, color: '#475569', textTransform: 'uppercase', letterSpacing: '0.06em' }}>{label}</div>
    </div>
  );
}

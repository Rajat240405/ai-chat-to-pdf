'use client';

import { memo } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import rehypeRaw from 'rehype-raw';
import { Message } from '@/types';
import { CodeBlock } from './CodeBlock';
import { useAppStore } from '@/lib/store';

interface MessageRendererProps {
  message: Message;
  showCheckbox?: boolean;
  index: number;
}

export const MessageRenderer = memo(function MessageRenderer({
  message,
  showCheckbox = false,
  index,
}: MessageRendererProps) {
  const { toggleMessageSelection } = useAppStore();
  const isUser = message.role === 'user';

  return (
    <div
      style={{
        display: 'flex',
        gap: 14,
        padding: '16px 0',
        borderBottom: '1px solid rgba(255,255,255,0.04)',
        alignItems: 'flex-start',
        opacity: message.isSelected === false && showCheckbox ? 0.5 : 1,
        transition: 'opacity 0.2s',
      }}
    >
      {/* Checkbox for selective export */}
      {showCheckbox && (
        <div style={{ paddingTop: 4, flexShrink: 0 }}>
          <input
            type="checkbox"
            className="msg-checkbox"
            checked={message.isSelected ?? true}
            onChange={() => toggleMessageSelection(message.id)}
            id={`msg-check-${message.id}`}
            aria-label={`Select message ${index + 1}`}
          />
        </div>
      )}

      {/* Role icon */}
      <div style={{ flexShrink: 0, paddingTop: 2 }}>
        <div style={{
          width: 30,
          height: 30,
          borderRadius: '50%',
          background: isUser
            ? 'linear-gradient(135deg, #6366f1, #8b5cf6)'
            : 'linear-gradient(135deg, #059669, #10b981)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontSize: 11,
          fontWeight: 700,
          color: '#fff',
          flexShrink: 0,
        }}>
          {isUser ? 'U' : 'AI'}
        </div>
      </div>

      {/* Content */}
      <div style={{ flex: 1, minWidth: 0 }}>
        {/* Header */}
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: 8,
          marginBottom: 8,
        }}>
          <span style={{
            fontSize: 12,
            fontWeight: 600,
            color: isUser ? '#a5b4fc' : '#6ee7b7',
            textTransform: 'uppercase',
            letterSpacing: '0.05em',
          }}>
            {isUser ? 'You' : 'Assistant'}
          </span>
          {message.timestamp && (
            <span style={{ fontSize: 11, color: '#475569' }}>{message.timestamp}</span>
          )}
          <span style={{
            fontSize: 10,
            color: '#334155',
            marginLeft: 'auto',
            fontFamily: 'monospace',
          }}>
            #{index + 1}
          </span>
        </div>

        {/* Markdown body */}
        <div
          className="markdown-body"
          style={{
            background: isUser
              ? 'rgba(99,102,241,0.05)'
              : 'rgba(16,185,129,0.04)',
            borderLeft: `2px solid ${isUser ? 'rgba(99,102,241,0.3)' : 'rgba(16,185,129,0.25)'}`,
            borderRadius: '0 8px 8px 0',
            padding: '12px 16px',
          }}
        >
          <ReactMarkdown
            remarkPlugins={[remarkGfm]}
            rehypePlugins={[rehypeRaw]}
            components={{
              // Custom code renderer — uses our CodeBlock component
              code({ node, className, children, ...props }) {
                const match = /language-(\w+)/.exec(className || '');
                const isBlock = !!(node?.position && String(children).includes('\n'));

                if (isBlock || match) {
                  return (
                    <CodeBlock
                      language={match?.[1] || 'text'}
                      code={String(children).replace(/\n$/, '')}
                    />
                  );
                }

                return (
                  <code
                    style={{
                      background: 'rgba(99,102,241,0.15)',
                      color: '#a5b4fc',
                      padding: '2px 6px',
                      borderRadius: 4,
                      fontFamily: "'JetBrains Mono', monospace",
                      fontSize: '85%',
                    }}
                    {...props}
                  >
                    {children}
                  </code>
                );
              },
              // Custom image renderer
              img({ src, alt }) {
                if (!src) return null;
                return (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={src}
                    alt={alt || ''}
                    style={{ maxWidth: '100%', borderRadius: 8, margin: '8px 0' }}
                    loading="lazy"
                  />
                );
              },
              // Make links open in new tab
              a({ href, children }) {
                return (
                  <a href={href} target="_blank" rel="noopener noreferrer">
                    {children}
                  </a>
                );
              },
            }}
          >
            {message.content}
          </ReactMarkdown>
        </div>
      </div>
    </div>
  );
});

'use client';

import { motion } from 'framer-motion';
import { Globe, Cpu, Paintbrush, CheckCircle } from 'lucide-react';
import { useAppStore } from '@/lib/store';
import { ProcessingStep } from '@/types';

const STEPS: { step: ProcessingStep; icon: React.ElementType; label: string }[] = [
  { step: 'detecting', icon: Globe, label: 'Detecting provider' },
  { step: 'fetching', icon: Globe, label: 'Fetching conversation' },
  { step: 'parsing', icon: Cpu, label: 'Parsing messages locally' },
  { step: 'rendering', icon: Paintbrush, label: 'Preparing preview' },
  { step: 'done', icon: CheckCircle, label: 'Complete!' },
];

const STEP_ORDER: ProcessingStep[] = ['detecting', 'fetching', 'parsing', 'rendering', 'done'];

export function ProcessingLoader() {
  const { processingState } = useAppStore();
  const { step, progress, message } = processingState;

  const currentIdx = STEP_ORDER.indexOf(step);

  return (
    <div>
      {/* Progress bar */}
      <div className="progress-bar" style={{ marginBottom: 16 }}>
        <motion.div
          className="progress-bar-fill"
          animate={{ width: `${progress}%` }}
          transition={{ duration: 0.4, ease: 'easeInOut' }}
        />
      </div>

      {/* Step indicators */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        {STEPS.map((s, idx) => {
          const isDone = idx < currentIdx;
          const isActive = s.step === step;
          const isPending = idx > currentIdx;

          return (
            <motion.div
              key={s.step}
              initial={{ opacity: 0, x: -8 }}
              animate={{ opacity: isPending ? 0.3 : 1, x: 0 }}
              transition={{ delay: idx * 0.05 }}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 10,
              }}
            >
              <div style={{
                width: 26,
                height: 26,
                borderRadius: '50%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0,
                background: isDone
                  ? 'rgba(16,185,129,0.2)'
                  : isActive
                  ? 'rgba(99,102,241,0.2)'
                  : 'rgba(255,255,255,0.05)',
                border: `1px solid ${
                  isDone ? '#10b981' : isActive ? '#6366f1' : 'rgba(255,255,255,0.08)'
                }`,
                transition: 'all 0.3s',
              }}>
                {isDone ? (
                  <CheckCircle size={13} style={{ color: '#10b981' }} />
                ) : (
                  <s.icon
                    size={12}
                    style={{
                      color: isActive ? '#a5b4fc' : '#475569',
                      animation: isActive ? 'spin 2s linear infinite' : 'none',
                    }}
                  />
                )}
              </div>
              <span style={{
                fontSize: 13,
                color: isDone ? '#10b981' : isActive ? '#f1f5f9' : '#475569',
                fontWeight: isActive ? 500 : 400,
                transition: 'color 0.3s',
              }}>
                {s.label}
              </span>
              {isActive && (
                <motion.span
                  initial={{ opacity: 0 }}
                  animate={{ opacity: [0.5, 1, 0.5] }}
                  transition={{ duration: 1.5, repeat: Infinity }}
                  style={{ fontSize: 11, color: '#6366f1', marginLeft: 'auto' }}
                >
                  {message}
                </motion.span>
              )}
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}

'use client';
// ============================================================
// useConversionPipeline — orchestrates the full fetch+parse flow
// Drives UI state: detecting → fetching → parsing → rendering → done
// ============================================================

import { useCallback, useState } from 'react';
import { useAppStore } from '@/lib/store';
import { detectProvider } from '@/utils/detect-provider';
import { FetchChatResponse } from '@/types';
import { useRouter } from 'next/navigation';
import toast from 'react-hot-toast';

export interface ConversionOptions {
  url?: string;
  rawHtml?: string;
  providerHint?: string;
}

export function useConversionPipeline() {
  const router = useRouter();
  const { setProcessingState, setChatData, reset } = useAppStore();
  const [isCorsBlocked, setIsCorsBlocked] = useState(false);

  const convert = useCallback(
    async ({ url, rawHtml, providerHint }: ConversionOptions) => {
      reset();
      setIsCorsBlocked(false);

      // Step 1: Detect provider
      setProcessingState({ step: 'detecting', progress: 10, message: 'Detecting provider…' });
      await sleep(300);

      const provider = url ? detectProvider(url) : (providerHint as ReturnType<typeof detectProvider>) || 'unknown';

      // Step 2: Fetch
      setProcessingState({ step: 'fetching', progress: 30, message: 'Fetching conversation…' });

      let data: FetchChatResponse;
      try {
        const res = await fetch('/api/fetch-chat', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ url, rawHtml, provider: providerHint || provider }),
        });

        data = await res.json();
      } catch {
        setProcessingState({
          step: 'error',
          progress: 0,
          message: 'Network error',
          error: 'Failed to connect to the server. Please check your internet connection.',
        });
        toast.error('Network error. Please try again.');
        return;
      }

      // Handle CORS block → suggest manual paste
      if (data.isCorsBlocked) {
        setIsCorsBlocked(true);
        setProcessingState({
          step: 'error',
          progress: 0,
          message: 'Blocked',
          error: data.error || 'Page could not be fetched directly.',
        });
        toast.error('Could not fetch page directly. Use "Paste HTML" instead.', {
          duration: 5000,
        });
        return;
      }

      if (!data.success || !data.data) {
        setProcessingState({
          step: 'error',
          progress: 0,
          message: 'Extraction failed',
          error: data.error || 'Failed to extract conversation.',
        });
        toast.error(data.error || 'Extraction failed.');
        return;
      }

      // Step 3: Parse (already done server-side, just animate)
      setProcessingState({ step: 'parsing', progress: 60, message: 'Parsing messages…' });
      await sleep(400);

      // Step 4: Render
      setProcessingState({ step: 'rendering', progress: 85, message: 'Preparing preview…' });
      await sleep(300);

      // Step 5: Done
      setChatData(data.data);
      setProcessingState({
        step: 'done',
        progress: 100,
        message: `Extracted ${data.data.totalMessages} messages`,
      });

      toast.success(`Loaded ${data.data.totalMessages} messages from ${data.data.title}`);

      // Navigate to preview page
      router.push(`/preview/${data.data.id}`);
    },
    [reset, setProcessingState, setChatData, router]
  );

  return { convert, isCorsBlocked };
}

function sleep(ms: number) {
  return new Promise((r) => setTimeout(r, ms));
}

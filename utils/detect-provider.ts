// ============================================================
// Provider Detection — matches shared link URL to AI provider
// ============================================================

import { Provider } from '@/types';

interface ProviderPattern {
  provider: Provider;
  patterns: RegExp[];
}

const PROVIDER_PATTERNS: ProviderPattern[] = [
  {
    provider: 'chatgpt',
    patterns: [
      /chat\.openai\.com\/share\//i,
      /chatgpt\.com\/share\//i,
    ],
  },
  {
    provider: 'claude',
    patterns: [
      /claude\.ai\/share\//i,
      /claude\.ai\/chat\//i,
    ],
  },
  {
    provider: 'gemini',
    patterns: [
      /gemini\.google\.com\/share\//i,
      /g\.co\/gemini\/share\//i,
      /gemini\.google\.com\/app\//i,
      /aistudio\.google\.com\/prompts\//i,
    ],
  },
];

/**
 * Detect which AI provider a shared link belongs to.
 * Returns 'unknown' if no pattern matches.
 */
export function detectProvider(url: string): Provider {
  for (const { provider, patterns } of PROVIDER_PATTERNS) {
    if (patterns.some((p) => p.test(url))) {
      return provider;
    }
  }
  return 'unknown';
}

/**
 * Validate that a URL is a well-formed shared chat link.
 */
export function isValidChatUrl(url: string): boolean {
  try {
    const parsed = new URL(url);
    if (!['http:', 'https:'].includes(parsed.protocol)) return false;
    return detectProvider(url) !== 'unknown';
  } catch {
    return false;
  }
}

/**
 * Returns a human-readable label for the provider.
 */
export function getProviderLabel(provider: Provider): string {
  const labels: Record<Provider, string> = {
    chatgpt: 'ChatGPT',
    claude: 'Claude',
    gemini: 'Gemini',
    unknown: 'Unknown',
  };
  return labels[provider];
}

/**
 * Returns the brand color for each provider.
 */
export function getProviderColor(provider: Provider): string {
  const colors: Record<Provider, string> = {
    chatgpt: '#10a37f',
    claude: '#d97706',
    gemini: '#4285f4',
    unknown: '#6b7280',
  };
  return colors[provider];
}

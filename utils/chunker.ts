// ============================================================
// Chat Chunker — splits large conversations into manageable pieces
// Token optimization: process chunks independently, merge results
// ============================================================

import { Message, ChatChunk } from '@/types';

const DEFAULT_CHUNK_SIZE = 20; // messages per chunk

/**
 * Split a flat message array into ordered chunks.
 * Each chunk carries its index and the total chunk count
 * so consumers can track progress.
 */
export function chunkMessages(
  messages: Message[],
  chunkSize: number = DEFAULT_CHUNK_SIZE
): ChatChunk[] {
  if (messages.length === 0) return [];

  const chunks: ChatChunk[] = [];
  const totalChunks = Math.ceil(messages.length / chunkSize);

  for (let i = 0; i < totalChunks; i++) {
    const start = i * chunkSize;
    const end = Math.min(start + chunkSize, messages.length);
    chunks.push({
      chunkIndex: i,
      totalChunks,
      messages: messages.slice(start, end),
    });
  }

  return chunks;
}

/**
 * Merge processed chunks back into a flat message array,
 * preserving original order.
 */
export function mergeChunks(chunks: ChatChunk[]): Message[] {
  return chunks
    .sort((a, b) => a.chunkIndex - b.chunkIndex)
    .flatMap((c) => c.messages);
}

/**
 * Estimate the token count of a string.
 * Approximation: 1 token ≈ 4 characters (OpenAI guideline).
 */
export function estimateTokens(text: string): number {
  return Math.ceil(text.length / 4);
}

/**
 * Estimate total tokens for a full conversation.
 * Used to decide whether chunking is necessary.
 */
export function estimateChatTokens(messages: Message[]): number {
  return messages.reduce(
    (acc, msg) => acc + estimateTokens(msg.content),
    0
  );
}

/**
 * Determine whether a conversation is large enough to chunk.
 * Threshold: > 50 messages OR > 50k estimated tokens.
 */
export function shouldChunk(messages: Message[]): boolean {
  return messages.length > 50 || estimateChatTokens(messages) > 50_000;
}

/**
 * Create a compact summary string for a chunk (for AI summarization).
 * Strips HTML, truncates long messages — minimizes tokens sent to AI.
 */
export function compressChunkForAI(
  chunk: ChatChunk,
  maxCharsPerMessage: number = 500
): string {
  return chunk.messages
    .map((msg) => {
      const role = msg.role === 'user' ? 'Human' : 'AI';
      const text = msg.content
        .replace(/<[^>]+>/g, '')        // strip HTML
        .replace(/\s+/g, ' ')           // collapse whitespace
        .trim()
        .slice(0, maxCharsPerMessage);
      return `[${role}]: ${text}`;
    })
    .join('\n\n');
}

// ============================================================
// API Route: POST /api/export-markdown
// ============================================================

import { NextRequest, NextResponse } from 'next/server';
import { exportToMarkdown } from '@/services/export/markdown';
import { ExportMarkdownRequest } from '@/types';
import { toSafeFilename } from '@/lib/utils';

export async function POST(req: NextRequest): Promise<NextResponse> {
  try {
    const body: ExportMarkdownRequest = await req.json();

    if (!body.chatData) {
      return NextResponse.json({ error: 'chatData is required.' }, { status: 400 });
    }

    const markdown = exportToMarkdown(body.chatData, body.mode, body.selectedMessageIds);
    const filename = toSafeFilename(body.chatData.title || 'conversation') + '.md';

    return new NextResponse(markdown, {
      status: 200,
      headers: {
        'Content-Type': 'text/markdown; charset=utf-8',
        'Content-Disposition': `attachment; filename="${filename}"`,
        'Cache-Control': 'no-store',
      },
    });
  } catch (err) {
    console.error('[export-markdown] Error:', err);
    return NextResponse.json({ error: 'Markdown export failed.' }, { status: 500 });
  }
}

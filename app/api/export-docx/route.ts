// ============================================================
// API Route: POST /api/export-docx
// ============================================================

import { NextRequest, NextResponse } from 'next/server';
import { exportToDocx } from '@/services/export/docx';
import { ExportDocxRequest } from '@/types';
import { toSafeFilename } from '@/lib/utils';

export const maxDuration = 30;
export const dynamic = 'force-dynamic';

export async function POST(req: NextRequest): Promise<NextResponse> {
  try {
    const body: ExportDocxRequest = await req.json();

    if (!body.chatData) {
      return NextResponse.json({ error: 'chatData is required.' }, { status: 400 });
    }

    const buffer = await exportToDocx(body.chatData, body.mode, body.selectedMessageIds);
    const filename = toSafeFilename(body.chatData.title || 'conversation') + '.docx';

    // Convert Node Buffer to Uint8Array for a binary response body
    const uint8 = Uint8Array.from(buffer);

    return new NextResponse(uint8, {
      status: 200,
      headers: {
        'Content-Type': 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
        'Content-Disposition': `attachment; filename="${filename}"`,
        'Content-Length': buffer.length.toString(),
        'Cache-Control': 'no-store',
      },
    });
  } catch (err) {
    console.error('[export-docx] Error:', err);
    return NextResponse.json({ error: 'DOCX export failed.' }, { status: 500 });
  }
}

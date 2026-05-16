// ============================================================
// API Route: POST /api/export-pdf
// Generates a PDF from ChatData using Puppeteer.
// ============================================================

import { NextRequest, NextResponse } from 'next/server';
import { generatePdf } from '@/services/pdf/generator';
import { ExportPdfRequest } from '@/types';
import { toSafeFilename } from '@/lib/utils';

export const maxDuration = 60; // Vercel max timeout (seconds)
export const dynamic = 'force-dynamic';

export async function POST(req: NextRequest): Promise<NextResponse> {
  try {
    const body: ExportPdfRequest = await req.json();

    if (!body.chatData || !body.chatData.messages) {
      return NextResponse.json({ error: 'Invalid request: chatData is required.' }, { status: 400 });
    }

    // Generate PDF buffer
    const pdfBuffer = await generatePdf(body);

    const filename = toSafeFilename(body.chatData.title || 'conversation') + '.pdf';

    const uint8 = Uint8Array.from(pdfBuffer);

    return new NextResponse(uint8, {
      status: 200,
      headers: {
        'Content-Type': 'application/pdf',
        'Content-Disposition': `attachment; filename="${filename}"`,
        'Content-Length': pdfBuffer.length.toString(),
        'Cache-Control': 'no-store',
      },
    });
  } catch (err) {
    console.error('[export-pdf] Error:', err);
    const message = err instanceof Error ? err.message : 'PDF generation failed';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

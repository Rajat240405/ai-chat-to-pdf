// ============================================================
// PDF Generator — Puppeteer-based PDF rendering engine
// Uses full headless Chrome locally, @sparticuz/chromium on Vercel.
// ============================================================

import { ChatData, ExportMode, ExportPdfRequest, PageSize, PdfSettings } from '@/types';
import { buildPdfTemplate } from './template';

// Page dimensions in mm
const PAGE_SIZES: Record<PageSize, { width: string; height: string }> = {
  A4: { width: '210mm', height: '297mm' },
  Letter: { width: '215.9mm', height: '279.4mm' },
  Legal: { width: '215.9mm', height: '355.6mm' },
};

// Margin sizes in mm
const MARGINS = {
  narrow: { top: '12mm', right: '12mm', bottom: '20mm', left: '12mm' },
  normal: { top: '20mm', right: '20mm', bottom: '28mm', left: '20mm' },
  wide: { top: '25mm', right: '30mm', bottom: '32mm', left: '30mm' },
};

/**
 * Generate a PDF buffer from a ChatData object.
 * Dynamically imports Puppeteer to avoid breaking client builds.
 */
export async function generatePdf(request: ExportPdfRequest): Promise<Buffer> {
  const {
    chatData,
    mode,
    theme,
    pageSize,
    fontSize,
    selectedMessageIds,
    includeTimestamps,
    includeToc,
  } = request;

  const settings: PdfSettings = {
    theme,
    pageSize,
    fontSize,
    includeTimestamps,
    includeToc,
    margins: 'normal',
  };

  // Build the HTML template
  const html = buildPdfTemplate(chatData, settings, mode, selectedMessageIds);

  // Launch Puppeteer and render PDF
  const browser = await launchBrowser();

  try {
    const page = await browser.newPage();

    // Set content and wait for fonts + highlight.js to load
    await page.setContent(html, { waitUntil: 'load', timeout: 30_000 });

    // Give extra time for syntax highlighting rendering
    await new Promise(resolve => setTimeout(resolve, 500));

    const size = PAGE_SIZES[pageSize];
    const margin = MARGINS['normal'];

    const pdfBuffer = await page.pdf({
      format: pageSize === 'A4' ? 'A4' : pageSize === 'Letter' ? 'Letter' : 'Legal',
      printBackground: true,
      displayHeaderFooter: false, // we use our own fixed footer in HTML
      margin,
    });

    return Buffer.from(pdfBuffer);
  } finally {
    await browser.close();
  }
}

/**
 * Launch a Puppeteer browser.
 * Detects environment: Vercel/Lambda uses @sparticuz/chromium,
 * local dev uses the bundled Chromium from puppeteer.
 */
async function launchBrowser() {
  const isVercel =
    process.env.VERCEL === '1' || process.env.AWS_LAMBDA_FUNCTION_NAME;

  if (isVercel) {
    // Serverless-compatible Chromium
    const chromium = await import('@sparticuz/chromium-min');
    const puppeteer = await import('puppeteer-core');

    return puppeteer.default.launch({
      args: chromium.default.args,
      defaultViewport: (chromium.default as any).defaultViewport,
      executablePath: await chromium.default.executablePath(
        process.env.CHROMIUM_PATH || undefined
      ),
      headless: (chromium.default as any).headless,
    });
  } else {
    // Local development: use full puppeteer with bundled Chrome
    const puppeteer = await import('puppeteer');
    return puppeteer.default.launch({
      headless: true,
      args: [
        '--no-sandbox',
        '--disable-setuid-sandbox',
        '--disable-dev-shm-usage',
        '--disable-gpu',
      ],
    });
  }
}

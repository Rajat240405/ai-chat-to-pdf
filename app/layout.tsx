import type { Metadata } from 'next';
import './globals.css';
import { Toaster } from 'react-hot-toast';

export const metadata: Metadata = {
  title: 'Chat-to-PDF — Convert AI Conversations to Beautiful PDFs',
  description:
    'Instantly convert ChatGPT, Claude, and Gemini shared conversations into professionally formatted PDFs, Markdown, and Word documents. No AI token waste — pure local parsing.',
  keywords: ['ChatGPT to PDF', 'Claude to PDF', 'Gemini to PDF', 'AI chat export', 'conversation PDF'],
  openGraph: {
    title: 'Chat-to-PDF',
    description: 'Convert AI chat conversations to beautiful PDFs in seconds.',
    type: 'website',
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <link rel="icon" href="/favicon.ico" />
      </head>
      <body>
        <div className="mesh-bg" aria-hidden="true" />
        {children}
        <Toaster
          position="bottom-right"
          toastOptions={{
            style: {
              background: '#1a1a24',
              color: '#f1f5f9',
              border: '1px solid rgba(255,255,255,0.08)',
              borderRadius: '10px',
              fontSize: '14px',
            },
            success: {
              iconTheme: { primary: '#10b981', secondary: '#fff' },
            },
            error: {
              iconTheme: { primary: '#ef4444', secondary: '#fff' },
            },
          }}
        />
      </body>
    </html>
  );
}

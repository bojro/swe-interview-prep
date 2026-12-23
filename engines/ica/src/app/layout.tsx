import type { Metadata } from 'next';
import './globals.css';

// Kit change: upstream loads Plus Jakarta Sans and JetBrains Mono through next/font/google,
// which downloads them from Google when the app is built or first served. The kit uses the
// fonts already on the computer (see --font-plus-jakarta and --font-jetbrains in globals.css),
// so starting the engine fetches nothing.

export const metadata: Metadata = {
  title: {
    default: 'Open Gauntlet',
    template: '%s — Open Gauntlet',
  },
  description: 'Practice for multi-level progressive coding assessments (CodeSignal ICF, CoderPad) used by Anthropic, Ramp, Coinbase, and Dropbox. One evolving system, four levels, 90 minutes.',
  keywords: ['CodeSignal ICF', 'progressive coding assessment', 'multi-level OA', 'coding interview practice', 'Anthropic interview', 'Ramp interview', 'CoderPad practice'],
  icons: {
    icon: '/favicon.svg',
  },
  openGraph: {
    title: 'Open Gauntlet',
    description: 'Practice for multi-level progressive coding assessments used by Anthropic, Ramp, Coinbase, and Dropbox.',
    type: 'website',
    siteName: 'Open Gauntlet',
  },
  twitter: {
    card: 'summary',
    title: 'Open Gauntlet',
    description: 'Practice for multi-level progressive coding assessments used by Anthropic, Ramp, Coinbase, and Dropbox.',
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark h-full">
      <body className="min-h-full bg-background text-foreground antialiased">
        {children}
      </body>
    </html>
  );
}

import type { Metadata, Viewport } from 'next';
import { Plus_Jakarta_Sans } from 'next/font/google';
import './globals.css';
import { Providers } from './providers';

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700', '800'],
  variable: '--font-plus-jakarta',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'Agronexa — Shop • Share • Earn',
  description:
    'Customer-to-agent referral commerce platform for certified Indian agricultural products. Shop seeds, fertilizers, tools, share with farmers, and earn multi-level commissions.',
};

export const viewport: Viewport = {
  themeColor: '#1B7A38',
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={plusJakarta.variable}>
      <body className="font-sans antialiased bg-canvas text-ink-900 min-h-dvh-screen overflow-x-hidden selection:bg-primary-100 selection:text-primary-900">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}

import type { Metadata, Viewport } from 'next';
import 'leaflet/dist/leaflet.css';
import './globals.css';
import { Toaster } from '@/components/ui/toaster';
import Header from '@/components/layout/header';
import Footer from '@/components/layout/footer';
import { RiceOsProvider } from '@/context/rice-os-context';

export const metadata: Metadata = {
  title: 'RICE — The Operating System for Indian Agriculture',
  description:
    'RICE turns live satellite, weather, and mandi data into profitable field decisions, micro-storage, and instant B2B payouts for smallholders.',
  manifest: '/manifest.json',
  icons: {
    icon: [
      { url: '/favicon.ico?v=3', sizes: 'any' },
      { url: '/icon-192.png?v=3', type: 'image/png', sizes: '192x192' },
    ],
    shortcut: '/favicon.ico?v=3',
    apple: '/icon-192.png?v=3',
  },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: '#0F5132',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="min-h-screen flex flex-col bg-white text-slate-900 selection:bg-emerald-900/10 selection:text-emerald-900">
        <RiceOsProvider>
          <Header />
          <main className="flex-grow">{children}</main>
          <Footer />
          <Toaster />
        </RiceOsProvider>
      </body>
    </html>
  );
}

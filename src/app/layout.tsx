import type { Metadata, Viewport } from 'next';
import {
  Bricolage_Grotesque,
  Instrument_Serif,
  JetBrains_Mono,
  Noto_Sans_Devanagari,
  Noto_Sans_Kannada,
  Noto_Sans_Tamil,
  Noto_Sans_Telugu,
  Plus_Jakarta_Sans,
} from 'next/font/google';
import 'leaflet/dist/leaflet.css';
import './globals.css';

const plusJakartaFont = Plus_Jakarta_Sans({
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-sans',
});
const bricolageFont = Bricolage_Grotesque({
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-display',
});
const instrumentSerifFont = Instrument_Serif({
  weight: '400',
  style: ['normal', 'italic'],
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-serif',
});
const jetbrainsFont = JetBrains_Mono({
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-mono',
});
const notoTeluguFont = Noto_Sans_Telugu({
  subsets: ['telugu', 'latin'],
  display: 'swap',
  variable: '--font-telugu',
});
const notoDevanagariFont = Noto_Sans_Devanagari({
  subsets: ['devanagari', 'latin'],
  display: 'swap',
  variable: '--font-devanagari',
});
const notoTamilFont = Noto_Sans_Tamil({
  subsets: ['tamil', 'latin'],
  display: 'swap',
  variable: '--font-tamil',
});
const notoKannadaFont = Noto_Sans_Kannada({
  subsets: ['kannada', 'latin'],
  display: 'swap',
  variable: '--font-kannada',
});
import { Toaster } from '@/components/ui/toaster';
import Header from '@/components/layout/header';
import Footer from '@/components/layout/footer';
import PwaRegister from '@/components/layout/pwa-register';
import RiceAiNavigator from '@/components/layout/rice-ai-navigator';
import { RiceOsProvider } from '@/context/rice-os-context';

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'https://rice24.vercel.app';

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: 'RICE Bharat — The Operating System for Indian Agriculture',
  description:
    'RICE turns live satellite, weather, soil, and pan-India AGMARKNET mandi data into clear field decisions, 10 km solar micro-cold storage, and direct B2B payouts across English, Telugu, Hindi, Tamil & Kannada.',
  keywords: [
    'RICE Bharat',
    'Indian Agriculture Operating System',
    'AGMARKNET live mandi prices',
    'Palamaner Chittoor AgriTech',
    'FPO cold chain WHR credit',
    'Telugu farming advisory',
    'Precision irrigation ET0',
  ],
  manifest: '/manifest.json',
  alternates: {
    canonical: '/',
  },
  openGraph: {
    type: 'website',
    locale: 'en_IN',
    url: SITE_URL,
    siteName: 'RICE Bharat',
    title: 'RICE Bharat — The Operating System for Indian Agriculture',
    description:
      'Live all-crop Indian mandi routing, satellite ET0 irrigation, micro-cold storage & Digital Farm Passport in 5 Indian languages.',
    images: [
      {
        url: '/images/hero-field.jpg',
        width: 1200,
        height: 630,
        alt: 'RICE Bharat smallholder precision agriculture field operations',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'RICE Bharat — The Operating System for Indian Agriculture',
    description:
      'Uniting pan-India AGMARKNET prices, NASA/Open-Meteo agronomy, micro-cold storage, and T+0 B2B procurement.',
    images: ['/images/hero-field.jpg'],
  },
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

const STRUCTURED_DATA = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'Organization',
      name: 'RICE Bharat',
      alternateName: 'Revolution In Cultivating Excellence',
      description:
        'Full-stack Agritech, B2B FPO Operating System, and Open Agricultural MCP Infrastructure uniting live satellite/soil/weather telemetry, 10 km solar micro cold-chain, anti-glut game-theoretic crop coordination, and T+0 UPI procurement across India.',
      url: SITE_URL,
      email: 'rice140624@gmail.com',
      telephone: '+91-90308-22369',
      address: {
        '@type': 'PostalAddress',
        addressLocality: 'Palamaner',
        addressRegion: 'Andhra Pradesh',
        addressCountry: 'IN',
      },
      founders: [
        { '@type': 'Person', name: 'V C Premchand Yadav', jobTitle: 'Founder & CEO' },
        { '@type': 'Person', name: 'P R Kiran Kumar Reddy', jobTitle: 'Co-Founder & COO' },
        { '@type': 'Person', name: 'Kurapati SriHarshaVardhan', jobTitle: 'Co-Founder' },
      ],
    },
    {
      '@type': 'SoftwareApplication',
      name: 'RICE Agri-OS',
      applicationCategory: 'BusinessApplication',
      operatingSystem: 'Web',
      description:
        'RICE turns live satellite, weather, soil, and pan-India AGMARKNET mandi data into profitable field decisions, micro cold-storage, and direct B2B payouts in English, Telugu, Hindi, Tamil & Kannada.',
      inLanguage: ['en', 'te', 'hi', 'ta', 'kn'],
      offers: {
        '@type': 'Offer',
        price: '0',
        priceCurrency: 'INR',
        description: '50-farm FPO district pilot onboarding across Andhra Pradesh, Telangana, and pan-India',
      },
    },
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${plusJakartaFont.variable} ${bricolageFont.variable} ${instrumentSerifFont.variable} ${jetbrainsFont.variable} ${notoTeluguFont.variable} ${notoDevanagariFont.variable} ${notoTamilFont.variable} ${notoKannadaFont.variable}`}
    >
      <head>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(STRUCTURED_DATA) }}
        />
      </head>
      <body className="min-h-screen flex flex-col bg-white text-slate-900 font-sans antialiased selection:bg-emerald-900/10 selection:text-emerald-900">
        <RiceOsProvider>
          <a href="#main-content" className="skip-to-content">
            Skip to main content
          </a>
          <Header />
          <main id="main-content" className="flex-grow">
            {children}
          </main>
          <Footer />
          <RiceAiNavigator />
          <PwaRegister />
          <Toaster />
        </RiceOsProvider>
      </body>
    </html>
  );
}

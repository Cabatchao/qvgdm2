import './globals.css';
import './motion.css';
import '@/components/zio/fonts.css';
import '@/components/zio/approved.css';
import '@/components/zio/integration.css';
import type { Metadata } from 'next';
import { zioCopy } from '@/data/zioCopy';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: zioCopy.title,
  description: zioCopy.description,
  applicationName: 'Pizza Zio Franchise',
  robots: { index: false, follow: false },
  openGraph: {
    title: zioCopy.title,
    description: zioCopy.description,
    locale: 'fr_FR',
    type: 'website',
    siteName: 'Pizza Zio Franchise',
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return <html lang="fr"><body>{children}</body></html>;
}


import ZioHome from '@/components/zio/ZioHome';
import { headers } from 'next/headers';
import type { Metadata } from 'next';
import { publicSearchOrigin } from '@/lib/launchSeo';
import { getLeadConfig, isLeadIntakeReady } from '@/lib/leadConfig';

export const dynamic = 'force-dynamic';

export async function generateMetadata(): Promise<Metadata> {
  const origin = publicSearchOrigin(getLeadConfig()?.origin, (await headers()).get('host'),
    process.env.LEAD_INDEXING_ENABLED, process.env.VERCEL_ENV);
  if (!origin) return { robots: { index: false, follow: false } };
  return { robots: { index: true, follow: true }, alternates: { canonical: origin + '/' } };
}

export default function Page() {
  return <ZioHome available={isLeadIntakeReady()} />;
}

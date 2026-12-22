import type { Metadata } from 'next';
import { cookies } from 'next/headers';
import { FOUNDER_COOKIE_NAME, verifyFounderToken } from '@/lib/founder-auth';
import { FounderGameTheoryStudio } from '@/components/sections/founder-game-theory-studio';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Internal Systems Console',
  robots: {
    index: false,
    follow: false,
    nocache: true,
  },
};

export default async function FounderLabPage() {
  const cookieStore = await cookies();
  const token = cookieStore.get(FOUNDER_COOKIE_NAME)?.value;
  const initialAuthenticated = verifyFounderToken(token);

  return <FounderGameTheoryStudio initialAuthenticated={initialAuthenticated} />;
}

import type { Metadata } from 'next';
import { Session } from '@/components/review/Session';

export const metadata: Metadata = { title: 'Today' };
export default function TodayPage() {
  return <Session />;
}

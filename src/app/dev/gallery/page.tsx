import type { Metadata } from 'next';
import { Gallery } from './Gallery';

export const metadata: Metadata = { title: 'Style gallery', robots: { index: false } };
export default function GalleryPage() {
  return <Gallery />;
}

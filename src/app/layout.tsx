import type { Metadata, Viewport } from 'next';
import type { ReactNode } from 'react';
import '@/styles/app.css';
import { themeBootScript } from '@/design/theme';
import { ProgressProvider } from '@/lib/progress/context';
import { Shell } from '@/components/Shell';
import { PlaceCanvas } from '@/places/PlaceCanvas';
import { SceneCanvas } from '@/scene/SceneCanvas';
import { ServiceWorker } from '@/components/ServiceWorker';

export const metadata: Metadata = {
  title: { default: 'Explainimate — interview prep that sticks', template: '%s · Explainimate' },
  description: 'Learn data & software interview concepts through long-form animated visual lessons, active recall and spaced repetition.',
  applicationName: 'Explainimate',
  appleWebApp: { capable: true, title: 'Explainimate', statusBarStyle: 'black-translucent' },
  formatDetection: { telephone: false },
  icons: { icon: [{ url: '/icons/icon.svg', type: 'image/svg+xml' }, { url: '/icons/icon-192.png', sizes: '192x192', type: 'image/png' }], apple: [{ url: '/icons/apple-touch-icon.png', sizes: '180x180' }] },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
  themeColor: [
    { media: '(prefers-color-scheme: dark)', color: '#0a0a0b' },
    { media: '(prefers-color-scheme: light)', color: '#f7f6f2' },
  ],
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" data-theme="dark" data-motion="on" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeBootScript }} />
      </head>
      <body>
        <SceneCanvas />
        <ProgressProvider>
          <PlaceCanvas />
          <Shell>{children}</Shell>
        </ProgressProvider>
        <ServiceWorker />
      </body>
    </html>
  );
}

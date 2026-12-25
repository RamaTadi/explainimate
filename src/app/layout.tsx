import type { Metadata, Viewport } from 'next';
import type { ReactNode } from 'react';
import { BRAND_NAME, BRAND_TAGLINE } from '@/lib/brand';
import '@/styles/app.css';
import '@/styles/motion.css';
import { themeBootScript } from '@/design/theme';
import { ProgressProvider } from '@/lib/progress/context';
import { Shell } from '@/components/Shell';
import { SceneCanvas } from '@/scene/SceneCanvas';
import { ServiceWorker } from '@/components/ServiceWorker';
import { PressTilt } from '@/components/PressTilt';
import { SpeedInsights } from '@vercel/speed-insights/next';

export const metadata: Metadata = {
  title: { default: `${BRAND_NAME} — ${BRAND_TAGLINE}`, template: `%s · ${BRAND_NAME}` },
  description: 'Learn data & software interview concepts through long-form animated visual lessons, active recall and spaced repetition.',
  applicationName: BRAND_NAME,
  appleWebApp: { capable: true, title: BRAND_NAME, statusBarStyle: 'black-translucent' },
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
        <ProgressProvider>
          <SceneCanvas />
          <Shell>{children}</Shell>
        </ProgressProvider>
        <ServiceWorker />
        <PressTilt />
        <SpeedInsights />
      </body>
    </html>
  );
}

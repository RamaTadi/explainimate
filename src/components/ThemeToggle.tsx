'use client';
import { useEffect, useState } from 'react';
import { useProgress } from '@/lib/progress/context';
import { IconMoon, IconSun } from './icons';

export function ThemeToggle() {
  const { saveSettings } = useProgress();
  const [theme, setTheme] = useState<'dark' | 'light'>('dark');
  useEffect(() => {
    const read = () => setTheme(document.documentElement.getAttribute('data-theme') === 'light' ? 'light' : 'dark');
    read();
    const mo = new MutationObserver(read);
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
    return () => mo.disconnect();
  }, []);
  const next = theme === 'dark' ? 'light' : 'dark';
  return (
    <button className="btn btn-icon btn-ghost" onClick={() => void saveSettings({ theme: next })} aria-label={`Switch to ${next} theme`} title={`Switch to ${next} theme`}>
      {theme === 'dark' ? <IconSun /> : <IconMoon />}
    </button>
  );
}

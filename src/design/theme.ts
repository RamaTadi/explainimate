export type ThemePref = 'system' | 'dark' | 'light';
export const THEME_KEY = 'xm-theme';
export const MOTION_KEY = 'xm-motion';

/** Inline script run before first paint to avoid a theme flash. */
export const themeBootScript = `(function(){try{var p=localStorage.getItem('${THEME_KEY}')||'dark';var t=p==='system'?(matchMedia('(prefers-color-scheme: light)').matches?'light':'dark'):p;document.documentElement.setAttribute('data-theme',t);}catch(e){document.documentElement.setAttribute('data-theme','dark');}try{var m=localStorage.getItem('${MOTION_KEY}');if(m!=='on'&&m!=='off')m=matchMedia('(prefers-reduced-motion: reduce)').matches?'off':'on';document.documentElement.setAttribute('data-motion',m);}catch(e){}})();`;

/** Background and 3D effects on or off. Starts from the system's reduced-motion setting. */
export function applyMotion(on: boolean): void {
  try {
    localStorage.setItem(MOTION_KEY, on ? 'on' : 'off');
  } catch {
    /* storage unavailable */
  }
  document.documentElement.setAttribute('data-motion', on ? 'on' : 'off');
}

export function applyTheme(pref: ThemePref): void {
  try {
    localStorage.setItem(THEME_KEY, pref);
  } catch {
    /* storage unavailable */
  }
  const resolved =
    pref === 'system' ? (matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark') : pref;
  document.documentElement.setAttribute('data-theme', resolved);
}

export function readThemePref(): ThemePref {
  try {
    const v = localStorage.getItem(THEME_KEY);
    if (v === 'system' || v === 'dark' || v === 'light') return v;
  } catch {
    /* ignore */
  }
  return 'dark';
}

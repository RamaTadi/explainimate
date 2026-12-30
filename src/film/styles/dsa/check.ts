import { inkWidth, wrap } from './hand';
import { hasGlyph } from './glyphs';
import type { Cue, SegmentMeta, SegmentScene } from './segment';

/** Limits the monitor and the paper notes can show without clipping. Returns plain-language problems; the stage prints them in development. */
export function checkSegment(meta: SegmentMeta, scene: SegmentScene): string[] {
  const bad: string[] = [];
  const end = meta.duration;
  const glyphs = (s: string, where: string) => { const m = [...new Set([...s].filter((c) => !hasGlyph(c)))]; if (m.length) bad.push(`${where}: the lettering has no ${m.join(' ')}`); };
  const sorted = (name: string, at: number[]) => at.forEach((a, i) => { if (i && a < at[i - 1]!) bad.push(`${name}: ${a} s comes after ${at[i - 1]} s`); });

  if (meta.notes[0]?.at !== 0) bad.push('notes: the first one must be at 0');
  sorted('notes', meta.notes.map((n) => n.at));
  if (meta.notes.some((n) => n.at >= end)) bad.push('notes: one starts after the end');
  glyphs(meta.title + meta.tagline, 'meta');
  if (inkWidth(meta.tagline, 38) > 460) bad.push('meta.tagline is too long for the poster');

  sorted('shots', scene.shots.map((s) => s[0]));
  if (!scene.shots.length) bad.push('shots: at least one is needed');
  scene.program.forEach((p, i) => {
    const at = `${p.file}`;
    if (p.code.length > 14) bad.push(`${at}: ${p.code.length} lines, only 14 fit`);
    p.code.forEach((l, n) => { if (l.length > 36) bad.push(`${at}:${n + 1} has ${l.length} characters, only 36 fit`); });
    if (i && scene.program[i - 1]!.to !== p.from) bad.push(`${at}: from must equal the previous file's to`);
    if (p.to > end) bad.push(`${at}: ends after the segment`);
    sorted(`${at} typing`, p.typing.flatMap((s) => [s.from, s.to]));
    sorted(`${at} steps`, p.steps.map((s) => s.at));
    const typed = (line: number) => p.typing.find((s) => line >= s.a && line <= s.b)?.to ?? Infinity;
    for (const s of p.steps) {
      if (s.at < p.from || s.at >= p.to) bad.push(`${at}: the step at ${s.at} s is outside the file's time`);
      if (s.line > p.code.length || (s.line > 0 && !p.code[s.line - 1]?.trim())) bad.push(`${at}: the step at ${s.at} s runs line ${s.line}, which is empty`);
      else if (s.line > 0 && s.at < typed(s.line)) bad.push(`${at}: the step at ${s.at} s runs line ${s.line} before it is typed`);
      if (p.typing.some((y) => s.at >= y.from && s.at < y.to)) bad.push(`${at}: the step at ${s.at} s is hidden by typing`);
      for (const x of [s.in, s.out]) if (x && x.length > 34) bad.push(`${at}: console text "${x}" is over 34 characters`);
      const w = (s.watch ?? []).reduce((a, [k, v]) => a + Math.max(88, Math.max(k.length * 8.8, v.length * 12.1) + 28) + 9, -9);
      if (w > 420) bad.push(`${at}: the variables at ${s.at} s are too wide`);
    }
  });
  const cues = (name: string, list: Cue[], fits: (s: string) => boolean) => list.forEach(([a, b, s], i) => {
    if (b <= a || b > end) bad.push(`${name}: "${s}" has times ${a}-${b}`);
    if (list[i + 1] && list[i + 1]![0] < b) bad.push(`${name}: "${s}" overlaps the next one`);
    if (a < 4.2) bad.push(`${name}: "${s}" starts under the opening poster (before 4.2 s)`);
    if (!fits(s)) bad.push(`${name}: "${s}" is too long`);
    glyphs(s.replace(/\[[topsr]:|\]/g, ''), name);
  });
  cues('titles', scene.titles, (s) => inkWidth(s, 48) <= 640);
  cues('captions', scene.captions, (s) => wrap(s, 36, 570).every((l) => inkWidth(l, 36) <= 590) && wrap(s, 50, 1130).every((l) => inkWidth(l, 50) <= 1130));
  return bad;
}

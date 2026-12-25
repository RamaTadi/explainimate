'use client';
import { Arrow, Box, CodeBlock, Label, SceneTitle, Travel, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones: the purchase being read accent · the remembered last purchase info · close enough success · too far apart danger
 */

const CODE = 'def returning_users(purchases):\n    last = {}\n    active = set()\n    for day, user in sorted(purchases):\n        if user in last:\n            if (day - last[user]).days <= 7:\n                active.add(user)\n        last[user] = day\n    return sorted(active)';
const USERS = ['Li', 'Mia', 'Omar'];
type P = [number, string];
const INPUT: P[] = [[13, 'Li'], [3, 'Mia'], [1, 'Omar'], [22, 'Mia'], [6, 'Li'], [11, 'Omar'], [18, 'Mia']];
const dx = (d: number) => 155 + (d - 1) * 28.5;
const LANE: Record<string, number> = { Li: 535, Mia: 613, Omar: 691 };
const LX = 850;
const TX = 935;
/** Step → purchases read. */
const READ: Record<number, P[]> = { 2: [[1, 'Omar'], [3, 'Mia'], [6, 'Li']], 3: [[11, 'Omar']], 4: [[13, 'Li']], 5: [[18, 'Mia']], 6: [[22, 'Mia']] };
/** Values of last[user]: [user, day, step written]. */
const LAST: [string, number, number][] = [['Omar', 1, 2], ['Mia', 3, 2], ['Li', 6, 2], ['Omar', 11, 3], ['Li', 13, 4], ['Mia', 18, 5], ['Mia', 22, 6]];
/** Step → [user, earlier day, later day]. */
const GAP: Record<number, [string, number, number]> = { 3: ['Omar', 1, 11], 4: ['Li', 6, 13], 5: ['Mia', 3, 18], 6: ['Mia', 18, 22] };

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const read = READ[s] ?? [];
  const lanes = s >= 1;
  const trap = s === 8;
  const g = GAP[s];
  const days = g ? g[2] - g[1] : 0;
  const near = days <= 7;
  const mem = s >= 2 && !trap;
  const tone = (d: number, u: string): Tone => {
    if (read.some(([a, b]) => a === d && b === u)) return 'accent';
    if (g && g[0] === u && g[1] === d) return 'info';
    if (trap && u === 'Mia') return d === 3 ? 'info' : 'danger';
    if ((s === 7 || s >= 9) && u === 'Mia' && d >= 18) return 'success';
    if ((s === 7 || s >= 9) && u === 'Li') return 'success';
    return 'ink';
  };

  return (
    <>
      <SceneTitle sub="two purchases by the same user, at most 7 days apart">Who bought again within 7 days?</SceneTitle>
      <CodeBlock x={40} y={125} w={720} lineH={31} code={CODE} focus highlight={c.pick<number[]>({ 0: [], 1: [4], 2: [4, 5, 8], 3: [5, 6, 8], 4: [5, 6, 7, 8], 5: [5, 6, 8], 6: [5, 6, 7, 8], 7: [9], 8: [8], 9: [] })} highlightTone={trap ? 'danger' : 'accent'} />

      <Label x={45} y={476} anchor="start" size="sm" tone="muted">{lanes ? 'day in June' : 'purchases: day in June, user'}</Label>
      {USERS.map((u) => (
        <g key={u}>
          <Label x={45} y={LANE[u]!} anchor="start" size="sm" weight={650} show={lanes}>{u}</Label>
          <Arrow from={[128, LANE[u]!]} to={[785, LANE[u]!]} tone="faint" head="none" width="hair" show={lanes} />
          <Box x={LX} y={LANE[u]!} w={70} h={46} dashed tone="faint" fill="none" show={mem} />
        </g>
      ))}
      <Label x={LX} y={476} size="sm" mono tone="info" show={mem}>last</Label>

      {INPUT.map(([d, u], k) => {
        const t = tone(d, u);
        const at = { x: lanes ? dx(d) : 120 + (k % 4) * 175, y: lanes ? LANE[u]! : k < 4 ? 555 : 640, w: lanes ? 50 : 140, h: 46 };
        return (
          <g key={`${d}${u}`}>
            <Box {...at} tone="faint" />
            <Box {...at} mono labelSize="sm" label={lanes ? String(d) : `${d} ${u}`} tone={t} fill={t === 'ink' ? 'surface' : 'soft'} />
          </g>
        );
      })}
      {LAST.map(([u, d, at]) => (
        <Box key={`l${u}${d}`} x={LX} y={LANE[u]!} w={70} h={46} mono labelSize="sm" label={String(d)} tone="info" show={s >= at && mem} delay={s === at ? (at === 2 ? 1.4 + read.findIndex((r) => r[1] === u) * 0.4 : 3) : 0} />
      ))}
      {read.map(([d, u], n) => (
        <Travel key={`t${s}${u}`} path={[[dx(d), LANE[u]!], [LX, LANE[u]!]]} label={String(d)} tone="accent" delay={s === 2 ? 0.5 + n * 0.4 : 2.1} duration={0.9} absorb />
      ))}

      {g && (
        <g key={`g${s}`}>
          <Arrow from={[dx(g[1]) + 25, LANE[g[0]]!]} to={[dx(g[2]) - 25, LANE[g[0]]!]} tone={near ? 'success' : 'danger'} width="bold" head="both" delay={0.4} />
          <Label x={(dx(g[1]) + dx(g[2])) / 2} y={LANE[g[0]]! - 37} size="sm" tone={near ? 'success' : 'danger'} weight={650} delay={0.9}>{`${days} days`}</Label>
        </g>
      )}
      <Arrow from={[dx(3) + 25, LANE.Mia!]} to={[dx(18) - 25, LANE.Mia!]} tone="danger" width="bold" show={trap} delay={0.4} />
      <Label x={dx(10.5)} y={LANE.Mia! - 37} size="sm" tone="danger" weight={650} show={trap} delay={0.8}>from 3: 15 days, then 19</Label>

      <Label x={TX} y={LANE.Li!} size="lg" tone="success" weight={700} show={s >= 4 && !trap} delay={s === 4 ? 1.5 : 0}>✓</Label>
      <Label x={TX} y={LANE.Mia!} size="lg" tone="success" weight={700} show={s >= 6 && !trap} delay={s === 6 ? 1.5 : 0}>✓</Label>
      <Label x={785} y={160} anchor="start" size="sm" mono tone="success" weight={650} show={s === 7 || s >= 9}>{"['Li', 'Mia']"}</Label>
    </>
  );
}

export default defineChapter({
  title: 'Find users who bought again within 7 days',
  steps: [
    { caption: 'Seven purchases in mixed order. Which users have **two purchases at most 7 days apart**?' },
    { caption: 'Sort them by day first. Drawn on one line per user, the question becomes: which neighbours are close together?', duration: 8000 },
    { caption: 'Read them in day order. The dictionary `last` remembers each user\'s most recent purchase. A first purchase has nothing to compare with, so just store it.', duration: 9500 },
    { caption: 'June 11, Omar. The last purchase was June 1, **10 days** earlier. Too far apart. Omar\'s `last` moves to 11.', duration: 8000 },
    {
      caption: 'June 13, Li. The last one was June 6, exactly **7 days** earlier. `<= 7` includes 7, so Li is in.',
      duration: 8000,
      checkpoint: {
        prompt: "Li's last purchase was June 6, and this one is June 13. Does Li count?",
        options: ['Yes, 7 days is still within 7 days', 'No, it must be less than 7 days'],
        answer: 0,
        explanation: 'The gap is exactly 7, and the test is <= 7.',
      },
    },
    { caption: 'June 18, Mia. The gap is **15 days**, so Mia is not in yet. But `last` still moves on, from 3 to 18.', duration: 8000 },
    { caption: 'June 22, Mia. Compared with June 18 the gap is only **4 days**. Now Mia is in.', duration: 7500 },
    { caption: 'The result, sorted by name: **Li and Mia**.', duration: 5000 },
    { caption: 'The trap: keep only the **first** purchase and compare everything with it. For Mia that gives 15 and 19 days, and you miss the pair 18 and 22. Line 8 must run every time.', duration: 11000 },
    { caption: 'In the interview: sort by day, then compare each purchase with the user\'s **previous** one. In sorted order that is always the closest earlier one. Sorting n rows costs O(n log n).' },
  ],
  Scene,
});

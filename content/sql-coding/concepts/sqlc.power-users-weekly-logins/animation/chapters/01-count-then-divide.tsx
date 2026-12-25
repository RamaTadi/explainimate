'use client';
import { Box, CodeBlock, Label, SceneTitle, Travel, defineChapter, useLessonClock, type Point, type Tone } from '@/lesson';

// Roles: info = one login, accent = the number being computed, success = kept, danger = wrong or dropped.
const QUERY = `SELECT c.name, COUNT(*) / 4.0 AS per_week
FROM clients c
JOIN logins l ON l.client_id = c.client_id
WHERE l.login_date >= '2026-03-02'
  AND l.login_date <  '2026-03-30'
GROUP BY c.client_id, c.name
HAVING COUNT(*) / 4.0 > 5;`;
const FIRST_TRY = `SELECT client_id, AVG(n)
FROM (SELECT client_id, COUNT(*) AS n,
        date_trunc('week', login_date) AS wk
      FROM logins GROUP BY client_id, wk) AS weekly
GROUP BY client_id;`;

const CLIENTS = [
  { name: 'Acme', weeks: [6, 7, 5, 6], total: 24, avg: '6.0' },
  { name: 'Bolt', weeks: [9, 0, 0, 7], total: 16, avg: '4.0' },
  { name: 'Cora', weeks: [3, 4, 2, 3], total: 12, avg: '3.0' },
] as const;
const rowY = (r: number) => 465 + r * 88;
const weekX = (w: number) => 195 + w * 130;
const TOTAL_X = 745;
const AVG_X = 900;
const dot = (r: number, w: number, k: number): Point => [weekX(w) - 40 + (k % 5) * 20, rowY(r) - 10 + Math.floor(k / 5) * 20];
const TO_TOTAL: Point[][][] = CLIENTS.map((_, r) => [0, 1, 2, 3].map((w) => [[weekX(w), rowY(r)], [TOTAL_X, rowY(r)]]));
const TO_AVG: Point[][] = CLIENTS.map((_, r) => [[TOTAL_X, rowY(r)], [AVG_X, rowY(r)]]);

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const trap = s === 5;
  const rowOpacity = (r: number) => (trap && r !== 1 ? 0.25 : s === 6 && r > 0 ? 0.3 : 1);
  const verdict = (r: number): Tone => (s === 4 || s === 6 ? (r === 0 ? 'success' : 'danger') : 'accent');
  return (
    <>
      <SceneTitle>More than 5 logins per week on average</SceneTitle>
      <CodeBlock x={40} y={88} w={690} lineH={33} lang="sql" code={QUERY} focus highlight={c.pick<number[]>({ 0: [], 1: [3, 4, 5], 2: [6], 3: [1], 4: [7], 6: [1] })} show={!trap} />
      <CodeBlock x={40} y={88} w={770} lineH={34} lang="sql" title="average of the weekly counts" code={FIRST_TRY} highlight={[1]} highlightTone="danger" show={trap} />

      {[0, 1, 2, 3].map((w) => (
        <Label key={w} x={weekX(w)} y={402} size="xs" tone="muted">
          {`week ${w + 1}`}
        </Label>
      ))}
      <Label x={TOTAL_X} y={402} size="xs" tone="muted" show={c.at(2) && !trap}>
        logins
      </Label>
      <Label x={AVG_X} y={402} size="xs" tone={trap ? 'danger' : 'muted'} show={c.at(3)}>
        {trap ? 'AVG(n)' : 'per week'}
      </Label>

      {CLIENTS.map((cl, r) => (
        <g key={cl.name}>
          <Box x={505} y={rowY(r)} w={930} h={76} tone={s === 4 || s === 6 ? verdict(r) : 'faint'} fill={(s === 4 || s === 6) && r === 0 ? 'soft' : 'none'} strokeWidth="hair" opacity={rowOpacity(r)} />
          <Label x={60} y={rowY(r)} anchor="start" size="sm" weight={700} opacity={rowOpacity(r)}>
            {cl.name}
          </Label>
          {cl.weeks.map((n, w) =>
            Array.from({ length: n }, (_, k) => {
              const [x, y] = dot(r, w, k);
              return <Box key={`${w}-${k}`} x={x} y={y} w={13} h={13} radius={7} tone="info" fill="solid" delay={s === 0 ? 0.2 + w * 0.3 : 0} opacity={trap ? (r === 1 ? 0.4 : 0.2) : rowOpacity(r)} />;
            }),
          )}
          <Label x={TOTAL_X} y={rowY(r)} mono weight={700} tone={s === 2 ? 'accent' : 'ink'} show={c.at(2) && !trap} delay={s === 2 ? 1.3 + r * 0.6 : 0} opacity={rowOpacity(r)}>
            {String(cl.total)}
          </Label>
          <Label x={AVG_X} y={rowY(r)} mono weight={700} tone={verdict(r)} show={c.at(3) && !trap} delay={s === 3 ? 1 + r * 0.5 : 0} opacity={rowOpacity(r)}>
            {cl.avg}
          </Label>
          {s === 2 && cl.weeks.map((n, w) => (n > 0 ? <Travel key={`t${w}`} path={TO_TOTAL[r]![w]!} label={String(n)} tone="info" delay={0.2 + r * 0.6} duration={1} absorb /> : null))}
          {s === 3 && <Travel path={TO_AVG[r]!} label="÷ 4" tone="accent" delay={0.2 + r * 0.5} duration={0.8} absorb />}
        </g>
      ))}

      {trap &&
        [0, 3].map((w) => (
          <Label key={w} x={weekX(w)} y={rowY(1)} size="lg" mono weight={700} delay={0.4}>
            {`n = ${CLIENTS[1].weeks[w as 0 | 3]}`}
          </Label>
        ))}
      <Label x={(weekX(1) + weekX(2)) / 2} y={rowY(1)} size="sm" weight={650} tone="danger" show={trap} delay={0.9}>
        no logins, so no rows
      </Label>
      <Label x={AVG_X} y={rowY(1)} mono weight={700} tone="danger" show={trap} delay={1.6}>
        8.0
      </Label>
      <Label x={TOTAL_X} y={rowY(1)} size="xs" mono tone="danger" show={trap} delay={1.4}>
        (9+7)/2
      </Label>

      <Label x={40} y={722} anchor="start" size="sm" weight={650} tone={trap ? 'danger' : s >= 4 ? 'success' : 'muted'} wrap={920}>
        {c.pick<string>({
          0: 'Each dot is one login',
          1: 'Only logins from 2 to 29 March: exactly 4 weeks',
          2: 'One group per client, one count per group',
          3: 'Divide by the 4 weeks of the period',
          4: 'Only 6.0 is more than 5',
          5: 'The two empty weeks are forgotten: 8.0 instead of 4.0',
          6: 'Result: Acme, 6.0 logins per week',
        })}
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Count all logins, then divide by the weeks',
  steps: [
    { caption: 'Three clients and four weeks of logins. Which clients log in **more than 5 times per week** on average?' },
    { caption: '`JOIN` connects each login to its client name, and `WHERE` keeps exactly the four weeks we want to look at.' },
    { caption: '`GROUP BY` makes one group per client, and `COUNT(*)` counts all its logins: 24, 16 and 12.', duration: 8000 },
    { caption: 'Divide by the number of weeks in the period. `4.0` keeps the decimals, because dividing two whole numbers would cut them off.', duration: 8500 },
    { caption: '`HAVING` filters groups after the counting. Only Acme is above 5. Bolt has busy weeks, but its average is 4.' },
    {
      caption: 'Averaging the weekly counts goes wrong. A week without logins has **no rows**, so `AVG` divides by 2 weeks instead of 4, and Bolt looks like a power user.',
      duration: 11000,
      checkpoint: {
        prompt: 'Another query counts logins per client and week first, then takes `AVG` of those counts. Bolt has 9, 0, 0 and 7 logins. What does it report?',
        options: ['4', '8', '16'],
        answer: 1,
        explanation: 'Empty weeks have no rows, so they form no group. AVG sees only 9 and 7, which gives 8.',
      },
    },
    { caption: 'The final result is Acme. Say it as: *count all logins in the period and divide by the number of weeks in the period*.', duration: 8000 },
  ],
  Scene,
});

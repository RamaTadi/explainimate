'use client';
import { Arrow, Box, Label, LineChart, NetNode, SceneTitle, Travel, defineChapter, useLessonClock } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   team search info · team payments success · untagged faint
 *   budget limit muted · alert warning · the growing problem danger
 * All amounts are illustrative.
 */

type Team = 'search' | 'payments' | 'untagged';
const TEAMS: { k: Team; tone: 'info' | 'success' | 'faint'; tag: string }[] = [
  { k: 'search', tone: 'info', tag: 'team=search' },
  { k: 'payments', tone: 'success', tag: 'team=payments' },
  { k: 'untagged', tone: 'faint', tag: 'no tag' },
];
const MONTHS: { m: string; v: Record<Team, number> }[] = [
  { m: 'Jan', v: { search: 1200, payments: 1000, untagged: 300 } },
  { m: 'Feb', v: { search: 1300, payments: 1600, untagged: 400 } },
  { m: 'Mar', v: { search: 1300, payments: 2400, untagged: 500 } },
];
const COL_X = [500, 680, 860];
const BOTTOM = 640;
const SCALE = 0.1; // stage units per dollar
const RES = [
  { k: 'r1', kind: 'server' as const, team: 0 },
  { k: 'r2', kind: 'db' as const, team: 1 },
  { k: 'r3', kind: 'server' as const, team: 1 },
  { k: 'r4', kind: 'storage' as const, team: 2 },
];
const usd = (v: number) => `$${v.toLocaleString('en-US')}`;

// budget view: payments spend this month, $120 a day (illustrative)
const ACTUAL: [number, number][] = [[0, 0], [12, 1440]];
const FORECAST: [number, number][] = [[12, 1440], [30, 3600]];
const LIMIT: [number, number][] = [[0, 3000], [30, 3000]];

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const bills = s <= 3;
  const tagged = s >= 1;
  const split = s >= 2;

  return (
    <>
      <SceneTitle sub="tags say whose it is; Cost Explorer shows it; Budgets warn">Who spent the money?</SceneTitle>

      {/* resources and their tags */}
      {RES.map((r, i) => {
        const t = TEAMS[r.team]!;
        const y = 220 + i * 120;
        return (
          <g key={r.k}>
            <NetNode kind={r.kind} x={80} y={y} size={64} tone={tagged ? (t.tone === 'faint' ? 'faint' : t.tone) : 'ink'} show={bills} glow={s === 3 && r.team === 2} />
            <Box x={240} y={y} w={190} h={36} label={t.tag} labelSize="xs" mono tone={t.tone === 'faint' ? 'danger' : t.tone} fill="soft" dashed={r.team === 2} show={bills && tagged} delay={s === 1 ? 0.3 + i * 0.35 : 0} />
            {s === 1 && <Travel key={`t-${r.k}`} path={[[120, y], [140, y]]} label="tag" tone="warning" delay={i * 0.35} duration={0.3} absorb />}
          </g>
        );
      })}

      {/* the monthly bill */}
      {MONTHS.map((mo, mi) => {
        let top = BOTTOM;
        const total = TEAMS.reduce((a, t) => a + mo.v[t.k], 0);
        return (
          <g key={mo.m}>
            {split ? (
              TEAMS.map((t, ti) => {
                const h = mo.v[t.k] * SCALE;
                top -= h;
                return (
                  <Box key={t.k} x={COL_X[mi]!} y={top + h / 2} w={120} h={h - 3} radius={6} tone={t.tone} fill={(s === 2 && t.k === 'payments') || (s === 3 && t.k === 'untagged') ? 'solid' : 'soft'} show={bills} delay={s === 2 ? 0.3 + ti * 0.3 : 0} />
                );
              })
            ) : (
              <Box x={COL_X[mi]!} y={BOTTOM - (total * SCALE) / 2} w={120} h={total * SCALE} radius={6} tone="muted" fill="soft" show={bills} />
            )}
            <Label x={COL_X[mi]!} y={BOTTOM - total * SCALE - 24} size="xs" mono tone="muted" show={bills}>
              {usd(total)}
            </Label>
            <Label x={COL_X[mi]!} y={BOTTOM + 24} size="xs" tone="faint" show={bills}>
              {mo.m}
            </Label>
          </g>
        );
      })}
      <Label x={680} y={150} size="sm" tone="danger" weight={650} show={s === 0} delay={0.8}>
        bill growing; whose is it?
      </Label>
      <Label x={680} y={150} size="sm" tone="success" weight={650} show={s === 2} delay={1.4}>
        payments more than doubled
      </Label>
      <Label x={680} y={150} size="sm" tone="danger" weight={650} show={s === 3} delay={0.4}>
        untagged: nobody owns it
      </Label>

      {/* budget for team payments */}
      <LineChart
        x={130}
        y={210}
        w={700}
        h={380}
        xDomain={[0, 30]}
        yDomain={[0, 4000]}
        xLabel="day of the month"
        yLabel="team payments, spend so far"
        series={[
          { id: 'limit', points: LIMIT, tone: 'muted', dashed: true, label: 'budget $3,000' },
          { id: 'actual', points: ACTUAL, tone: 'success', label: 'actual' },
          ...(s >= 5 ? [{ id: 'forecast', points: FORECAST, tone: 'warning' as const, dashed: true, label: 'forecast' }] : []),
        ]}
        show={s >= 4}
      />
      <Box x={480} y={680} w={600} h={64} tone="warning" fill="soft" label="alert: forecast $3,600 is over budget" labelSize="sm" show={s >= 5} delay={1.6} glow glowTone="warning" />
      <Arrow from={[480, 646]} to={[480, 600]} tone="warning" show={s >= 5} delay={1.6} />
    </>
  );
}

export default defineChapter({
  title: 'Whose bill is it?',
  steps: [
    {
      caption: 'A company\'s AWS bill grows every month, from $2,500 to $4,200 (illustrative). As one number per month, nobody can say which team or project is behind the growth.',
      duration: 9500,
    },
    {
      caption: 'So every resource gets a **tag**: a key=value label such as `team=payments`. In the billing settings you **activate** the `team` key as a **cost allocation tag**, so billing starts recording costs by it.',
      duration: 12000,
    },
    {
      caption: '**Cost Explorer**, the AWS tool that charts your bill, can now group spend by the `team` tag. The growth has an owner: payments more than doubled while search stayed flat.',
      duration: 11000,
    },
    {
      caption: 'One slice still has no tag, so nobody owns it. Teams fix this by requiring tags when resources are created, for example by defining every resource in code with its tags.',
      duration: 10500,
    },
    {
      caption: 'Seeing last month is not enough. An **AWS Budget** sets a monthly limit for a team, here $3,000 for payments, and tracks spend so far.',
      duration: 9000,
    },
    {
      caption: 'Twelve days in, spend is on track to reach $3,600. The budget compares the **forecast** to the limit and alerts the team now, while there is still time to act.',
      duration: 11500,
      checkpoint: {
        prompt: 'The payments budget is $3,000 and the forecast says $3,600. What does the budget do by default?',
        options: ['Shuts down the team\'s servers', 'Sends an alert (email or notification)', 'Blocks new resources'],
        answer: 1,
        explanation: 'A budget is an alarm, not a brake: by default it notifies people. Automatic actions can be added, but most teams start with alerts.',
      },
    },
    {
      caption: 'The interview answer: tag every resource with its team and activate the tag for cost allocation, use Cost Explorer to see spend per team over time, and set a Budget per team that alerts on actual and forecast spend.',
      duration: 11500,
    },
  ],
  Scene,
});

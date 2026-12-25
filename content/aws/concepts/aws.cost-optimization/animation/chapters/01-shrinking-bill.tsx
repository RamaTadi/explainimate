'use client';
import { Arrow, Box, Counter, Label, SceneTitle, Table, defineChapter, useLessonClock } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   compute info · storage success · data transfer warning · idle waste danger
 *   the lever acting this step accent · budget line muted
 * All amounts are illustrative monthly figures, computed from the cuts below.
 */

type Cat = 'compute' | 'storage' | 'transfer' | 'idle';
const CATS: { k: Cat; name: string; tone: 'info' | 'success' | 'warning' | 'danger' }[] = [
  { k: 'compute', name: 'compute (servers)', tone: 'info' },
  { k: 'storage', name: 'storage', tone: 'success' },
  { k: 'transfer', name: 'data transfer', tone: 'warning' },
  { k: 'idle', name: 'idle, forgotten', tone: 'danger' },
];
// bill per step, after each lever (illustrative)
const BILL: Record<number, Record<Cat, number>> = {
  0: { compute: 6000, storage: 2000, transfer: 1000, idle: 1000 },
  2: { compute: 6000, storage: 2000, transfer: 1000, idle: 0 },
  3: { compute: 4500, storage: 2000, transfer: 1000, idle: 0 },
  4: { compute: 3420, storage: 2000, transfer: 1000, idle: 0 },
  5: { compute: 3420, storage: 1300, transfer: 1000, idle: 0 },
};
const LEVER: Record<number, string> = {
  2: 'delete what nobody uses',
  3: 'rightsize: smaller servers',
  4: 'commit steady use: Savings Plan',
  5: 'move cold data to cheaper storage',
};
const LEVER_ROW: Record<number, number> = { 2: 3, 3: 0, 4: 0, 5: 1 };
const BAR_X = 100;
const BAR_Y = 300;
const SCALE = 0.08; // stage units per dollar: 10,000 → 800
const BUDGET = 6000;
const usd = (v: number) => `$${Math.round(v).toLocaleString('en-US')}`;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const bill = c.pick(BILL);
  const total = CATS.reduce((a, k) => a + bill[k.k], 0);
  const split = s >= 1;
  const lever = LEVER[s];

  let acc = BAR_X;
  const segs = CATS.map((k) => {
    const w = bill[k.k] * SCALE;
    const seg = { ...k, x: acc + w / 2, w };
    acc += w;
    return seg;
  });

  return (
    <>
      <SceneTitle sub="see where it goes, cut it, then keep watching">Cutting an AWS bill</SceneTitle>

      <Counter x={900} y={170} value={total} format={usd} size="lg" anchor="end" tone={s >= 2 ? 'success' : 'ink'} label="PER MONTH (ILLUSTRATIVE)" />

      {/* the bill as one bar, then split into categories */}
      <Box x={BAR_X + 400} y={BAR_Y} w={800} h={80} tone="faint" fill="soft" label="one big number" labelSize="sm" show={!split} />
      {split &&
        segs.map((g, i) => (
          <Box key={g.k} x={g.x} y={BAR_Y} w={Math.max(g.w - 4, 0.1)} h={80} tone={g.tone} fill={LEVER_ROW[s] === i ? 'solid' : 'soft'} show={g.w > 0} delay={s === 1 ? i * 0.3 : s >= 2 ? 0.8 : 0} glow={LEVER_ROW[s] === i} glowTone="accent" />
        ))}

      {/* budget line */}
      <Arrow from={[BAR_X + BUDGET * SCALE, BAR_Y - 56]} to={[BAR_X + BUDGET * SCALE, BAR_Y + 62]} head="none" dashed tone="muted" show={s >= 6} />
      <Label x={BAR_X + BUDGET * SCALE} y={BAR_Y + 84} size="xs" tone="muted" show={s >= 6}>
        budget $6,000
      </Label>

      {/* the lever acting now */}
      <Label x={500} y={BAR_Y + 80} size="sm" tone="accent" weight={650} show={!!lever} key={`lv-${s}`}>
        {lever ?? ''}
      </Label>

      {/* breakdown table */}
      <Table
        x={150}
        y={430}
        columns={['category', 'monthly']}
        colW={[440, 260]}
        rowH={52}
        rows={CATS.map((k) => [k.name, usd(bill[k.k])])}
        highlightRows={s >= 2 && LEVER_ROW[s] !== undefined ? { [LEVER_ROW[s]!]: 'accent' } : {}}
        dimRows={s >= 2 ? [3] : []}
        show={split && s <= 5}
      />
      <Label x={500} y={385} size="sm" tone="muted" show={split && s === 1} delay={1.4}>
        tagged by team; Cost Explorer shows the split
      </Label>

      {/* guard and loop */}
      <Box x={500} y={520} w={720} h={90} tone="warning" fill="soft" label="Budget alert: forecast passes $6,000" labelSize="sm" sub="a test cluster left running, caught mid-month" show={s === 6} delay={0.8} glow glowTone="warning" />
      <Table
        x={110}
        y={430}
        columns={['1. see', '2. cut', '3. guard']}
        colW={[260, 320, 200]}
        rowH={50}
        rows={[
          ['tags', 'delete idle', 'Budgets'],
          ['Cost Explorer', 'rightsize', 'alerts'],
          ['', 'commit, tier', ''],
        ]}
        highlightCols={{ 0: 'info', 1: 'accent', 2: 'warning' }}
        show={s >= 7}
      />
    </>
  );
}

export default defineChapter({
  title: 'The shrinking bill',
  steps: [
    {
      caption: 'A team\'s AWS bill is $10,000 a month (illustrative). As one number it tells you nothing: you cannot cut what you cannot see.',
      duration: 8000,
    },
    {
      caption: 'First, **see**. Every resource gets a **tag** (a key=value label such as `team=search`), and **Cost Explorer**, the AWS billing chart tool, splits the bill by service and tag. Now the big parts, and the waste, are visible.',
      duration: 13000,
    },
    {
      caption: 'Then **cut**, cheapest win first: delete what nobody uses, like forgotten test servers and unattached disks. That is pure waste, and removing it loses nothing.',
      duration: 10000,
    },
    {
      caption: '**Rightsize**: servers that use a tenth of their CPU (processor) move to a smaller, cheaper size. The work is the same, the bill is smaller.',
      duration: 9500,
    },
    {
      caption: 'Servers that run all day, every day can be paid for with a **Savings Plan**: you commit to a steady amount of use for 1 or 3 years and get a large discount. Commit only after rightsizing, or you lock in the waste.',
      duration: 13000,
      checkpoint: {
        prompt: 'Which spend should a 1-to-3-year commitment like a Savings Plan cover?',
        options: ['Everything, including spikes', 'The steady baseline that runs all the time', 'Short test servers'],
        answer: 1,
        explanation: 'A commitment is cheap only if you use it all. Cover the steady baseline that runs around the clock, and leave spikes and experiments on flexible pricing.',
      },
    },
    {
      caption: 'Old data that is rarely read moves to a cheaper **storage tier** (a slower, lower-priced class of storage), often by an automatic rule that moves objects after a set number of days.',
      duration: 10500,
    },
    {
      caption: 'Finally, **guard**. An **AWS Budget** sets a monthly limit and emails the team when actual or forecast spend crosses it, so a new mistake is caught in days, not at month end.',
      duration: 11500,
    },
    {
      caption: 'The interview answer: see the bill with tags and Cost Explorer; cut it by deleting idle resources, rightsizing, committing steady use and tiering storage; guard it with Budgets. Then repeat, because usage keeps changing.',
      duration: 12500,
    },
  ],
  Scene,
});

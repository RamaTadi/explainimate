'use client';
import { Box, CodeBlock, Label, LineChart, SceneTitle, Table, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   data age line info · SLO line warning · SLA line danger
 *   fresh badge success · stale badge danger · alert warning
 */

/* Hours after 06:00. Loads land on the hour; the 12:00 load (x = 6) is stuck until 13:30 (x = 7.5). */
const LOADS = [0, 1, 2, 3, 4, 5, 7.5];
const BASE = 0.2; // age right after a load lands (illustrative)

/** Sawtooth of data age (hours) from 06:00 up to `until`. */
function agePoints(until: number): [number, number][] {
  const pts: [number, number][] = [[0, BASE]];
  for (let i = 1; i < LOADS.length; i++) {
    const prev = LOADS[i - 1]!;
    const at = LOADS[i]!;
    if (at > until) break;
    pts.push([at, BASE + (at - prev)], [at, BASE]);
  }
  const last = [...LOADS].reverse().find((l) => l <= until)!;
  pts.push([until, BASE + (until - last)]);
  return pts;
}
const ageAt = (until: number) => {
  const last = [...LOADS].reverse().find((l) => l <= until)!;
  return BASE + (until - last);
};
const fmt = (h: number) => {
  const m = Math.round(h * 60);
  return m < 60 ? `${m} min old` : `${Math.floor(m / 60)} h ${m % 60} min old`;
};

const NOW: Record<number, number> = { 0: 2.5, 1: 5.5, 3: 6.4, 4: 7.3, 5: 8.2, 6: 8.2 };
const GX = 100;
const GY = 200;
const GW = 560;
const GH = 280;
const SLA = 2;
const SLO = 1.5;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const now = c.pick(NOW);
  const age = ageAt(now);
  const stale = age > SLA;
  const badgeTone: Tone = stale ? 'danger' : 'success';
  const chart = s <= 5;

  return (
    <>
      <SceneTitle sub="how old is the newest data, and what did we promise?">Freshness and SLAs</SceneTitle>

      <LineChart
        x={GX}
        y={GY}
        w={GW}
        h={GH}
        xDomain={[0, 9]}
        yDomain={[0, 3]}
        yLabel="data age (hours)"
        series={[
          { id: 'age', points: agePoints(now), tone: 'info' },
          ...(s >= 2 ? [{ id: 'slo', points: [[0, SLO], [9, SLO]] as [number, number][], tone: 'warning' as Tone, dashed: true, label: 'SLO' }] : []),
          ...(s >= 2 ? [{ id: 'sla', points: [[0, SLA], [9, SLA]] as [number, number][], tone: 'danger' as Tone, dashed: true, label: 'SLA' }] : []),
        ]}
        show={chart}
      />
      {['06:00', '09:00', '12:00', '15:00'].map((t, i) => (
        <Label key={t} x={GX + (GW / 3) * i} y={GY + GH + 26} size="xs" tone="faint" show={chart}>
          {t}
        </Label>
      ))}
      <Label x={GX + (GW / 9) * 6.4} y={GY + 30} size="sm" tone="warning" show={s === 3 || s === 4} delay={0.6}>
        12:00 load stuck
      </Label>

      {/* the dashboard badge */}
      <Label x={860} y={200} size="sm" tone="muted" show={chart}>
        sales dashboard
      </Label>
      <Box key={stale ? 'stale' : 'fresh'} x={860} y={270} w={220} h={96} label={stale ? 'stale' : 'fresh'} sub={fmt(age)} labelSize="md" tone={badgeTone} fill="soft" glow={s === 4} glowTone="danger" show={chart} delay={s === 4 ? 1.2 : 0} />

      {/* the alert on the SLO */}
      <Box x={860} y={420} w={220} h={90} label="alert: on call" sub="passed the 1.5 h SLO" labelSize="sm" tone="warning" fill="soft" show={s === 3 || s === 4} delay={s === 3 ? 1 : 0} />

      {/* how it is measured */}
      <CodeBlock x={40} y={560} w={920} lang="sql" code={'SELECT now() - MAX(loaded_at) AS data_age FROM sales;'} show={s <= 1} delay={0.3} />
      <Label x={500} y={600} size="sm" tone="muted" wrap={880} show={s === 2} delay={0.5}>
        SLA = the promise to users · SLO = the stricter team target
      </Label>
      <Label x={500} y={600} size="sm" tone="danger" wrap={880} show={s === 4} delay={1.4}>
        no job failed: only the freshness check noticed
      </Label>

      {/* summary */}
      <Table
        x={90}
        y={200}
        columns={['term', 'meaning']}
        colW={[260, 560]}
        rowH={72}
        rows={[
          ['freshness', 'now - time of newest data'],
          ['SLA', 'promise to users: max 2 h old'],
          ['SLO', 'stricter target: alert at 1.5 h'],
          ['why monitor it', 'late runs raise no error'],
        ]}
        highlightRows={{ 0: 'info' }}
        show={s === 6}
      />
    </>
  );
}

export default defineChapter({
  title: 'The freshness clock',
  steps: [
    { caption: 'An hourly pipeline loads the `sales` table, and a dashboard reads it. **Freshness** is how old the newest data is: now minus the time of the latest load.', duration: 9000 },
    { caption: 'Between loads the age climbs; each load drops it back near zero. With hourly loads, data age is a sawtooth that never passes about an hour.', duration: 8500 },
    { caption: 'The **SLA** (service level agreement) is the promise to the sales team: never more than 2 hours old. The **SLO** (service level objective) is the team\'s stricter target, 1.5 hours, so they hear about trouble first.', duration: 12000 },
    { caption: 'The 12:00 load waits for a late upstream file. Nothing fails; the run is just not done. The age climbs past the 1.5-hour SLO, and the on-call engineer gets an alert.', duration: 10000 },
    {
      caption: 'Still stuck, the age passes 2 hours: the SLA is breached and the dashboard shows the data as **stale**. No job failed, so only a freshness check could catch this.',
      duration: 10500,
      checkpoint: {
        prompt: 'The run is still stuck and no task has failed. The data is now 2.5 hours old. What does the dashboard badge show?',
        options: ['Still fresh: nothing failed', 'Stale: the 2-hour SLA is breached', 'Nothing until the job errors'],
        answer: 1,
        explanation: 'The badge follows data age, not job errors. Past 2 hours the SLA is broken, even though nothing failed.',
      },
    },
    { caption: 'At 13:30 the load lands, the age drops and the badge turns green again. The breach is still recorded, so the team can see how often the promise is kept.', duration: 9000 },
    { caption: 'The interview answer: freshness is now minus the newest data\'s time. The SLA is the promise to users, the stricter SLO fires the alert first. Monitor freshness, because late runs raise no error.', duration: 10000 },
  ],
  Scene,
});

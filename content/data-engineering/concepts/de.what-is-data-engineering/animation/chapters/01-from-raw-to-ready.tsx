'use client';
import { Box, Label, NetNode, SceneTitle, Swimlane, Travel, defineChapter, useLessonClock, type NetKind, type Point, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   sources (where data is created) info · the pipeline / data engineer accent
 *   data in flight warning · consumers (analyst, scientist, app) success · a failure danger
 */

const SOURCES: { id: string; kind: NetKind; label: string; y: number; raw: string }[] = [
  { id: 'db', kind: 'db', label: 'shop database', y: 230, raw: '05/01/26' },
  { id: 'pay', kind: 'server', label: 'payments', y: 360, raw: '2026-01-05' },
  { id: 'web', kind: 'client', label: 'website clicks', y: 490, raw: 'null' },
  { id: 'files', kind: 'storage', label: 'partner files', y: 620, raw: 'dup row' },
];

const USERS: { id: string; kind: NetKind; label: string; y: number; uses: string; chip: string }[] = [
  { id: 'analyst', kind: 'user', label: 'data analyst', y: 250, uses: 'dashboards', chip: 'sales' },
  { id: 'sci', kind: 'user', label: 'data scientist', y: 430, uses: 'prediction models', chip: 'customers' },
  { id: 'app', kind: 'client', label: 'the app', y: 610, uses: '"recommended for you"', chip: 'products' },
];

const SRC_X = 110;
const USER_X = 880;
const FACTORY: Point = [500, 430];
const IN_X = 370;
const OUT_X = 630;
const STAGES = ['collect', 'clean', 'store', 'deliver'];
const restY = (i: number) => 300 + i * 62;

const ROLES: { title: string; tone: Tone; does: string; product: string }[] = [
  { title: 'data engineer', tone: 'accent', does: 'builds and runs the pipelines', product: 'reliable, on-time data' },
  { title: 'data analyst', tone: 'success', does: 'answers questions with SQL', product: 'reports, dashboards' },
  { title: 'data scientist', tone: 'success', does: 'trains models on the data', product: 'predictions' },
];

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const diagram = s <= 5;
  const factory = s >= 2 && s <= 5;
  const failed = s === 4;

  return (
    <>
      <SceneTitle sub="from raw data to ready data">What data engineering is</SceneTitle>

      {/* sources on the left, consumers on the right */}
      {SOURCES.map((src, i) => (
        <NetNode key={src.id} kind={src.kind} x={SRC_X} y={src.y} size={64} label={src.label} tone="info" glow={s === 1} show={diagram} delay={s === 0 ? i * 0.1 : 0} />
      ))}
      {USERS.map((u, i) => (
        <NetNode key={u.id} kind={u.kind} x={USER_X} y={u.y} size={70} label={u.label} tone="success" glow={s === 3} show={diagram} delay={s === 0 ? 0.5 + i * 0.1 : 0} />
      ))}

      {/* step 0: nothing connects them */}
      <Label x={500} y={400} size="xl" tone="faint" show={s === 0} delay={0.9}>?</Label>
      <Label x={500} y={480} size="sm" tone="muted" wrap={300} show={s === 0} delay={1.1}>
        raw data here, people who need it there
      </Label>

      {/* step 1: raw, messy data piles up */}
      {SOURCES.map((src, i) => (
        <Travel key={`raw-${src.id}`} path={[[SRC_X + 40, src.y], [IN_X - 40, restY(i)]]} label={src.raw} tone="warning" show={s === 1} delay={0.3 + i * 0.25} duration={1.1} />
      ))}
      <Label x={IN_X - 40} y={560} size="sm" tone="danger" weight={600} wrap={260} show={s === 1} delay={1.8}>
        3 date styles, a gap, a repeat
      </Label>

      {/* step 2+: the pipeline the data engineer builds */}
      <Box x={FACTORY[0]} y={FACTORY[1]} w={260} h={380} tone="accent" fill="soft" glow={s === 2} show={factory}>
        <Label y={-160} size="sm" weight={650} tone="accent">pipeline</Label>
        {STAGES.map((st, i) => (
          <Box key={st} x={0} y={-95 + i * 76} w={200} h={56} label={st} labelSize="sm" tone={failed && st === 'store' ? 'danger' : 'accent'} fill={failed && st === 'store' ? 'soft' : 'surface'} glow={failed && st === 'store'} glowTone="danger" delay={s === 2 ? 0.4 + i * 0.25 : 0} />
        ))}
      </Box>
      <Label x={FACTORY[0]} y={665} size="sm" tone="accent" show={s === 2} delay={1.6}>built and run by the data engineer</Label>
      {SOURCES.map((src, i) => (
        <Travel key={`in-${src.id}`} path={[[SRC_X + 40, src.y], [IN_X + 10, FACTORY[1]]]} label={src.raw} tone="warning" absorb show={s === 2} delay={1.4 + i * 0.2} duration={1} />
      ))}

      {/* step 3: clean tables flow out to every consumer */}
      {USERS.map((u, i) => (
        <Travel key={`out-${u.id}`} path={[[OUT_X, FACTORY[1]], [USER_X - 50, u.y]]} label={u.chip} tone="warning" absorb show={s === 3 || s === 5} delay={(s === 5 ? 1.6 : 0.3) + i * 0.3} duration={1.1} />
      ))}
      {USERS.map((u) => (
        <Label key={`uses-${u.id}`} x={USER_X} y={u.y + 92} size="xs" tone="muted" show={s === 3} delay={1.6}>
          {u.uses}
        </Label>
      ))}

      {/* step 4: a nightly load fails */}
      <Label x={FACTORY[0]} y={665} size="sm" tone="danger" weight={600} show={failed} delay={0.4}>2 a.m.: the nightly load fails</Label>
      <Box x={USER_X} y={145} w={210} h={50} label="Jan 15 missing" labelSize="sm" tone="danger" fill="soft" show={failed} delay={1} />

      {/* step 5: the engineer fixes and reloads */}
      <Label x={FACTORY[0]} y={665} size="sm" tone="success" weight={600} show={s === 5} delay={0.4}>fixed, Jan 15 reloaded</Label>
      <Box x={USER_X} y={145} w={210} h={50} label="Jan 15 back" labelSize="sm" tone="success" fill="soft" show={s === 5} delay={2.6} />

      {/* step 6: three roles side by side */}
      {ROLES.map((r, i) => {
        const x = 40 + i * 313;
        return (
          <g key={r.title}>
            <Swimlane x={x} y={150} w={294} h={400} title={r.title} tone={r.tone} active={i === 0} show={s === 6} delay={i * 0.2} />
            <Label x={x + 147} y={290} size="sm" wrap={250} show={s === 6} delay={0.3 + i * 0.2}>{r.does}</Label>
            <Label x={x + 147} y={420} size="xs" tone="faint" show={s === 6} delay={0.5 + i * 0.2}>produces</Label>
            <Label x={x + 147} y={485} size="sm" tone={r.tone} weight={650} wrap={250} show={s === 6} delay={0.6 + i * 0.2}>{r.product}</Label>
          </g>
        );
      })}
      <Label x={500} y={630} size="sm" tone="muted" wrap={860} show={s === 6} delay={1.3}>
        The engineer's output is the input to everyone else's work.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'From raw data to ready data',
  steps: [
    { caption: 'A company creates data in many places: the shop database, the payment system, website clicks, files from partners. On the right are the people and programs that need it. Nothing connects them yet.', duration: 9000 },
    { caption: 'Raw data is not usable as it is. The same date arrives written three ways, a value is missing, a row repeats. Each source has its own format.', duration: 8500 },
    { caption: 'A **data engineer** builds a **pipeline**: automatic steps that collect the data, clean it, store it somewhere built for analysis and deliver it. It runs on a schedule, for example every night.', duration: 10000 },
    { caption: 'Clean, trustworthy tables flow out. The **analyst** builds dashboards, the **data scientist** trains prediction models, and the app shows recommendations, all from the same delivered data.', duration: 9500 },
    { caption: 'The job does not end when the pipeline is written. One night the step that stores the data fails, and the morning dashboard is missing a day.', duration: 7500 },
    {
      caption: 'The data engineer finds why the load failed, fixes it and reloads the missing day. The dashboard is right again without the analyst changing anything.',
      duration: 9000,
      checkpoint: {
        prompt: 'The dashboard is missing yesterday because the nightly load failed. Whose job is it to fix the load?',
        options: ['The data analyst, who owns the dashboard', 'The data engineer, who runs the pipeline', 'The data scientist'],
        answer: 1,
        explanation: 'The dashboard is fine; the data feeding it is missing. Keeping data flowing on time and correct is the data engineer\'s job.',
      },
    },
    { caption: 'The interview answer: a data engineer builds and runs reliable pipelines that collect, clean, store and deliver data. Analysts turn it into reports, data scientists into models.', duration: 9500 },
  ],
  Scene,
});

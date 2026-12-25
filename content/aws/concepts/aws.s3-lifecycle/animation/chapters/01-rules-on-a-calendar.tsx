'use client';
import { CodeBlock, Label, SceneTitle, Table, Timeline, defineChapter, useLessonClock, type Lane } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   S3 Standard info · Standard-IA accent · Glacier Flexible muted
 *   deleted (expired) danger, drawn as a dashed ghost
 *   the "today" cursor accent
 * Creation days of the three logs are illustrative.
 */

const RULE = `{"Filter": {"Prefix": "logs/"},
 "Transitions": [
   {"Days": 30, "StorageClass": "STANDARD_IA"},
   {"Days": 90, "StorageClass": "GLACIER"}],
 "Expiration": {"Days": 365}}`;

const END = 480;
const LOGS = [
  { id: 'l0', label: 'day-0.log', born: 0 },
  { id: 'l50', label: 'day-50.log', born: 50 },
  { id: 'l100', label: 'day-100.log', born: 100 },
];

function laneFor(born: number, label: string, id: string, stage: number): Lane {
  if (stage === 0) return { id, label, segments: [{ start: born, end: END, tone: 'info', label: 'Standard, forever' }] };
  const segs: Lane['segments'][number][] = [
    { start: born, end: born + 30, tone: 'info', label: 'Std' },
    { start: born + 30, end: born + 90, tone: 'accent', label: 'IA' },
  ];
  if (stage === 1) {
    segs.push({ start: born + 90, end: END, tone: 'muted', label: 'Glacier' });
  } else {
    segs.push({ start: born + 90, end: born + 365, tone: 'muted', label: 'Glacier Flexible' });
    segs.push({ start: born + 365, end: END, tone: 'danger', ghost: true, label: 'gone' });
  }
  return { id, label, segments: segs };
}

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const tl = s <= 5;
  const stage = c.pick({ 0: 0, 2: 1, 3: 2 });
  const lanes = (s === 2 || s === 3 ? LOGS.slice(0, 1) : LOGS).map((l) => laneFor(l.born, l.label, l.id, stage));
  const cursor = c.pick<number | undefined>({ 0: undefined, 2: 90, 3: 365, 4: 80, 5: 120 });
  const hl = c.pick<number[]>({ 0: [], 1: [1], 2: [2, 3, 4], 3: [5], 4: [] });

  return (
    <>
      <SceneTitle sub={c.pick({ 0: 'logs pile up in the priciest class', 1: 'one rule for the logs/ prefix', 4: 'age counts per object', 6: 'more lifecycle actions' })}>S3 lifecycle rules</SceneTitle>

      <CodeBlock x={60} y={140} w={880} code={RULE} lang="json" highlight={hl} focus={hl.length > 0} lineNumbers={false} show={s >= 1 && tl} />

      <Timeline x={40} y={400} w={920} laneH={64} labelW={200} domain={[0, END]} ticks={[0, 30, 90, 365]} tickFormat={(v) => String(v)} lanes={lanes} cursor={cursor} show={tl} />
      <Label x={960} y={400 + lanes.length * 64 + 34} anchor="end" size="xs" tone="faint" show={tl}>
        day
      </Label>
      <Label x={500} y={300} size="sm" tone="danger" wrap={820} show={s === 0} delay={0.8}>
        Nothing ever moves or gets deleted, so the bill grows every month.
      </Label>
      <Label x={500} y={695} size="sm" tone="accent" wrap={880} show={s === 4} delay={0.8}>
        Day 80: day-0.log is already in IA, day-50.log moves to IA today, day-100.log is not written yet.
      </Label>
      <Label x={500} y={695} size="sm" tone="muted" wrap={880} show={s === 5} delay={0.6}>
        S3 checks rules in the background about once a day: no code, no servers.
      </Label>

      <Table
        x={70}
        y={190}
        columns={['action', 'what it does']}
        colW={[360, 500]}
        rowH={74}
        rows={[
          ['expire old versions', 'delete replaced copies after N days'],
          ['abort unfinished uploads', 'remove parts of failed big uploads'],
          ['filter by tag', 'target objects tagged, e.g. temp'],
        ]}
        highlightCols={{ 0: 'accent' }}
        show={s === 6}
      />
      <Label x={500} y={530} size="sm" tone="danger" wrap={820} show={s === 6} delay={0.8}>
        Careful: colder classes charge minimum days and read fees, and each transition has a small per-object cost.
      </Label>

      <Label x={500} y={400} size="md" weight={600} wrap={820} lineHeight={1.4} show={s >= 7}>
        Filter by prefix or tag; transition after N days, expire after M days, counted per object.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Rules on a calendar',
  steps: [
    { caption: 'An app writes a new log into `logs/` every day. Each one stays in **S3 Standard**, the priciest class, forever. Nobody reads a log after a few weeks, yet the bill keeps climbing.', duration: 10000 },
    { caption: 'A **lifecycle rule** fixes this. Its **filter** picks the objects it covers: here, every key starting with the prefix `logs/`.', duration: 8000 },
    { caption: 'Follow `day-0.log`. **Transition** actions move it to Standard-IA (Infrequent Access) when it is 30 days old, then to Glacier Flexible Retrieval at 90 days. `GLACIER` is that class\'s name in the rule.', duration: 11000 },
    { caption: 'An **expiration** action deletes it when it turns 365 days old. Storage cost falls in steps, then drops to zero.', duration: 9000 },
    {
      caption: 'Age is counted **per object**, from the day each one was created. On day 80, `day-50.log` turns 30 days old and moves to IA, while `day-0.log` moved back on day 30.',
      duration: 12000,
      checkpoint: {
        prompt: '`day-50.log` was written on day 50. When does the rule move it to Standard-IA?',
        options: ['Day 30, together with every other log', 'Day 80, when it is 30 days old', 'Never: rules only touch objects that existed when the rule was made'],
        answer: 1,
        explanation: 'Lifecycle days are the age of each object, counted from its own creation, so every log follows the same schedule shifted to its birthday.',
      },
    },
    { caption: 'On day 120 the three logs sit in three different classes at once: Glacier, IA and Standard, each on its own schedule. S3 applies the rule in the background, about once a day, so an action may land a day late.', duration: 11000 },
    { caption: 'Rules can also delete old versions of replaced objects and clean up unfinished multipart uploads. Watch the minimum days and read fees of cold classes before archiving.', duration: 11000 },
    { caption: 'The interview answer: a lifecycle rule targets objects by prefix or tag and, by each object\'s age, transitions them to colder classes and finally expires them, so archiving and cleanup run without any code.', duration: 10000 },
  ],
  Scene,
});

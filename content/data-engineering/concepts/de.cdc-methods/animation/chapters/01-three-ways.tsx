'use client';
import { Arrow, Box, Dim, Label, SceneTitle, Swimlane, Table, Travel, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   timestamp polling lane info · triggers lane warning · log-based lane success
 *   change caught success · change missed danger · cost note muted
 */

type LaneDef = { y: number; title: string; sub: string; tone: Tone; cost: string };
const LANES: LaneDef[] = [
  { y: 150, title: '1. timestamp polling', sub: 'WHERE updated_at > last run', tone: 'info', cost: 'cost: repeated queries' },
  { y: 330, title: '2. triggers', sub: 'each change copied to a table', tone: 'warning', cost: 'cost: extra write per change' },
  { y: 510, title: '3. log-based', sub: 'tail the transaction log', tone: 'success', cost: 'cost: log access + setup' },
];
const LH = 165;
const FROM_X = 430;
const TO_X = 690;
const upY = (l: LaneDef) => l.y + 58;
const delY = (l: LaneDef) => l.y + 112;

/** The step at which each lane is explained. */
const LANE_STEP = [1, 3, 4];

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const lanes = s <= 4;

  return (
    <>
      <SceneTitle sub="two changes: Ben moves to Paris, Chen is deleted">Three ways to capture changes</SceneTitle>

      {LANES.map((l, i) => {
        const at = LANE_STEP[i]!;
        const here = s === at || (i === 0 && s === 2);
        const done = s >= at;
        const dim = s >= 1 && !here && s <= 4;
        const deleteSeen = i > 0;
        const deleteShown = i === 0 ? s >= 2 : done;
        return (
          <g key={l.title}>
            <Swimlane x={40} y={l.y} w={920} h={LH} title={l.title} sub={l.sub} tone={l.tone} active={here} dim={dim} show={lanes} delay={s === 0 ? i * 0.25 : 0} />

            <Dim when={dim} to={0.3}>
            <Arrow from={[FROM_X, upY(l)]} to={[TO_X, upY(l)]} tone="faint" dashed show={lanes && done} draw={false} />
            <Arrow from={[FROM_X, delY(l)]} to={[TO_X, delY(l)]} tone={deleteSeen ? 'faint' : 'danger'} dashed head={deleteSeen ? 'end' : 'none'} show={lanes && deleteShown && !(i === 0 && s === 2)} draw={false} />
            {/* the update: every method sees it */}
            {s === at && <Travel key={`u${i}`} path={[[FROM_X, upY(l)], [TO_X, upY(l)]]} label="upd 2" tone="accent" absorb />}
            <Label x={TO_X + 30} y={upY(l)} anchor="start" size="sm" tone="success" show={lanes && done} delay={s === at ? 1.2 : 0}>
              update: caught
            </Label>

            {/* the delete: only triggers and the log see it */}
            {deleteSeen && s === at && <Travel key={`d${i}`} path={[[FROM_X, delY(l)], [TO_X, delY(l)]]} label="del 3" tone="warning" absorb delay={0.6} />}
            <Label x={TO_X + 30} y={delY(l)} anchor="start" size="sm" tone={deleteSeen ? 'success' : 'danger'} show={lanes && deleteShown} delay={(i === 0 && s === 2) || (i > 0 && s === at) ? 1.8 : 0}>
              {deleteSeen ? 'delete: caught' : 'delete: missed'}
            </Label>

            <Label x={58} y={l.y + 122} anchor="start" size="xs" tone="muted" show={lanes && done} delay={s === at ? 2.2 : 0}>
              {l.cost}
            </Label>
            </Dim>
          </g>
        );
      })}
      <Box x={555} y={delY(LANES[0]!)} w={290} h={44} label="row is gone: no result" labelSize="sm" tone="danger" fill="soft" dashed show={s === 2} delay={0.6} />

      {/* comparison */}
      <Table
        x={40}
        y={200}
        columns={['method', 'sees deletes', 'load on source', 'setup']}
        colW={[270, 210, 270, 170]}
        rowH={74}
        rows={[
          ['timestamp polling', 'no', 'repeated queries', 'easy'],
          ['triggers', 'yes', 'extra write each', 'medium'],
          ['log-based', 'yes, in order', 'low', 'log access'],
        ]}
        highlightRows={{ 0: 'danger', 2: 'success' }}
        show={s === 5}
      />
      <Label x={500} y={540} size="sm" tone="muted" wrap={860} show={s === 5} delay={0.6}>
        polling also sees only the latest state: two moves between polls look like one
      </Label>

      <Box x={500} y={300} w={860} h={110} label="log-based is the usual production choice" sub="every change, deletes too, in commit order, little source load" labelSize="md" tone="success" fill="soft" show={s === 6} />
      <Label x={500} y={430} size="sm" tone="muted" wrap={860} show={s === 6} delay={0.5}>
        polling is fine when rows are never deleted and only the latest state matters
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Three ways to catch a change',
  steps: [
    { caption: 'Two changes happen in the source: Ben moves to Paris, and Chen\'s row is deleted. Here are three ways a pipeline can capture them. The deleted row is the test.', duration: 9500 },
    { caption: '**Timestamp polling**: every few minutes, query the rows whose `updated_at` is newer than the last run. Ben\'s row was updated, so the query returns it.', duration: 9500 },
    {
      caption: 'But Chen\'s row was **deleted**. It no longer exists, so no query can return it. The delete is silently missed, and the copy keeps Chen forever.',
      duration: 10500,
      checkpoint: {
        prompt: 'Chen\'s row was deleted. What does the polling query WHERE updated_at > last_run return for Chen?',
        options: ['A delete event', 'Nothing: the row is gone', 'The old row, marked deleted'],
        answer: 1,
        explanation: 'A query can only return rows that exist. A deleted row leaves nothing behind for polling to find.',
      },
    },
    { caption: '**Triggers**: code the database runs automatically on every insert, update or delete. It copies each change, the delete too, into a change table. The cost: every write in the application now does a second write.', duration: 12000 },
    { caption: '**Log-based**: the database already writes every committed change to its **transaction log**, for crash recovery and replicas. A CDC reader tails that log: both changes, in commit order, with almost no extra load. It needs log access and setup.', duration: 13000 },
    { caption: 'Side by side: only polling misses deletes, and it also sees just the latest state of each row. Triggers see everything but slow every write. The log sees everything, in order, cheaply.', duration: 10500 },
    { caption: 'The interview answer: polling queries `updated_at` and misses deletes; triggers catch everything but load every write; log-based CDC tails the transaction log and gets every change in order with little source load.', duration: 10500 },
  ],
  Scene,
});

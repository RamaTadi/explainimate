'use client';
import { Arrow, Box, CodeBlock, Label, Meter, NetNode, SceneTitle, Swimlane, Table, Travel, defineChapter, useLessonClock } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   orders (big table) info · countries (small table) success · driver ink
 *   shuffle traffic danger · broadcast copies success · key point accent
 * Row counts and traffic bars are illustrative.
 */

const LANE_X = [40, 360, 680];
const LW = 280;
const mid = (l: number) => LANE_X[l]! + LW / 2;
const DRIVER: [number, number] = [500, 185];
const LANE_TOP = 270;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const diagram = s <= 3;
  const smj = s === 1;
  const bc = s >= 2 && s <= 3;

  return (
    <>
      <SceneTitle sub="1 billion orders JOIN 200 countries">Broadcast join</SceneTitle>

      <NetNode kind="server" x={DRIVER[0]} y={DRIVER[1]} size={70} tone="ink" glow={s === 2} show={diagram} />
      <Label x={DRIVER[0] + 60} y={DRIVER[1]} size="sm" anchor="start" tone="muted" show={diagram}>
        driver
      </Label>

      {LANE_X.map((x, l) => (
        <g key={`ex${l}`}>
          <Swimlane x={x} y={LANE_TOP} w={LW} h={290} title={`executor ${l + 1}`} tone="ink" show={diagram} />
          <Box x={mid(l)} y={LANE_TOP + 90} w={220} h={52} label={`orders p${2 * l}`} labelSize="sm" tone="info" fill="soft" show={diagram} />
          <Box x={mid(l)} y={LANE_TOP + 155} w={220} h={52} label={`orders p${2 * l + 1}`} labelSize="sm" tone="info" fill="soft" show={diagram} />
          <Box x={mid(l)} y={LANE_TOP + 225} w={220} h={s === 3 ? 66 : 52} label={l === 1 && !bc ? 'countries' : 'countries copy'} labelSize="sm" tone="success" fill="soft" glow={s === 3} glowTone="success" sub={s === 3 ? 'hash table: code → row' : undefined} show={diagram && (bc || l === 1)} delay={s === 2 ? 1.2 + l * 0.2 : 0} />
        </g>
      ))}

      {/* sort-merge: both tables shuffled */}
      {smj &&
        [0, 1].flatMap((a) =>
          [90, 155, 225].map((dy) => (
            <Arrow key={`x${a}${dy}`} from={[mid(a) + 112, LANE_TOP + dy]} to={[mid(a + 1) - 112, LANE_TOP + dy]} head="both" tone="danger" dashed delay={0.2 + a * 0.2} />
          )),
        )}
      {smj &&
        [0, 1].flatMap((a) =>
          [90, 155].map((dy, k) => (
            <Travel key={`t${a}${dy}`} path={[[mid(a) + 112, LANE_TOP + dy], [mid(a + 1) - 112, LANE_TOP + dy]]} tone="danger" w={22} h={14} absorb delay={0.4 + a * 0.3 + k * 0.2} duration={0.6} />
          )),
        )}
      <Label x={500} y={600} size="sm" tone="danger" wrap={900} show={smj} delay={0.5}>
        sort-merge: both tables shuffled by country_code, then sorted
      </Label>

      {/* broadcast: one small copy per executor */}
      {s === 2 && [0, 1, 2].map((l) => <Travel key={`b${l}`} path={[[DRIVER[0], DRIVER[1] + 40], [mid(l), LANE_TOP + 10], [mid(l), LANE_TOP + 205]]} label="200 rows" tone="success" delay={0.3 + l * 0.2} duration={1.1} absorb />)}
      <Label x={500} y={600} size="sm" tone="success" wrap={900} show={s === 2} delay={1.6}>
        only the small table moves: one full copy per executor; orders stay put
      </Label>
      <Label x={500} y={600} size="sm" tone="accent" wrap={900} show={s === 3} delay={0.3}>
        each executor looks up its own order rows in its copy: no shuffle, no sort
      </Label>

      {/* network traffic */}
      <Meter x={100} y={672} w={800} h={14} value={s >= 1 ? 1 : 0} duration={2.6} delay={0.3} tone="danger" label="network traffic, sort-merge (illustrative)" show={s >= 1 && s <= 3} />
      <Meter x={100} y={722} w={40} h={14} value={s >= 2 ? 1 : 0} duration={0.3} delay={0.3} tone="success" label="broadcast: 200 rows × 3 executors" show={s >= 2 && s <= 3} />

      {/* how to ask for it */}
      <CodeBlock x={60} y={160} w={880} code={'from pyspark.sql import functions as F\n\nq = orders.join(F.broadcast(countries), "country_code")\nq.explain()\n# ... BroadcastHashJoin [country_code] ...\n#        +- BroadcastExchange ...'} highlight={c.pick({ 4: [3], 5: [5, 6] })} show={s >= 4 && s <= 5} />
      <Label x={500} y={470} size="sm" tone="ink" wrap={860} show={s === 4} delay={0.3}>
        automatic when Spark estimates a side is below a size threshold (10 MB by default); the hint forces it
      </Label>
      <Label x={500} y={470} size="sm" tone="muted" wrap={860} show={s === 5} delay={0.3}>
        in the plan: BroadcastExchange + BroadcastHashJoin instead of two Exchanges + SortMergeJoin
      </Label>

      {/* limits */}
      <Table
        x={60}
        y={180}
        columns={['', 'sort-merge join', 'broadcast join']}
        colW={[230, 330, 330]}
        rowH={62}
        rows={[
          ['big table', 'shuffled + sorted', 'stays put'],
          ['small table', 'shuffled + sorted', 'copied everywhere'],
          ['needs', 'nothing special', 'small side fits in memory'],
          ['risk', 'slow on big shuffles', 'out of memory if too big'],
        ]}
        highlightCols={{ 2: 'success' }}
        highlightRows={s === 6 ? { 2: 'warning', 3: 'danger' } : {}}
        show={s >= 6}
      />
      <Label x={500} y={540} size="sm" tone="muted" wrap={860} show={s >= 7} delay={0.3}>
        Big table + small lookup table: broadcast. Two big tables: sort-merge.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Copy the small side',
  steps: [
    { caption: 'A billion **orders** are spread over three executors. They need the country name from **countries**, a table of just 200 rows. Join key: `country_code`.', duration: 9000 },
    { caption: 'The default for large tables, a **sort-merge join**, shuffles **both** tables by the key and sorts them. Here that means moving a billion order rows across the network just to meet 200 countries.', duration: 11000 },
    {
      caption: 'A **broadcast join** flips it: the **driver** collects the small table and sends a **full copy to every executor**. The orders do not move at all.',
      duration: 10000,
      checkpoint: {
        prompt: 'With a broadcast join, what crosses the network?',
        options: ['Both tables, shuffled by country_code', 'Only copies of the small countries table', 'Only the orders, sent to the driver'],
        answer: 1,
        explanation: 'Each executor receives one full copy of the small table; the big table is joined where it already sits.',
      },
    },
    { caption: 'Each executor builds a **hash table** from its copy (an in-memory lookup from country code to row) and looks up each of its own order rows. No shuffle and no sort of the big table.', duration: 10500 },
    { caption: 'Spark broadcasts **automatically** when its size estimate for one side is under a threshold setting (10 MB by default). `F.broadcast(df)` forces it, for example when a filter made a table small but the estimate is still high.', duration: 12000 },
    { caption: 'In `explain()` the plan shows `BroadcastExchange` and `BroadcastHashJoin` instead of an `Exchange` on each side and a `SortMergeJoin`.', duration: 8500 },
    { caption: 'The limit: the small side must fit in memory on the driver **and** every executor. Broadcast a table that is too big and the job runs out of memory. Two large tables still need the sort-merge join.', duration: 11000 },
    { caption: 'Interview answer: a sort-merge join shuffles and sorts both tables. A broadcast join sends a full copy of the small table to every executor, each builds a hash table and joins its local rows, so the big table never moves. Use it when one side fits in memory.', duration: 12500 },
  ],
  Scene,
});

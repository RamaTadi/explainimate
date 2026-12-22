'use client';
import { Arrow, Box, CodeBlock, Label, Meter, NetNode, SceneTitle, Table, Travel, defineChapter, useLessonClock, type Point } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   router ink · shards info · queries and partial results in flight warning
 *   the merged answer accent · costs and slow paths danger · the fix success
 * Order counts and response times are illustrative.
 */

const R: Point = [230, 440];
const SX = 600;
const SY = [280, 440, 600];
const SHARDS = ['shard 1', 'shard 2', 'shard 3'];
const SUBS = ['users 0–99', 'users 100–199', 'users 200–299'];
const PARTS = ['3', '5', '2'];
const MS = [20, 35, 140];

const out = (i: number): Point[] => [[R[0] + 50, R[1]], [400, R[1]], [400, SY[i]!], [SX - 50, SY[i]!]];
const back = (i: number): Point[] => [...out(i)].reverse();

const CODE: Record<number, string> = {
  0: 'SELECT * FROM orders WHERE user_id = 142;',
  1: "SELECT * FROM orders WHERE product = 'lamp';",
  5: 'SELECT ... FROM orders JOIN products USING (product_id);',
};

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const diagram = s <= 6;
  const code = c.pick(CODE);
  const scatter = s >= 2 && s <= 4;

  return (
    <>
      <SceneTitle sub="orders sharded by user_id">Cross-shard queries</SceneTitle>
      <CodeBlock x={60} y={135} w={880} lang="sql" code={code} lineNumbers={false} highlight={[1]} highlightTone={s === 1 || s === 5 ? 'danger' : 'accent'} show={diagram} />

      <NetNode kind="lb" x={R[0]} y={R[1]} size={96} label="router" sub="knows the shard key" show={diagram} />
      {SHARDS.map((name, i) => (
        <NetNode key={name} kind="db" x={SX} y={SY[i]!} size={84} label={name} sub={SUBS[i]} tone="info" glow={(s === 0 && i === 1) || (s === 4 && i === 2)} show={diagram} />
      ))}

      {/* step 0: the shard key picks one shard */}
      {s === 0 && <Travel key="q1" path={out(1)} label="user 142" size="xs" tone="warning" absorb delay={0.4} duration={1.2} />}
      {s === 0 && <Travel key="a1" path={back(1)} label="rows" size="xs" tone="warning" absorb delay={1.9} duration={1.2} />}
      <Label x={R[0]} y={640} size="sm" tone="success" show={s === 0} delay={2.4}>
        1 shard touched
      </Label>

      {/* step 1: no shard key in the filter */}
      <Label x={R[0]} y={310} size="sm" tone="danger" show={s === 1} delay={0.3}>
        which shard? any of them
      </Label>
      {[0, 1, 2].map((i) => (
        <Label key={`q-${i}`} x={SX + 80} y={SY[i]!} size="lg" tone="danger" show={s === 1} delay={0.5 + i * 0.2}>
          ?
        </Label>
      ))}

      {/* steps 2-4: scatter, gather, merge */}
      {s === 2 && [0, 1, 2].map((i) => <Travel key={`sc-${i}`} path={out(i)} label="lamp?" size="xs" tone="warning" absorb delay={0.3} duration={1.3} />)}
      {s === 3 && [0, 1, 2].map((i) => <Travel key={`ga-${i}`} path={back(i)} label={PARTS[i]} size="xs" tone="warning" absorb delay={0.3 + i * 0.4} duration={1.2} />)}
      {[0, 1, 2].map((i) => (
        <Arrow key={`ar-${i}`} from={out(i)[1]!} to={out(i)[3]!} bend={0} tone="warning" dashed show={scatter} draw delay={s === 2 ? 0.3 : 0} />
      ))}
      <Box x={R[0]} y={630} w={300} h={64} label="merge: 3 + 5 + 2" sub="10 lamp orders" labelSize="sm" mono tone="accent" fill="soft" glow={s === 3} glowTone="accent" show={s >= 3 && s <= 4} delay={s === 3 ? 2.2 : 0} from="scale" />

      {/* step 4: wait for the slowest */}
      {[0, 1, 2].map((i) => (
        <Meter key={`m-${i}`} x={700} y={SY[i]! + 4} w={240} value={MS[i]! / 140} tone={i === 2 ? 'danger' : 'info'} label="replies in" valueLabel={`${MS[i]} ms`} delay={0.2 + i * 0.15} duration={1.4} show={s === 4} />
      ))}
      <Label x={R[0]} y={720} size="sm" tone="danger" show={s === 4} delay={1.8}>
        answer waits for the slowest: 140 ms
      </Label>

      {/* step 5: a join reaches across shards */}
      <Box x={820} y={SY[0]!} w={180} h={56} label="products" labelSize="sm" mono tone="info" fill="surface" tag="only on shard 1" show={s === 5} delay={0.3} />
      {[1, 2].map((i) => (
        <Arrow key={`j-${i}`} from={[SX + 48, SY[i]!]} to={[800, SY[0]! + 32]} tone="danger" dashed show={s === 5} draw delay={0.8 + i * 0.3} />
      ))}
      <Label x={850} y={500} size="sm" tone="danger" show={s === 5} delay={1.6}>
        network hop
      </Label>

      {/* step 6: copy the small table everywhere */}
      {[0, 1, 2].map((i) => (
        <Box key={`p-${i}`} x={820} y={SY[i]!} w={240} h={56} label="products (copy)" labelSize="sm" mono tone="success" fill="soft" show={s === 6} delay={0.3 + i * 0.25} from="scale" />
      ))}
      <Label x={820} y={690} size="xs" tone="success" show={s === 6} delay={1.2}>
        join stays on one shard
      </Label>

      <Table
        x={60}
        y={180}
        columns={['the query…', 'cost']}
        colW={[440, 440]}
        rowH={62}
        rows={[
          ['names the shard key', '1 shard'],
          ['does not', 'every shard, slowest wins'],
          ['joins across shards', 'network hops'],
          ['joins a copied table', 'local again'],
        ]}
        highlightRows={{ 1: 'danger', 3: 'success' }}
        show={s === 7}
      />
      <Label x={500} y={380} size="md" wrap={840} show={s === 8} delay={0.2}>
        Queries on the shard key hit one shard; anything else scatters to all and gathers: N times the work, as slow as the slowest. Pick the key for common queries, co-locate related rows, copy small tables.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Scatter and gather',
  steps: [
    { caption: 'Orders are sharded by `user_id` across three shards. This query names the **shard key**, the column that decides where a row lives, so the router sends it to exactly one shard.', duration: 11000 },
    { caption: 'Now filter on `product` instead. Lamp orders could be on any shard: the router has no way to pick one.', duration: 8000 },
    { caption: '**Scatter.** The router sends the same query to every shard, even the ones that turn out to hold nothing useful.', duration: 8000 },
    { caption: '**Gather.** Each shard returns its own partial result, and the router merges them: 3 + 5 + 2 = 10 lamp orders. For a "top 10", each shard sends its own top 10 and the router merges those.', duration: 12000 },
    {
      caption: 'The merged answer can only leave when the **last** reply arrives. The fast shards wait for the slow one: a scatter query is as slow as the slowest shard.',
      duration: 11000,
      checkpoint: {
        prompt: 'The shards reply in 20 ms, 35 ms and 140 ms. When can the router return the merged answer?',
        options: ['After 20 ms', 'After about 65 ms, the average', 'After 140 ms, the slowest'],
        answer: 2,
        explanation: 'Gather needs every partial result, so it waits for the slowest shard. More shards means more chances that one is slow.',
      },
    },
    { caption: 'Joins are worse. `products` lives on shard 1 only, so orders on shards 2 and 3 must fetch product rows over the network: a **network hop** for each lookup.', duration: 10500 },
    { caption: 'The fix: copy small, rarely changing tables like `products` to every shard, and keep related rows (a user and their orders) on the same shard. Then the join is local.', duration: 11000 },
    { caption: 'The rule: what the query filters or joins on decides how many shards it touches. Choose the shard key for your most common queries.', duration: 9000 },
    { caption: 'The interview answer: shard-key queries hit one shard; anything else scatters and gathers, costing N times the work and the slowest shard\'s time. Pick the key for common queries, co-locate related rows and copy small tables.', duration: 12000 },
  ],
  Scene,
});

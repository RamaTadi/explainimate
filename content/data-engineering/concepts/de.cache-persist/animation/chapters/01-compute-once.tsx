'use client';
import { Arrow, Box, CodeBlock, Counter, Label, NetNode, SceneTitle, Table, Travel, defineChapter, useLessonClock } from '@/lesson';
import type { Point } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   recipe steps ink · rows in flight warning · cached partitions info
 *   actions success · wasted recomputation danger · key point accent
 */

const Y = 300;
const STEPS = [
  { x: 120, label: 'read files' },
  { x: 290, label: 'filter' },
  { x: 460, label: 'join' },
];
const CACHE: Point = [640, Y];
const ACT1: Point = [850, 225];
const ACT2: Point = [850, 400];

const CODE_PLAIN = 'clean = (raw.filter("amount > 0")\n            .join(customers, "id"))\n\nclean.count()                    # action 1\nclean.groupBy("city").count().show()  # action 2';
const CODE_CACHED = 'clean = (raw.filter("amount > 0")\n            .join(customers, "id"))\nclean.cache()\nclean.count()                    # action 1\nclean.groupBy("city").count().show()  # action 2';

const full = (to: Point): Point[] => [[60, Y], [460, Y], [560, Y], [to[0] - 130, to[1]]];

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const diagram = s <= 5;
  const cached = s >= 3;
  const filled = s >= 4;
  const joins = c.pick({ 0: 0, 1: 1, 2: 2, 3: 0, 4: 1 });

  return (
    <>
      <SceneTitle sub="every action reruns the recipe, unless you keep the result">cache vs persist</SceneTitle>

      {/* the recipe */}
      {STEPS.map((st, i) => (
        <Box key={st.label} x={st.x} y={Y} w={140} h={62} label={st.label} labelSize="sm" tone="ink" glow={s === 2 && i === 2} glowTone="danger" show={diagram} />
      ))}
      <Arrow from={[190, Y]} to={[220, Y]} tone="muted" show={diagram} />
      <Arrow from={[360, Y]} to={[390, Y]} tone="muted" show={diagram} />
      <Label x={290} y={Y - 62} size="xs" tone="faint" show={diagram}>
        clean = a recipe, not stored data
      </Label>

      {/* the cache slot */}
      <NetNode kind="cache" x={CACHE[0]} y={CACHE[1]} size={70} tone={filled ? 'info' : 'muted'} glow={s === 4} show={diagram && cached} delay={0.2} />
      <Label x={CACHE[0]} y={Y + 58} size="xs" tone={filled ? 'info' : 'faint'} show={diagram && cached}>
        {filled ? 'kept on executors' : 'marked, still empty'}
      </Label>

      {/* the two actions */}
      <Box x={ACT1[0]} y={ACT1[1]} w={170} h={58} label="count()" labelSize="sm" mono tone="success" fill="soft" show={diagram} />
      <Box x={ACT2[0]} y={ACT2[1]} w={170} h={58} label="show()" labelSize="sm" mono tone="success" fill="soft" show={diagram} />

      {/* without cache: action 1, then action 2 reruns everything */}
      {s === 1 && <Travel path={full(ACT1)} label="rows" tone="warning" delay={0.3} duration={2.4} />}
      {s === 2 && <Travel path={full(ACT2)} label="rows" tone="danger" delay={0.3} duration={2.4} glow />}
      <Label x={290} y={Y + 70} size="sm" tone="danger" show={s === 2} delay={2.4}>
        read and join run again
      </Label>

      {/* with cache: action 1 fills it, action 2 starts from it */}
      {s === 4 && <Travel path={[[60, Y], [CACHE[0] - 40, Y]]} label="rows" tone="warning" delay={0.3} duration={2} />}
      {s === 4 && <Travel path={[[CACHE[0] + 40, Y], [ACT1[0] - 130, ACT1[1]]]} label="rows" tone="info" delay={2.4} duration={0.6} />}
      {s === 5 && <Travel path={[[CACHE[0] + 40, Y], [ACT2[0] - 130, ACT2[1]]]} label="rows" tone="info" delay={0.4} duration={0.6} glow />}
      <Label x={290} y={Y + 70} size="sm" tone="success" show={s === 5} delay={1}>
        skipped: read, filter and join
      </Label>

      {/* how many times did the join run? */}
      <Counter x={520} y={160} value={joins} size="lg" tone={s === 2 ? 'danger' : 'ink'} label="times the join ran" show={diagram && s >= 1} />

      <CodeBlock x={60} y={480} w={880} lineH={38} code={cached ? CODE_CACHED : CODE_PLAIN} highlight={c.pick({ 0: [1, 2], 1: [4], 2: [5], 3: [3], 4: [4], 5: [5] })} focus show={diagram} />

      {/* storage levels */}
      <Table
        x={40}
        y={170}
        columns={['call', 'where the partitions go']}
        colW={[390, 540]}
        rowH={62}
        rows={[
          ['persist(MEMORY_ONLY)', 'memory; misses are recomputed'],
          ['persist(MEMORY_AND_DISK)', 'memory, overflow to local disk'],
          ['persist(DISK_ONLY)', 'local disk only'],
          ['cache()', 'persist() with the default level'],
          ['unpersist()', 'free the space'],
        ]}
        highlightRows={{ 3: 'accent' }}
        show={s === 6}
      />

      {/* when not to cache */}
      <Table
        x={40}
        y={170}
        columns={['cache it?', 'why']}
        colW={[390, 540]}
        rowH={62}
        rows={[
          ['reused, expensive', 'yes: compute once, read many'],
          ['used once', 'no: storing is pure overhead'],
          ['cheap to recompute', 'no: a plain read is fast already'],
          ['bigger than memory', 'careful: evicts data, spills'],
        ]}
        highlightRows={{ 0: 'success', 1: 'danger', 2: 'danger', 3: 'warning' }}
        show={s >= 7}
      />
      <Label x={500} y={540} size="sm" tone="muted" wrap={860} show={s >= 8} delay={0.3}>
        A DataFrame is a recipe; cache keeps the result of the first action so later actions reuse it.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Compute once, reuse',
  steps: [
    { caption: '`clean` reads sales, filters them and joins customers. Spark is **lazy**, so `clean` is a **recipe**, not stored data. Two **actions** (calls that need a result) will use it.', duration: 9500 },
    { caption: 'Action 1, `count()`, runs the whole recipe: read the files, filter, join, then count. The join has run once.', duration: 8000 },
    {
      caption: 'Action 2, `show()`, needs `clean` again. Nothing kept the rows, so Spark **runs the whole recipe again**: the files are read and the join runs a second time.',
      duration: 10000,
      checkpoint: {
        prompt: 'No cache. After both actions, how many times has Spark read the files and run the join?',
        options: ['Once: Spark remembers clean', 'Twice: each action reruns the recipe', 'Zero: actions are lazy'],
        answer: 1,
        explanation: 'A DataFrame is only a recipe; every action recomputes it from the source unless it is cached.',
      },
    },
    { caption: 'Add `clean.cache()`. It only **marks** the DataFrame: cache is lazy too, so nothing is computed or stored yet.', duration: 7500 },
    { caption: 'Action 1 runs the recipe once and, on the way, **keeps the partitions** (chunks of rows) in the executors\' memory, then counts.', duration: 9000 },
    { caption: 'Action 2 starts **from the cache**: read, filter and join are skipped. The join ran once for two actions.', duration: 8500 },
    { caption: '`persist(level)` is the same idea with a chosen **storage level**: memory only, memory and disk, or disk only. `cache()` is just `persist()` with the default level (memory and disk for DataFrames). `unpersist()` frees it.', duration: 12000 },
    { caption: 'Caching is not free. Skip it when the DataFrame is used **once**, is **cheap to recompute**, or is **too big** for memory: then it pushes other data out or spills to disk.', duration: 10000 },
    { caption: 'Interview answer: a DataFrame is a lazy recipe, so each action recomputes it. cache() keeps its partitions after the first action; persist() does the same with a chosen storage level. Cache only what is reused and expensive.', duration: 11000 },
  ],
  Scene,
});

'use client';
import { BarChart, Box, Cells, Counter, Dim, Label, Meter, Place, SceneTitle, Travel, cellX, defineChapter, useLessonClock } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   tokens ink · keys and values (K, V) info · the new token's work accent
 *   wasted recomputation danger · the stored cache success · memory cost warning
 * Model shape (32 layers, 32 heads of size 128, 2-byte numbers) is illustrative.
 */

const TOKENS = ['The', 'cat', 'sat', 'on', 'the', 'mat'];
const N = TOKENS.length;
const NEW = N - 1;
const X = 120;
const CELL = 86;
const GAP = 22;
const cx = (i: number) => cellX(X, i, CELL, GAP);
const TY = 205;
const KY = 345;
const VY = 445;
const QY = 565;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const final = s === 7;
  const grid = s <= 4;
  const noCache = s === 1 || s === 2;
  const cached = s >= 3 && s <= 4;

  const kvTone = (i: number) => {
    if (i === NEW && (noCache || cached)) return 'accent' as const;
    if (noCache) return 'danger' as const;
    if (cached) return 'success' as const;
    return 'info' as const;
  };
  const hl = Object.fromEntries(TOKENS.map((_, i) => [i, kvTone(i)]));
  const kv = (p: string) => TOKENS.map((_, i) => `${p}${i + 1}`);

  return (
    <>
      <SceneTitle sub="keep past keys and values; compute only the new token">The KV cache</SceneTitle>

      <Dim when={final} to={0.08}>
        <Place show={grid}>
          <Label x={X - 30} y={TY} anchor="end" size="sm" tone="muted">token</Label>
          <Label x={X - 30} y={KY} anchor="end" size="sm" tone="info">K</Label>
          <Label x={X - 30} y={VY} anchor="end" size="sm" tone="info">V</Label>
          <Cells x={X} y={TY} cell={CELL} gap={GAP} values={TOKENS} mono={false} indices={false} highlight={{ [NEW]: 'accent' }} />
          <Cells x={X} y={KY} cell={CELL} gap={GAP} values={kv('k')} indices={false} highlight={hl} />
          <Cells x={X} y={VY} cell={CELL} gap={GAP} values={kv('v')} indices={false} highlight={hl} />
          <Label x={cx(NEW)} y={TY - 62} size="xs" tone="accent">new token</Label>
        </Place>

        {/* 1–2: without a cache */}
        <Place show={noCache}>
          <Label x={X} y={620} anchor="start" size="sm" tone="danger" wrap={660}>{s === 1 ? 'every step recomputes K and V for all earlier tokens' : 'k1…k5, v1…v5 come out identical every time'}</Label>
          <Counter x={875} y={310} value={6} size="xl" tone="danger" label="PAIRS THIS STEP" />
          <Counter x={875} y={470} value={21} size="xl" tone="danger" label="TOTAL, 6 TOKENS" />
          <Label x={875} y={550} size="xs" tone="muted">1+2+3+4+5+6</Label>
        </Place>
        {s === 1 && TOKENS.slice(0, NEW).map((_, i) => <Travel key={`re-${i}`} path={[[cx(i), TY + 40], [cx(i), KY - 40]]} tone="danger" w={22} h={22} duration={0.6} delay={0.3 + i * 0.2} absorb />)}
        <Label x={X} y={675} anchor="start" size="xs" tone="muted" wrap={660} show={s === 2} delay={0.6}>a token only attends to earlier tokens, so its K and V never change</Label>

        {/* 3–4: with the cache */}
        <Place show={cached}>
          <Box x={(cx(0) + cx(NEW - 1)) / 2} y={(KY + VY) / 2} w={cx(NEW - 1) - cx(0) + CELL + 30} h={VY - KY + CELL + 30} tone="success" fill="none" dashed tag="KV cache: computed once, stored" />
          <Counter x={875} y={310} value={1} size="xl" tone="accent" label="PAIRS THIS STEP" />
          <Counter x={875} y={470} value={6} size="xl" tone="success" label="TOTAL, 6 TOKENS" />
          <Label x={X - 30} y={QY} anchor="end" size="sm" tone="accent">Q</Label>
          <Cells x={X} y={QY} cell={CELL} gap={GAP} values={s === 4 ? kv('q') : [null, null, null, null, null, 'q6']} indices={false} highlight={{ [NEW]: 'accent' }} dim={s === 4 ? [0, 1, 2, 3, 4] : []} />
        </Place>
        {s === 3 && <Travel key="append" path={[[cx(NEW), TY + 40], [cx(NEW), KY - 40]]} label="new k, v" tone="accent" duration={1} delay={0.3} absorb />}
        {s === 3 && TOKENS.slice(0, NEW).map((_, i) => <Travel key={`rd-${i}`} path={[[cx(i), VY + 40], [cx(NEW), QY - 45]]} tone="success" w={20} h={20} duration={1} delay={1.5 + i * 0.12} absorb />)}
        <Label x={X} y={665} anchor="start" size="sm" tone="success" wrap={660} show={s === 3} delay={2.4}>q6 is compared with every cached key</Label>
        <Label x={X} y={665} anchor="start" size="sm" tone="accent" wrap={660} show={s === 4}>old queries are never used again: nothing to cache</Label>

        {/* 5: memory per token */}
        <Place show={s === 5}>
          <Label x={80} y={240} anchor="start" size="sm" weight={650}>stored for every token:</Label>
          <Label x={80} y={295} anchor="start" size="sm" mono tone="warning">2 × layers × heads × head size × bytes</Label>
          <Label x={80} y={345} anchor="start" size="sm" mono tone="muted">2 × 32 × 32 × 128 × 2 ≈ 0.5 MB</Label>
          <Label x={80} y={395} anchor="start" size="xs" tone="muted">(K and V · illustrative model shape · 2-byte numbers)</Label>
          <Meter x={80} y={500} w={820} value={0.25} tone="warning" label="one conversation, 1,024 tokens" valueLabel="0.5 GB" delay={0.6} />
          <Meter x={80} y={600} w={820} value={1} tone="warning" label="one conversation, 4,096 tokens" valueLabel="2 GB" delay={1.4} duration={1.6} />
        </Place>

        {/* 6: many conversations */}
        <Place show={s === 6}>
          <Label x={80} y={230} anchor="start" size="sm" weight={650}>GPU memory, 16 conversations of 4,096 tokens</Label>
          <BarChart x={150} y={290} w={520} h={300} max={32} format={(v) => `${v} GB`} bars={[
            { label: 'model weights', value: 14, tone: 'muted' },
            { label: 'KV cache', value: 32, tone: 'warning' },
          ]} />
          <Label x={720} y={360} anchor="start" size="sm" tone="warning" wrap={240} delay={0.8}>the cache, not the weights, limits how many users fit</Label>
          <Label x={720} y={520} anchor="start" size="xs" tone="muted" wrap={240} delay={1.4}>attention still reads every cached key, so steps slow a little as text grows</Label>
        </Place>
      </Dim>

      <Place show={final} delay={0.3}>
        <Box x={500} y={430} w={880} h={300} tone="ink" fill="surface" />
        <Label x={100} y={320} anchor="start" size="md" weight={650}>The KV cache</Label>
        <Label x={100} y={380} anchor="start" size="sm" tone="success">past keys and values never change: store them</Label>
        <Label x={100} y={425} anchor="start" size="sm" tone="accent">each step computes only the new token’s q, k, v</Label>
        <Label x={100} y={470} anchor="start" size="sm" tone="accent">queries are not cached: only the newest is used</Label>
        <Label x={100} y={515} anchor="start" size="sm" tone="warning">cost: memory that grows with every token</Label>
        <Label x={100} y={560} anchor="start" size="sm" tone="warning">2 × layers × heads × head size × bytes</Label>
      </Place>
    </>
  );
}

export default defineChapter({
  title: 'Store what never changes',
  steps: [
    { caption: 'Decode is writing its sixth token, “mat”. Attention compares the new token’s **query** with the **key** (K) of every token, then blends their **values** (V). So it needs K and V for all six tokens.', duration: 12000 },
    { caption: 'Without a cache, each decode step recomputes K and V for every earlier token, in every layer. This step computes six pairs; writing six tokens this way computes 1 + 2 + … + 6 = 21.', duration: 12500 },
    { caption: 'And the recomputed numbers are identical every time. A token only looks at tokens before it, never after, so once its key and value exist, they never change.', duration: 11000 },
    {
      caption: 'The **KV cache** keeps them. Each step computes the query, key and value of the new token only, appends the new key and value, and compares the query with every cached key. Six tokens now cost six pairs, not 21.',
      duration: 14000,
    },
    {
      caption: 'Old queries are never used again: only the newest token asks the question. So there is nothing to gain by storing them. The cache holds keys and values, hence the name.',
      checkpoint: {
        prompt: 'The cache stores keys and values. Why not queries too?',
        options: ['Queries are too big to store', 'Only the newest token’s query is ever used', 'Queries change every step, so caching is unsafe'],
        answer: 1,
        explanation: 'Each step needs one query, the new token’s, compared against all keys. Past queries are never read again.',
      },
      duration: 11500,
    },
    { caption: 'The price is memory. Every token stores a key and a value in every layer and every head: 2 × layers × heads × head size × bytes. For a typical 7-billion-parameter shape that is about 0.5 MB per token, 2 GB at 4,096 tokens.', duration: 14500 },
    { caption: 'Serve 16 such conversations and the cache needs 32 GB, more than the 14 GB of weights. So the KV cache often limits how many users one GPU serves. Attention still reads every cached key, so steps slow a little as text grows.', duration: 14500 },
    { caption: 'Interview answer: the KV cache stores each past token’s keys and values, which never change, so decode computes only the new token’s query, key and value. It trades compute for memory that grows linearly with length.', duration: 12000 },
  ],
  Scene,
});

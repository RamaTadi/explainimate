'use client';
import { Arrow, Box, Dim, Label, Meter, Place, SceneTitle, Table, defineChapter, useLessonClock } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   query heads info · key-value heads (what the cache stores) success
 *   KV cache memory warning · the choice in focus accent · quality risk danger
 * Drawn with 8 query heads; the sizes table uses an illustrative 32-head model.
 */

const H = 8;
const qx = (i: number) => 125 + i * 107;
const QY = 250;
const KY = 440;
type Mode = 'mha' | 'mqa' | 'gqa';
const groupSize = (m: Mode) => (m === 'mha' ? 1 : m === 'gqa' ? 4 : 8);
const kvOf = (m: Mode, i: number) => Math.floor(i / groupSize(m)) * groupSize(m); // index of the shared KV head
const kvX = (m: Mode, k: number) => {
  const g = groupSize(m);
  return (qx(k) + qx(k + g - 1)) / 2;
};

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const final = s === 6;
  const mode: Mode = s <= 1 ? 'mha' : s === 2 ? 'mqa' : 'gqa';
  const heads = s <= 3;
  const kvCount = H / groupSize(mode);

  return (
    <>
      <SceneTitle sub="every query head kept; key-value heads shared">GQA and MQA</SceneTitle>

      <Dim when={final} to={0.08}>
        <Place show={heads}>
          <Label x={40} y={QY - 62} anchor="start" size="sm" tone="info" weight={650}>query heads (8)</Label>
          {Array.from({ length: H }, (_, i) => (
            <Box key={`q${i}`} x={qx(i)} y={QY} w={88} h={60} tone="info" fill="soft" label={`Q${i + 1}`} labelSize="sm" mono />
          ))}
          <Label x={40} y={KY + 62} anchor="start" size="sm" tone="success" weight={650}>{`key-value heads (${kvCount})`}</Label>
          {Array.from({ length: H }, (_, k) =>
            kvOf(mode, k) === k ? (
              <Box key={`kv${k}`} x={kvX(mode, k)} y={KY} w={mode === 'mha' ? 88 : mode === 'gqa' ? 260 : 260} h={60} tone="success" fill="soft" label={mode === 'mha' ? `KV${k + 1}` : mode === 'gqa' ? `group ${k / 4 + 1}: one KV` : 'one KV for all'} labelSize="sm" glow={s === 1 || (s >= 2 && s <= 3)} glowTone={s === 1 ? 'warning' : 'accent'} />
            ) : null,
          )}
          {Array.from({ length: H }, (_, i) => (
            <Arrow key={`a${i}-${mode}`} from={[qx(i), QY + 32]} to={[kvX(mode, kvOf(mode, i)), KY - 32]} tone="faint" delay={s >= 2 ? 0.5 : 0} />
          ))}
          {s === 3 && [0, 4].map((g) => <Box key={`g${g}`} x={(qx(g) + qx(g + 3)) / 2} y={QY} w={4 * 107 - 6} h={84} tone="accent" fill="none" dashed />)}

          <Meter x={60} y={610} w={880} value={1 / groupSize(mode)} tone="warning" label="KV cache per token" valueLabel={mode === 'mha' ? '8 K/V heads: 1×' : mode === 'gqa' ? '2 K/V heads: 1/4' : '1 K/V head: 1/8'} duration={1.4} delay={s >= 2 ? 0.8 : 0} />
          <Label x={500} y={675} size="sm" tone="warning" show={s === 1} delay={0.4}>read on every decode step; limits how many users fit</Label>
          <Label x={500} y={675} size="sm" tone="danger" show={s === 2} delay={1.6}>but every head now sees the same keys and values: quality can drop</Label>
          <Label x={500} y={675} size="sm" tone="accent" show={s === 3} delay={1.6}>each group shares; queries still ask their own questions</Label>
        </Place>

        {/* 4: the spectrum */}
        <Place show={s === 4}>
          <Table
            x={110}
            y={240}
            colW={[200, 190, 180, 210]}
            rowH={64}
            columns={['', 'K/V heads', 'cache', 'quality']}
            rows={[
              ['multi-head', '8', '1×', 'best'],
              ['GQA', '2', '1/4', 'close to best'],
              ['MQA', '1', '1/8', 'can drop'],
            ]}
            highlightRows={{ 1: 'accent' }}
            stagger={0.2}
          />
          <Label x={500} y={560} size="sm" tone="accent" wrap={820} delay={1}>GQA: most of the saving, almost none of the quality loss</Label>
        </Place>

        {/* 5: real sizes */}
        <Place show={s === 5}>
          <Label x={110} y={230} anchor="start" size="sm" weight={650}>32 query heads, 32 layers, head size 128, 2-byte numbers</Label>
          <Table
            x={110}
            y={270}
            colW={[200, 190, 190, 200]}
            rowH={64}
            columns={['', 'K/V heads', 'per token', '4,096 tokens']}
            rows={[
              ['multi-head', '32', '512 KB', '2 GB'],
              ['GQA', '8', '128 KB', '512 MB'],
              ['MQA', '1', '16 KB', '64 MB'],
            ]}
            highlightCols={{ 3: 'warning' }}
            stagger={0.2}
          />
          <Label x={500} y={600} size="sm" tone="success" wrap={820} delay={1}>smaller cache: more conversations fit, and each decode step reads less</Label>
        </Place>
      </Dim>

      <Place show={final} delay={0.3}>
        <Box x={500} y={430} w={880} h={300} tone="ink" fill="surface" />
        <Label x={100} y={320} anchor="start" size="md" weight={650}>GQA and MQA</Label>
        <Label x={100} y={380} anchor="start" size="sm" tone="info">keep every query head</Label>
        <Label x={100} y={425} anchor="start" size="sm" tone="success">MQA: one key-value head for all · GQA: one per group</Label>
        <Label x={100} y={470} anchor="start" size="sm" tone="warning">cache shrinks by query heads ÷ key-value heads</Label>
        <Label x={100} y={515} anchor="start" size="sm" tone="success">more users fit; decode reads less memory</Label>
        <Label x={100} y={560} anchor="start" size="sm" tone="accent">GQA keeps quality close to multi-head attention</Label>
      </Place>
    </>
  );
}

export default defineChapter({
  title: 'Keep the queries, share the keys and values',
  steps: [
    { caption: 'Ordinary **multi-head attention** with 8 heads: each query head has its own key-value head. The KV cache stores all 8 keys and 8 values, for every token, in every layer.', duration: 11000 },
    { caption: 'That cache is the expensive part of decode. It is read on every step, and its size decides how many conversations fit on one GPU. Can we store fewer keys and values without losing the heads?', duration: 11500 },
    { caption: '**Multi-query attention (MQA)**: keep all 8 query heads, but let them share **one** key-value head. The cache becomes 8 times smaller. The catch: every head must now match against the same keys, so quality can drop.', duration: 13500 },
    {
      caption: '**Grouped-query attention (GQA)**: split the 8 query heads into 2 groups of 4, each sharing one key-value head. 2 key-value heads instead of 8: the cache is **4 times** smaller.',
      checkpoint: {
        prompt: '8 query heads are split into 2 groups, each sharing one key-value head. How big is the KV cache compared with multi-head attention?',
        options: ['The same: the query heads did not change', 'A quarter', 'An eighth'],
        answer: 1,
        explanation: 'The cache stores key-value heads only. 2 instead of 8 is a quarter. Query heads are never cached.',
      },
      duration: 12500,
    },
    { caption: 'A spectrum. Multi-head attention has the most freedom and the biggest cache. MQA has the smallest cache but can lose quality. GQA sits between: most of the saving, quality close to multi-head, which is why many current models use it.', duration: 13500 },
    { caption: 'Real sizes for an illustrative 32-head model: multi-head needs 512 KB per token, 2 GB at 4,096 tokens. GQA with 8 key-value heads needs 512 MB; MQA just 64 MB. More users fit, and each memory-bound decode step runs faster.', duration: 14000 },
    { caption: 'Interview answer: MQA and GQA keep every query head but share key-value heads, one for all in MQA, one per group in GQA. The KV cache shrinks by query heads ÷ key-value heads; GQA keeps quality close to multi-head attention.', duration: 12500 },
  ],
  Scene,
});

'use client';
import { Fragment } from 'react';
import { Arrow, Box, Label, SceneTitle, Table, Travel, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   water words info · money words success · "bank" in sentence 1 accent · "bank" in sentence 2 warning
 *   the static (blended) vector muted · problems danger
 * 2D vectors are illustrative; the distances shown are computed from them.
 */

type Pt = readonly [number, number];
const WATER: readonly { w: string; p: Pt }[] = [
  { w: 'river', p: [1.2, 7.2] },
  { w: 'shore', p: [2.3, 8.2] },
  { w: 'water', p: [0.8, 5.9] },
];
const MONEY: readonly { w: string; p: Pt }[] = [
  { w: 'money', p: [7.6, 2.0] },
  { w: 'loan', p: [8.4, 3.3] },
  { w: 'cash', p: [6.6, 1.1] },
];
const STATIC: Pt = [4.6, 4.8];
const BANK1: Pt = [2.6, 6.9];
const BANK2: Pt = [7.2, 3.2];
const dist = (a: Pt, b: Pt) => Math.hypot(a[0] - b[0], a[1] - b[1]);
const nearest = (p: Pt) => Math.min(...[...WATER, ...MONEY].map((w) => dist(w.p, p)));
const fmt = (p: Pt) => `[${p[0].toFixed(1)}, ${p[1].toFixed(1)}]`;

const sx = (x: number) => 100 + x * 64;
const sy = (y: number) => 730 - y * 46;
const P = (p: Pt): [number, number] => [sx(p[0]), sy(p[1])];
const S1 = ['She', 'sat', 'on', 'the', 'river', 'bank'];
const S2 = ['He', 'got', 'a', 'loan', 'from', 'the', 'bank'];

/** Word chips for a sentence; returns the chips' centres. */
function chips(words: readonly string[], x: number) {
  let cx = x;
  return words.map((w) => {
    const wd = Math.max(48, w.length * 14 + 22);
    const mid = cx + wd / 2;
    cx += wd + 6;
    return { w, wd, mid };
  });
}
const C1 = chips(S1, 60);
const C2 = chips(S2, 60);

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const map = c.during(1, 4);
  const ctx = s >= 4;
  const b1 = ctx ? BANK1 : STATIC;
  const b2 = ctx ? BANK2 : STATIC;
  const sentences = c.during(0, 5);
  const wordTone = (w: string, sent: 1 | 2): Tone | undefined => {
    if (w === 'bank') return sent === 1 ? 'accent' : 'warning';
    if (s === 3 && (w === 'river' || w === 'loan')) return sent === 1 ? 'info' : 'success';
    return undefined;
  };

  return (
    <>
      <SceneTitle sub="one vector per word, or one per use of a word?">Static vs contextual</SceneTitle>

      {/* the two sentences */}
      {sentences &&
        [C1, C2].map((row, r) =>
          row.map((ch, i) => {
            const t = wordTone(ch.w, (r + 1) as 1 | 2);
            return <Box key={`${r}-${i}`} x={ch.mid} y={175 + r * 62} w={ch.wd} h={46} label={ch.w} labelSize="sm" tone={t ?? 'muted'} fill={t ? 'soft' : 'surface'} delay={s === 0 ? i * 0.06 + r * 0.4 : 0} />;
          }),
        )}
      {/* attention arcs: neighbours feeding into "bank" */}
      <Arrow from={[C1[4]!.mid, 152]} to={[C1[5]!.mid, 152]} bend={-0.45} tone="info" width="bold" trim={10} show={s === 3} delay={0.4} />
      <Arrow from={[C2[3]!.mid, 214 + 48]} to={[C2[6]!.mid, 214 + 48]} bend={0.3} tone="success" width="bold" trim={10} show={s === 3} delay={0.8} />

      {/* static table panel */}
      <Table columns={['word', 'vector']} rows={[['bank', fmt(STATIC)]]} x={660} y={330} colW={[120, 190]} rowH={52} highlightRows={{ 0: 'ink' }} label="static table" show={c.during(1, 2)} />
      <Label x={815} y={470} size="sm" tone="muted" wrap={300} show={c.during(1, 2)} delay={0.4}>both sentences look up the same row</Label>

      {/* map */}
      {map &&
        [...WATER.map((w) => ({ ...w, tone: 'info' as Tone })), ...MONEY.map((w) => ({ ...w, tone: 'success' as Tone }))].map((w) => (
          <Fragment key={w.w}>
            <Box x={sx(w.p[0])} y={sy(w.p[1])} w={16} h={16} radius={8} fill="solid" tone={w.tone} />
            <Label x={sx(w.p[0]) + 14} y={sy(w.p[1]) - 14} anchor="start" size="sm" tone={w.tone}>{w.w}</Label>
          </Fragment>
        ))}
      <Box x={sx(b1[0])} y={sy(b1[1])} w={24} h={24} radius={12} fill="solid" tone={ctx ? 'accent' : 'muted'} glow={s === 4} glowTone="accent" show={map} />
      <Box x={sx(b2[0])} y={sy(b2[1])} w={24} h={24} radius={12} fill="solid" tone={ctx ? 'warning' : 'muted'} glow={s === 4} glowTone="warning" show={map} />
      <Label x={sx(STATIC[0]) - 20} y={sy(STATIC[1]) + 28} anchor="end" size="sm" weight={650} show={c.during(1, 3)}>bank (both sentences)</Label>
      <Label x={sx(BANK1[0]) + 20} y={sy(BANK1[1]) + 22} anchor="start" size="sm" weight={650} tone="accent" show={s === 4} delay={0.8}>bank, sentence 1</Label>
      <Label x={sx(BANK2[0]) - 20} y={sy(BANK2[1]) + 24} anchor="end" size="sm" weight={650} tone="warning" show={s === 4} delay={0.8}>bank, sentence 2</Label>

      {/* the blend problem */}
      <Arrow from={P(STATIC)} to={P(WATER[0]!.p)} head="none" dashed tone="danger" trim={14} show={s === 2} />
      <Arrow from={P(STATIC)} to={P(MONEY[0]!.p)} head="none" dashed tone="danger" trim={14} show={s === 2} delay={0.3} />
      <Label x={815} y={650} size="sm" tone="danger" wrap={300} show={s === 2} delay={0.6}>{`a blend of both meanings: nearest word ${nearest(STATIC).toFixed(1)} away`}</Label>

      {/* layers */}
      <Box x={815} y={420} w={300} h={110} label="transformer layers" sub="mix in the other words" labelSize="sm" tone="ink" fill="surface" show={c.during(3, 4)} glow={s === 3} />
      {s === 3 && <Travel path={[[C1[5]!.mid, 198], [815, 365]]} tone="accent" w={20} h={20} delay={1} duration={1} absorb />}
      {s === 3 && <Travel path={[[C2[6]!.mid, 260], [815, 365]]} tone="warning" w={20} h={20} delay={1.3} duration={1} absorb />}

      {/* measurement */}
      <Table
        columns={['', 'static', 'contextual']}
        rows={[
          ['bank (river)', fmt(STATIC), fmt(BANK1)],
          ['bank (loan)', fmt(STATIC), fmt(BANK2)],
          ['distance', dist(STATIC, STATIC).toFixed(1), dist(BANK1, BANK2).toFixed(1)],
        ]}
        x={190}
        y={360}
        colW={[200, 210, 210]}
        rowH={60}
        highlightCols={{ 2: 'accent' }}
        show={s === 5}
      />

      {/* where they come from */}
      {s === 6 &&
        [
          { t: 'token id', sub: 'from the tokenizer', tone: 'muted' as Tone },
          { t: 'embedding', sub: 'table: static lookup', tone: 'ink' as Tone },
          { t: 'transformer', sub: 'layers: mix in context', tone: 'accent' as Tone },
          { t: 'contextual', sub: 'vectors: one per use', tone: 'accent' as Tone },
        ].map((b, i) => (
          <Fragment key={b.t}>
            <Box x={125 + i * 250} y={330} w={210} h={100} label={b.t} sub={b.sub} labelSize="sm" tone={b.tone} fill="soft" delay={i * 0.4} />
            {i > 0 && <Arrow from={[125 + (i - 1) * 250 + 107, 330]} to={[125 + i * 250 - 107, 330]} tone="faint" delay={i * 0.4 - 0.2} />}
          </Fragment>
        ))}
      <Label x={500} y={480} size="sm" tone="muted" wrap={820} show={s === 6} delay={1.6}>
        Word2Vec-style models stop at the table. Transformers keep going, so every LLM&apos;s vectors become contextual.
      </Label>
      <Label x={500} y={560} size="sm" tone="muted" wrap={820} show={s === 6} delay={2}>
        Static: cheap lookup, blind to context. Contextual: must run the model, but resolves meaning.
      </Label>

      <Box x={500} y={400} w={860} h={240} tone="accent" fill="soft" show={c.at(7)} />
      <Label x={500} y={345} size="md" weight={650} wrap={780} show={c.at(7)}>
        Static: one vector per word. Contextual: one per use.
      </Label>
      <Label x={500} y={440} size="sm" tone="muted" wrap={780} show={c.at(7)} delay={0.2}>
        A transformer starts from a static lookup, then its layers mix in the surrounding words, so &quot;bank&quot; by a river and &quot;bank&quot; with a loan get different vectors.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'One word, two banks',
  steps: [
    { caption: 'Two sentences, one word: "bank". In the first it is the side of a river. In the second it is a place that lends money. Should the model represent both with the same numbers?', duration: 10500 },
    { caption: 'A **static embedding**, such as Word2Vec, is a fixed table: one row per word. Both sentences look up the same row for "bank", so both get the **same vector**, whatever the sentence says.', duration: 12000 },
    { caption: 'Training saw "bank" next to water words and next to money words, so its one vector is a blend: stranded halfway between the two groups, close to neither meaning.', duration: 11000 },
    { caption: 'A transformer does more. It starts with the same lookup, then runs the whole sentence through its **layers**. Each layer updates every word\'s vector using the other words around it. The mechanism, **attention**, gets its own lessons. Here "river" feeds into the first "bank", "loan" into the second.', duration: 15000 },
    {
      caption: 'After the layers, the two "bank" vectors split apart. The river bank moves toward river and shore; the money bank moves toward loan and cash. These are **contextual embeddings**.',
      checkpoint: {
        prompt: 'After the transformer layers, where does "bank" from "She sat on the river bank" move?',
        options: ['It stays exactly where the static vector was', 'Toward river, shore and water', 'Toward money, loan and cash'],
        answer: 1,
        explanation: 'Its vector has absorbed information from "river", so it moves toward the water words.',
      },
      duration: 12000,
    },
    { caption: 'Compare the numbers. Static: both "bank" vectors are identical, distance 0. Contextual: they are 5.9 apart, in two different neighbourhoods.', duration: 10000 },
    { caption: 'In an LLM the first step is still a static table lookup. Everything after it is contextual. Static vectors are cheap and reusable; contextual vectors need a run of the model, but they resolve what a word means here.', duration: 13000 },
    { caption: 'Interview answer: a static embedding such as Word2Vec gives a word one vector everywhere. A transformer starts from that lookup, then its layers mix in the surrounding words, so "bank" near "river" and "bank" near "loan" get different, contextual vectors.', duration: 13000 },
  ],
  Scene,
});

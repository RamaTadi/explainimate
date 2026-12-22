'use client';
import { BarChart, Box, Counter, Label, Meter, Place, SceneTitle, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   the cost bar warning · the lever being applied accent · levers already applied success
 *   levers still to come faint · quality risks danger · token parts info
 * Illustrative app: 100,000 requests/day, 2,000-token system prompt, 1,000 tokens of context,
 * 500 output tokens, $3 / $15 per million input / output tokens. Computed step by step in Python:
 * 1650 → 1110 (prefix at 10%) → 888 (20% cache hits) → 329 (70% to a 1/10-price model)
 * → 204 (context 600, output 300) → 179 (25% batched at half price).
 */

const COST = [1650, 1110, 888, 329, 204, 179, 179, 179];
const LEVERS = [
  { k: 'prompt caching', sub: 'repeated start at a discount' },
  { k: 'response caching', sub: 'repeats skip the model' },
  { k: 'smaller model', sub: 'for the easy requests' },
  { k: 'fewer tokens', sub: 'shorter context and output' },
  { k: 'batching', sub: 'discount for work that can wait' },
];
const RISK = ['quality unchanged', 'a wrong hit', 'misses hard cases', 'drops a needed fact', 'answers come later'];
const LY = (i: number) => 345 + i * 74;
const PX = 765;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const cost = COST[Math.min(s, 7)]!;
  const leverTone = (i: number): Tone => (s === 6 ? (i === 0 ? 'success' : 'danger') : i + 1 < s ? 'success' : i + 1 === s ? 'accent' : 'faint');

  return (
    <>
      <SceneTitle sub="requests × tokens × price: shrink each factor">Cutting LLM cost</SceneTitle>

      <Place show={s <= 6}>
        <Counter x={940} y={185} anchor="end" size="lg" tone="warning" value={cost} format={(v) => `$${Math.round(v).toLocaleString('en-US')} / day`} />
        <Meter x={60} y={240} w={880} h={22} value={cost / 1650} tone="warning" label="illustrative daily bill" duration={1.4} delay={0.6} />
        {LEVERS.map((l, i) => (
          <Box key={l.k} x={290} y={LY(i)} w={460} h={62} label={s === 6 ? `${l.k}: ${RISK[i]}` : l.k} sub={s === 6 ? undefined : l.sub} labelSize="sm" tone={leverTone(i)} fill={i + 1 === s ? 'soft' : 'surface'} glow={i + 1 === s} glowTone="accent" show={s >= 1} />
        ))}
      </Place>

      {/* 0: measure first */}
      <Place show={s === 0}>
        <Label x={60} y={330} anchor="start" size="sm" weight={650}>
          measure first: cost of one request
        </Label>
        <BarChart
          x={120}
          y={390}
          w={620}
          h={220}
          max={8}
          format={(v) => `$${(v / 1000).toFixed(4)}`}
          bars={[
            { label: 'system prompt', value: 6, tone: 'info' },
            { label: 'context', value: 3, tone: 'info' },
            { label: 'output', value: 7.5, tone: 'warning' },
          ]}
        />
      </Place>

      {/* lever panels on the right */}
      <Place show={s === 1} delay={0.5}>
        <Box x={PX} y={360} w={340} h={70} label="system prompt · 2,000" labelSize="sm" tone="success" fill="soft" />
        <Label x={PX} y={420} size="sm" tone="success">same every time → 10% price</Label>
        <Box x={PX} y={500} w={340} h={70} label="question + context · 1,000" labelSize="sm" tone="info" fill="surface" />
        <Label x={PX} y={560} size="sm" tone="muted">changes → full price</Label>
        <Label x={PX} y={630} size="sm" tone="muted" wrap={360}>fixed text first, changing text last</Label>
      </Place>
      <Place show={s === 2} delay={0.5}>
        <Meter x={600} y={420} w={330} h={20} value={0.2} tone="success" label="repeated questions" valueLabel="20%" />
        <Label x={PX} y={510} size="sm" wrap={330}>served from the cache: no model call</Label>
      </Place>
      <Place show={s === 3} delay={0.5}>
        <Meter x={600} y={400} w={330} h={20} value={0.7} tone="success" label="easy → small model" valueLabel="70%" />
        <Meter x={600} y={500} w={330} h={20} value={0.3} tone="warning" label="hard → large model" valueLabel="30%" delay={0.3} />
        <Label x={PX} y={580} size="sm" wrap={330}>small model: a tenth of the price</Label>
      </Place>
      <Place show={s === 4} delay={0.5}>
        <Label x={600} y={390} anchor="start" size="sm" mono>context 1,000 → 600</Label>
        <Label x={600} y={450} anchor="start" size="sm" mono>output   500 → 300</Label>
        <Label x={PX} y={540} size="sm" wrap={330}>fewer, better chunks; a cap on output length</Label>
      </Place>
      <Place show={s === 5} delay={0.5}>
        <Meter x={600} y={420} w={330} h={20} value={0.25} tone="success" label="can wait (nightly jobs)" valueLabel="25%" />
        <Label x={PX} y={510} size="sm" wrap={330}>batch processing: half price</Label>
      </Place>
      <Place show={s === 6} delay={0.5}>
        <Box x={PX} y={490} w={330} h={250} tone="danger" fill="soft" />
        <Label x={PX} y={490} size="sm" wrap={300}>
          most levers can hurt answers: run the eval set before and after each change
        </Label>
      </Place>

      <Place show={s === 7} delay={0.3}>
        <Box x={500} y={420} w={860} h={250} tone="ink" fill="surface" />
        <Label x={100} y={335} anchor="start" size="sm" weight={650}>
          Cost = requests × tokens × price
        </Label>
        <Label x={100} y={390} anchor="start" size="sm" tone="info">
          measure first: find where the tokens go
        </Label>
        <Label x={100} y={440} anchor="start" size="sm" tone="success">
          caching · smaller model · fewer tokens · batching
        </Label>
        <Label x={100} y={490} anchor="start" size="sm" tone="danger">
          check each change on the eval set
        </Label>
      </Place>
    </>
  );
}

export default defineChapter({
  title: 'Shrink the bill, lever by lever',
  steps: [
    { caption: 'An app serves 100,000 requests a day for **$1,650** (illustrative). Before changing anything, **measure**: per request, the 2,000-token system prompt, the context and the output each cost this much.', duration: 11000 },
    {
      caption: '**Prompt caching**: the system prompt is identical every time, so the provider reuses its processing and bills it at a discount, here 10% of the price. The bill falls to **$1,110**.',
      checkpoint: {
        prompt: 'Prompt caching is turned on. Which part of each request gets cheaper?',
        options: ['The user’s question, which changes every time', 'The identical system prompt at the start', 'The output tokens'],
        answer: 1,
        explanation: 'Prompt caching reuses work on a repeated prompt start. Only text that is identical from the beginning is cached, so put fixed text first and changing text last.',
      },
      duration: 12000,
    },
    { caption: '**Response caching**: 20% of questions are repeats, answered from the cache without calling the model at all. **$888**.', duration: 9000 },
    { caption: 'A **smaller model** handles the 70% of requests that are easy, at a tenth of the price; the large model keeps the hard 30%. The biggest drop here: **$329**.', duration: 10500 },
    { caption: '**Fewer tokens**: retrieve fewer but better chunks (1,000 → 600 tokens) and cap the output (500 → 300). Output tokens cost five times more here. **$204**.', duration: 10500 },
    { caption: '**Batching**: a quarter of the work, such as nightly summaries, can wait hours, and batch processing is half price. **$179** a day, about a ninth of the start.', duration: 10000 },
    { caption: 'The catch: most levers can hurt quality. A small model misses hard cases, trimmed context drops a fact, a cached answer goes stale. Run the **eval set** before and after each change.', duration: 11000 },
    { caption: 'Interview answer: cost is requests × tokens × price. Measure first, then use prompt caching, response caching, a smaller model for easy requests, fewer tokens and batching, checking each change on an eval set.', duration: 10500 },
  ],
  Scene,
});

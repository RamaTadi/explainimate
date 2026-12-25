'use client';
import { Fragment } from 'react';
import { Arrow, BarChart, Box, Cells, Label, Place, Pointer, SceneTitle, Sweep, Timeline, Travel, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   words ink · the word that matters ("keys") info · the RNN hidden state / its guess warning
 *   problems danger · the transformer's direct look accent · the right answer success
 * The fading shares are illustrative: each step keeps 65% of the old trace (0.65^k), computed below.
 */

const WORDS = ['the', 'keys', 'to', 'the', 'old', 'shed', 'by', 'the', 'lake'] as const;
const BLANK = 9;
const WX = (i: number) => 80 + i * 93;
const WY = 220;
const KEEP = 0.65;
const LEFT = WORDS.map((_, i) => KEEP ** (WORDS.length - 1 - i)); // share of word i still in h after "lake"
const H_STATES = [
  [0.1, -0.3, 0.2, 0.0],
  [0.6, 0.4, -0.2, 0.3],
  [0.5, 0.1, 0.4, -0.1],
  [0.2, 0.3, 0.6, 0.2],
  [-0.1, 0.5, 0.3, 0.4],
  [0.3, -0.2, 0.7, 0.1],
  [0.4, 0.0, 0.2, 0.6],
  [0.1, 0.3, -0.4, 0.5],
  [-0.3, 0.6, 0.1, 0.7],
];

function Sentence({ s }: { s: number }) {
  const blankLabel = s === 3 ? 'is' : s >= 6 ? 'are' : '?';
  const blankTone: Tone = s === 3 ? 'danger' : s >= 6 ? 'success' : 'accent';
  return (
    <>
      {WORDS.map((w, i) => (
        <Box key={`w${i}`} x={WX(i)} y={WY} w={82} h={54} label={w} labelSize="sm" mono tone={i === 1 ? 'info' : 'ink'} fill={i === 1 ? 'soft' : 'surface'} />
      ))}
      <Box key="blank" x={WX(BLANK)} y={WY} w={82} h={54} label={blankLabel} labelSize="sm" mono tone={blankTone} fill="soft" dashed={s < 6} glow={s === 6} />
    </>
  );
}

function Scene() {
  const c = useLessonClock();
  const s = c.step;

  return (
    <>
      <SceneTitle sub="one fading memory, read one word at a time">Why RNNs hit a wall</SceneTitle>
      <Place show={s <= 6}>
        <Sentence s={s} />
      </Place>

      {/* 0: the hook */}
      <Arrow from={[WX(BLANK), WY + 30]} to={[WX(1), WY + 30]} bend={-0.3} tone="info" dashed label="8 words back" labelSize="sm" show={s === 0} delay={0.8} />
      <Label x={500} y={480} size="sm" tone="muted" wrap={760} show={s === 0} delay={1.3}>"lake" is singular, "keys" is plural: which one decides the verb?</Label>

      {/* 1: reading one word per step into one memory */}
      {s === 1 && (
        <Sweep values={[0, 8]} duration={6} delay={0.4} ease="linear">
          {(v) => {
            const k = Math.min(8, Math.round(v));
            return (
              <>
                <Pointer x={WX(k)} y={WY + 34} label={`step ${k + 1}`} tone="warning" />
                <Cells values={H_STATES[k]!} x={340} y={460} cell={80} indices={false} highlight={{ 0: 'warning', 1: 'warning', 2: 'warning', 3: 'warning' }} label="hidden state h: the only memory" />
              </>
            );
          }}
        </Sweep>
      )}
      <Label x={500} y={600} size="sm" tone="muted" wrap={780} show={s === 1} delay={1}>same small box every step: new word + old h → rewritten h</Label>

      {/* 2–3: what is left of each word after "lake" */}
      <BarChart
        bars={WORDS.map((w, i) => ({ label: w, value: LEFT[i]!, tone: (i === 1 ? 'info' : i === 8 ? 'warning' : 'muted') as Tone }))}
        x={60} y={340} w={840} h={260} max={1} format={(v) => `${Math.round(v * 100)}%`} yLabel="how much of each word is still in h at the blank (illustrative)" show={c.during(2, 3)}
      />
      <Label x={WX(1) + 40} y={685} size="sm" tone="danger" weight={650} show={s === 2} delay={1}>{`keys: ${Math.round(LEFT[1]! * 100)}% left`}</Label>
      <Box x={700} y={685} w={540} h={60} tone="danger" fill="soft" label={'guess "is": the trace of "keys" has faded'} labelSize="sm" show={s === 3} delay={0.4} />

      {/* 4: limit 2, strictly sequential */}
      <Timeline
        lanes={[
          { id: 'rnn', label: 'RNN', segments: WORDS.map((w, i) => ({ start: i, end: i + 1, tone: 'warning' as Tone, label: `h${i + 1}` })) },
          { id: 'tf', label: 'transformer', segments: [{ start: 0, end: 1, tone: 'accent', label: 'all 9' }] },
        ]}
        x={60} y={360} w={880} laneH={80} domain={[0, 9]} ticks={[0, 3, 6, 9]} tickFormat={(v) => `t=${v}`} labelW={190} show={s === 4}
      />
      <Label x={500} y={600} size="sm" tone="danger" wrap={800} show={s === 4} delay={1}>h9 needs h8, which needs h7…: the GPU waits instead of working in parallel</Label>

      {/* 5: seq2seq attention, a partial fix */}
      {s === 5 && (
        <>
          {WORDS.map((w, i) => (
            <Fragment key={`h${i}`}>
              <Box x={WX(i)} y={420} w={70} h={50} label={`h${i + 1}`} labelSize="sm" mono tone="warning" fill="soft" delay={i * 0.12} />
              {i > 0 && <Arrow from={[WX(i - 1) + 35, 420]} to={[WX(i) - 35, 420]} tone="warning" width="hair" delay={i * 0.12} />}
            </Fragment>
          ))}
          <Box x={WX(BLANK)} y={560} w={110} h={54} label="decoder" labelSize="sm" tone="accent" fill="soft" delay={1.3} />
          <Arrow from={[WX(BLANK) - 56, 560]} to={[WX(1), 448]} bend={-0.12} tone="accent" dashed delay={1.6} />
          <Label x={420} y={640} size="sm" tone="muted" wrap={720} delay={1.9}>seq2seq attention keeps every state to look back at, but they are still built one after another</Label>
        </>
      )}

      {/* 6: the transformer, every word directly available */}
      {s === 6 &&
        WORDS.map((w, i) => (
          <Arrow
            key={`a${i}`}
            from={[WX(BLANK), WY + 28]}
            to={[WX(i), WY + 28]}
            bend={-0.3}
            tone={i === 1 ? 'accent' : 'faint'}
            width={i === 1 ? 'bold' : 'hair'}
            trim={[4, 4]}
            delay={0.3}
          />
        ))}
      <Travel path={[[WX(1), 470], [WX(BLANK) - 30, 470]]} label="plural" tone="info" duration={2.2} delay={1.2} show={s === 6} />
      <Label x={500} y={580} size="sm" tone="accent" wrap={800} show={s === 6} delay={2}>one hop from the blank to "keys", whatever the distance; every position computed at once</Label>

      {/* 7: the price, every pair */}
      {s === 7 && (
        <>
          {[10, 20].map((n, g) => (
            <Fragment key={n}>
              {Array.from({ length: n * n }, (_, k) => (
                <Box key={k} x={(g === 0 ? 170 : 560) + (k % n) * (g === 0 ? 22 : 16)} y={230 + Math.floor(k / n) * (g === 0 ? 22 : 16)} w={g === 0 ? 16 : 11} h={g === 0 ? 16 : 11} radius={2} fill="soft" tone="accent" strokeWidth="hair" delay={g * 0.6} />
              ))}
              <Label x={g === 0 ? 270 : 710} y={g === 0 ? 480 : 580} size="sm" mono tone="accent" delay={g * 0.6}>{`${n} words → ${n * n} pairs`}</Label>
            </Fragment>
          ))}
          <Label x={500} y={650} size="sm" tone="muted" wrap={800} delay={1.4}>the price: double the length, four times the comparisons</Label>
        </>
      )}

      <Box x={500} y={400} w={840} h={240} tone="accent" fill="soft" show={c.at(8)} />
      <Label x={500} y={340} size="md" weight={650} wrap={760} show={c.at(8)}>
        RNN: one fading memory, one step at a time
      </Label>
      <Label x={500} y={430} size="sm" tone="muted" wrap={760} show={c.at(8)} delay={0.2}>
        Transformer: every token stays available through attention, and all positions are computed in parallel.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'One fading memory, one word at a time',
  steps: [
    { caption: 'Fill the blank: "the keys to the old shed by the lake ___". The answer is **are**, because "keys" is plural. But "keys" is eight words back, and the nearest noun, "lake", is singular.', duration: 11000 },
    { caption: 'An RNN reads one word per step. Its only memory is the **hidden state** h, a small fixed-size list of numbers. At every word, h is rewritten from the new word and the old h.', duration: 12000 },
    {
      caption: `Each rewrite squeezes older words into the same small space again, so their trace fades. In this illustrative picture each step keeps 65% of what was there: by the blank, only ${Math.round(LEFT[1]! * 100)}% of "keys" is left, while "lake" is fresh.`,
      checkpoint: {
        prompt: 'When the RNN reaches the blank, which word is its memory most full of?',
        options: ['"keys", because it decides the verb', '"lake", because it was read last', 'All words equally'],
        answer: 1,
        explanation: 'Every step rewrites h, so recent words dominate and early ones fade. Nothing tells the RNN to keep "keys" specially.',
      },
      duration: 13000,
    },
    { caption: 'So the RNN may well guess "is", agreeing with "lake". Gated RNNs such as the LSTM (long short-term memory) slow the fading, but everything still has to squeeze through one vector. That is **limit 1: the bottleneck**.', duration: 12000 },
    { caption: '**Limit 2: strictly sequential.** h9 needs h8, which needs h7, and so on. The words of a sentence cannot be processed at the same time, so graphics processors (GPUs), built to do thousands of things in parallel, mostly wait.', duration: 12500 },
    { caption: 'Seq2seq attention was a partial fix: the decoder could look back at every encoder state, so translation stopped fading. But those states were still built by an RNN, one after another.', duration: 11000 },
    { caption: 'The transformer drops the recurrence. Every word keeps its own vector, and **attention** lets the blank look straight at "keys" in one hop, whatever the distance. All positions are computed at once.', duration: 12500 },
    { caption: 'The price: every word is compared with every other word. 10 words make 100 pairs; 20 words make 400. Double the length, four times the work. That is why long inputs are expensive for transformers.', duration: 11000 },
    { caption: 'Interview answer: RNNs squeeze the whole history into one hidden state that is rewritten each step, so distant words fade, and they must process tokens one after another. Transformers keep every token available through attention and process all positions in parallel.', duration: 12500 },
  ],
  Scene,
});

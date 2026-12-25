'use client';
import { Arrow, Box, Dim, Label, Place, SceneTitle, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   source passages warning · the instruction info · supported links success
 *   an unsupported claim danger · the checker accent
 * Sources and the answer are illustrative.
 */

const SRC = [
  { n: 1, text: 'Pro plan refunds are available within 14 days of purchase.' },
  { n: 2, text: 'Refunds are paid to the original card in 5-7 business days.' },
  { n: 3, text: 'Pro includes email support on weekdays.' },
];
const ANS = [
  { key: 'a1', text: 'You can get a refund within 14 days of buying Pro.', cite: 1, ok: true, from: 2 },
  { key: 'a2', text: 'The money reaches your card in 5-7 business days.', cite: 2, ok: true, from: 3 },
  { key: 'a3', text: 'Annual plans can also be refunded after 30 days.', cite: 3, ok: false, from: 3 },
];
const SX = 240;
const AX = 745;
const RY = (i: number) => 308 + i * 118;
const BW = 400;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const final = s === 7;
  const check = s >= 5 && s <= 6;

  return (
    <>
      <SceneTitle sub="every sentence points to the passage behind it">Grounding and citations</SceneTitle>

      <Dim when={final} to={0.08}>
        <Box x={500} y={180} w={920} h={56} tone="ink" fill="surface" />
        <Label x={500} y={180} size="sm">
          “Can I get a refund on Pro, and how long does it take?”
        </Label>
        <Label x={SX} y={228} size="sm" tone="warning" weight={650}>
          sources in the prompt
        </Label>
        <Label x={AX} y={228} size="sm" tone="ink" weight={650} show={s >= 2}>
          the answer
        </Label>

        {/* numbered source passages */}
        {SRC.map((p, i) => (
          <Place key={p.n} delay={i * 0.25}>
            <Box x={SX} y={RY(i)} w={BW} h={96} tone={s === 4 && i === 2 ? 'danger' : 'warning'} fill="soft" glow={s === 4 && i === 2} glowTone="danger" />
            <Label x={SX - BW / 2 + 16} y={RY(i)} anchor="start" size="sm" mono weight={650} tone="warning">
              {`[${p.n}]`}
            </Label>
            <Label x={SX + 25} y={RY(i)} size="sm" wrap={320}>
              {p.text}
            </Label>
          </Place>
        ))}

        {/* the instruction */}
        <Place show={s === 1}>
          <Box x={AX} y={415} w={BW} h={200} tone="info" fill="soft" />
          <Label x={AX} y={415} size="sm" wrap={350}>
            Answer only from these sources. After each sentence, write [n] for the source that supports it. If they don’t say, answer “I don’t know”.
          </Label>
        </Place>

        {/* answer sentences and their links */}
        {ANS.map((a, i) => {
          const linkTone: Tone = s >= 4 && !a.ok ? 'danger' : 'success';
          return (
            <Place key={a.key} show={s >= a.from} from="right">
              <Box x={AX} y={RY(i)} w={BW} h={96} tone={s >= 4 && !a.ok ? 'danger' : 'ink'} fill={s >= 4 && !a.ok ? 'soft' : 'surface'} glow={s === a.from && a.ok && i === s - 2} glowTone="success" />
              <Label x={AX - 18} y={RY(i)} size="sm" wrap={330}>
                {a.text}
              </Label>
              <Label x={AX + BW / 2 - 28} y={RY(i)} size="sm" mono weight={650} tone={linkTone}>
                {`[${a.cite}]`}
              </Label>
              <Arrow from={[AX - BW / 2, RY(i)]} to={[SX + BW / 2, RY(a.cite - 1)]} tone={a.ok || s < 4 ? linkTone : 'danger'} dashed={!a.ok && s >= 4} delay={0.6} />
            </Place>
          );
        })}
        <Label x={500} y={665} size="sm" tone="danger" wrap={820} show={s === 4} delay={0.8}>
          [3] exists, but it never says that: a real citation on an unsupported claim
        </Label>

        {/* the checker */}
        <Place show={check}>
          <Box x={500} y={668} w={920} h={74} tone="accent" fill="surface" />
          <Label x={70} y={668} anchor="start" size="sm" tone="success">
            ✓ cited ids exist
          </Label>
          <Label x={330} y={668} anchor="start" size="sm" tone="success" delay={0.5}>
            ✓ [1], [2] support
          </Label>
          <Label x={580} y={668} anchor="start" size="sm" tone="danger" weight={650} delay={1}>
            ✗ sentence 3 unsupported
          </Label>
        </Place>
        <Label x={AX} y={RY(2) + 76} size="sm" tone="danger" show={s === 6}>
          remove it, or say “I don’t know”
        </Label>
      </Dim>

      <Place show={final} delay={0.3}>
        <Box x={500} y={430} w={860} h={250} tone="ink" fill="surface" />
        <Label x={100} y={345} anchor="start" size="sm" weight={650}>
          Grounding and citing
        </Label>
        <Label x={100} y={400} anchor="start" size="sm" tone="warning">
          answer from numbered passages in the prompt
        </Label>
        <Label x={100} y={450} anchor="start" size="sm" tone="success">
          [n] after each sentence: every claim traceable
        </Label>
        <Label x={100} y={500} anchor="start" size="sm" tone="accent">
          check: the source exists and really supports it
        </Label>
      </Place>
    </>
  );
}

export default defineChapter({
  title: 'Every claim linked to a source',
  steps: [
    { caption: '**Grounding**: the model answers from source text you put in the prompt, not from memory. Here, three passages from the help centre, each **numbered** (illustrative).', duration: 9500 },
    { caption: 'The instruction: answer only from these sources, write **[n]** after each sentence for the passage that supports it, and say “I don’t know” if they don’t cover it.', duration: 10000 },
    { caption: 'First sentence: a refund within 14 days. It cites [1], and the line leads to passage [1], which says exactly that. **Supported.**', duration: 9000 },
    { caption: 'Second sentence: 5-7 business days to reach the card. It cites [2], and passage [2] backs it. A third sentence follows, citing [3]. Every claim now points somewhere: it is **traceable**.', duration: 10500 },
    {
      caption: 'Look at the third sentence: annual plans refunded after 30 days. But [3] only talks about email support. A real citation is attached to a claim **no source makes**.',
      checkpoint: {
        prompt: 'Sentence 3 cites [3], and passage [3] exists. Is sentence 3 grounded?',
        options: ['Yes: it has a valid citation', 'Not necessarily: check that [3] actually says it', 'Yes, if the model sounds confident'],
        answer: 1,
        explanation: 'A citation only points somewhere. Passage [3] is about email support and says nothing about annual-plan refunds, so the sentence is unsupported.',
      },
      duration: 11500,
    },
    { caption: 'So checking takes two tests. Do the cited ids exist? That is a cheap code check. Does each passage really **support** its sentence? Use word overlap, a second model as a judge, or human review.', duration: 11500 },
    { caption: 'Sentence 3 fails, so it is removed, rewritten, or replaced with “I don’t know”. The share of sentences that pass is a quality score you can track.', duration: 9500 },
    { caption: 'Interview answer: grounding means answering from supplied source passages instead of memory. Number the passages, ask for [n] after each sentence, then check that each cited passage exists and really supports its sentence.', duration: 11000 },
  ],
  Scene,
});

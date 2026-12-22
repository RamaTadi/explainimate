'use client';
import { Arrow, Box, Label, Place, SceneTitle, Travel, defineChapter, useLessonClock, type Point, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   users and their use ink · feedback signals info · human review warning
 *   eval set accent · improvement (training / prompt) data success · pitfalls danger
 * Rates are illustrative.
 */

const NODES: { id: string; label: string; sub: string; at: Point; tone: Tone }[] = [
  { id: 'use', label: 'users use the app', sub: 'every request traced', at: [500, 195], tone: 'ink' },
  { id: 'feedback', label: 'feedback', sub: 'thumbs, edits, retries', at: [810, 350], tone: 'info' },
  { id: 'review', label: 'review and label', sub: 'what was really wrong?', at: [730, 610], tone: 'warning' },
  { id: 'data', label: 'eval set + fixes', sub: 'tests and training data', at: [270, 610], tone: 'accent' },
  { id: 'ship', label: 'ship a better version', sub: 'measured on the eval set', at: [190, 350], tone: 'success' },
];
const LOOP: Point[] = [...NODES.map((n) => n.at), NODES[0]!.at];
const active = (s: number) => ({ 0: 'use', 1: 'feedback', 2: 'review', 3: 'data', 4: 'ship' } as Record<number, string>)[s] ?? null;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const wheel = s <= 4;
  const on = active(s);

  return (
    <>
      <SceneTitle sub="real use, cleaned up, makes the next version better">The data flywheel</SceneTitle>

      <Place show={wheel}>
        {NODES.map((n, i) => {
          const next = NODES[(i + 1) % NODES.length]!;
          return <Arrow key={`a-${n.id}`} from={n.at} to={next.at} bend={-0.18} trim={[95, 95]} tone="muted" delay={s === 0 ? 0.3 + i * 0.2 : 0} />;
        })}
        {NODES.map((n, i) => (
          <Box key={n.id} x={n.at[0]} y={n.at[1]} w={270} h={86} label={n.label} sub={n.sub} labelSize="sm" tone={n.tone} fill={on === n.id ? 'soft' : 'surface'} glow={on === n.id} glowTone={n.tone} delay={s === 0 ? i * 0.2 : 0} />
        ))}
      </Place>

      {/* the centre panel explains the active stage */}
      <Place show={s === 1} delay={0.6}>
        <Label x={500} y={430} size="sm" tone="info" weight={650}>explicit: thumbs, ratings · implicit: edits, retries, gave up</Label>
        <Label x={500} y={490} size="sm" wrap={640}>an edit is a better answer, written by the user</Label>
      </Place>
      <Place show={s === 2} delay={0.6}>
        <Label x={500} y={430} size="sm" wrap={640}>people read flagged cases, maybe helped by an LLM judge they spot-check</Label>
        <Label x={500} y={510} size="sm" tone="warning" wrap={640}>bad retrieval · wrong format · made-up fact</Label>
      </Place>
      <Place show={s === 3} delay={0.6}>
        <Label x={500} y={410} size="sm" tone="danger" weight={650} delay={0.9}>keep them separate</Label>
        <Box x={380} y={490} w={220} h={90} label="eval set" sub="failures → tests" labelSize="sm" tone="accent" fill="soft" />
        <Box x={620} y={490} w={220} h={90} label="fix data" sub="prompts, fine-tuning" labelSize="sm" tone="success" fill="soft" delay={0.3} />
      </Place>

      {/* 4: the wheel spins */}
      {s === 4 && <Travel key="spin1" path={LOOP} tone="info" w={26} h={26} duration={4.5} glow />}
      {s === 4 && <Travel key="spin2" path={LOOP} tone="info" w={20} h={20} duration={4.5} delay={2.2} />}
      <Label x={500} y={470} size="sm" wrap={640} show={s === 4} delay={0.8}>
        more use → more data → a better app → more use
      </Label>

      {/* 5: pitfalls */}
      <Place show={s === 5}>
        <Box x={500} y={410} w={900} h={460} tone="danger" fill="surface" />
        <Label x={90} y={230} anchor="start" size="sm" weight={650} tone="danger">
          what goes wrong with feedback
        </Label>
        {[
          'selection bias: few people click, mostly the unhappy ones',
          'thumbs up ≠ correct: confident or flattering answers win',
          'noisy labels: a thumbs-down may be about speed',
          'training on merely accepted answers bakes in mistakes',
          'privacy: needs consent and redaction before training',
        ].map((t, i) => (
          <Label key={t} x={90} y={300 + i * 68} anchor="start" size="sm" wrap={820} delay={0.3 + i * 0.3}>
            {t}
          </Label>
        ))}
      </Place>

      <Place show={s === 6} delay={0.3}>
        <Box x={500} y={420} w={860} h={250} tone="ink" fill="surface" />
        <Label x={100} y={335} anchor="start" size="sm" weight={650}>
          Data flywheel
        </Label>
        <Label x={100} y={390} anchor="start" size="sm" tone="info">
          log use and feedback, then review and label it
        </Label>
        <Label x={100} y={440} anchor="start" size="sm" tone="accent">
          failures → eval cases; corrections → fixes
        </Label>
        <Label x={100} y={490} anchor="start" size="sm" tone="danger">
          feedback is biased: confirm on the eval set
        </Label>
      </Place>
    </>
  );
}

export default defineChapter({
  title: 'Use, feedback, review, improve',
  steps: [
    { caption: 'A deployed app produces data with every request. The **data flywheel** turns that use into a better app in a loop of five stages.', duration: 8500 },
    { caption: '**Feedback** comes in two kinds. Explicit: thumbs and ratings. Implicit: the user **edits** the answer, retries or gives up. An edit is gold: it is a better answer, written by the user.', duration: 11000 },
    { caption: 'Raw feedback is noisy, so people **review and label** flagged cases (sometimes helped by an LLM judge they spot-check) and group the failures by cause.', duration: 10000 },
    { caption: 'Confirmed failures become **eval cases**, so the next version is tested against them. Corrections become **fix data**: few-shot examples, prompt changes, fine-tuning. Keep the two separate, or test scores lie.', duration: 12000 },
    { caption: 'Ship the improved version, measure it on the eval set, and the wheel turns again: more use, more data, a better app.', duration: 9000 },
    {
      caption: 'Feedback is biased: few people click, mostly the unhappy ones; thumbs-up rewards confidence, not correctness; and user data needs consent. A falling thumbs-down rate alone proves little.',
      checkpoint: {
        prompt: 'After an update the thumbs-down rate falls from 8% to 4%. Does that prove answers got better?',
        options: ['Yes, users are clearly happier', 'No: check the eval set, since fewer clicks or friendlier wording can also explain it', 'Yes, if the update was a bigger model'],
        answer: 1,
        explanation: 'Feedback is a biased, noisy signal. Fewer people clicking, or more confident-sounding answers, can lower thumbs-down without better answers. Confirm on the eval set.',
      },
      duration: 12500,
    },
    { caption: 'Interview answer: log use and feedback, review and label it, turn failures into eval cases and corrections into prompt or training data, then ship and re-measure. Treat feedback as biased and respect privacy.', duration: 10500 },
  ],
  Scene,
});

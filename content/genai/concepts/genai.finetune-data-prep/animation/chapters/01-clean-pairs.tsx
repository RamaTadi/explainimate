'use client';
import { Arrow, Box, CodeBlock, Counter, Label, Meter, Place, SceneTitle, Swimlane, defineChapter, useLessonClock } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   raw, messy records warning · records that must go danger · cleaning steps info
 *   clean instruction-response pairs success · held-out test set accent
 * Colour says WHO; brightness (dim / glow) says WHERE TO LOOK.
 * Counts are illustrative.
 */

const RAW = [
  { id: 'dup', text: 'Reset password? (same ticket ×40)', bad: 'duplicate' },
  { id: 'pii', text: 'My number is 555-0142, call me', bad: 'personal data' },
  { id: 'idk', text: 'Agent: idk, try restarting', bad: 'sloppy answer' },
  { id: 'ok1', text: 'Wrong address → Billing, Edit', bad: '' },
  { id: 'ok2', text: 'Refund → Orders, Request refund', bad: '' },
];
const STEPS = ['remove duplicates', 'remove personal data', 'drop bad answers', 'rewrite in one style'];
const RY = (i: number) => 235 + i * 95;

const CODE = `{"messages": [
  {"role": "user",
   "content": "My invoice shows the wrong address."},
  {"role": "assistant",
   "content": "Sorry! 1. Open Billing. 2. Edit the address."}
]}`;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const raw = s === 0 || s === 2;
  return (
    <>
      <SceneTitle sub="turn messy raw logs into a small, clean, consistent set">Preparing fine-tuning data</SceneTitle>

      {/* raw records */}
      <Place show={raw}>
        <Label x={180} y={175} size="sm" tone="warning" weight={650}>
          raw support logs
        </Label>
        {RAW.map((r, i) => {
          const dropped = s === 2 && r.bad !== '';
          return (
            <Place key={r.id}>
              <Box x={180} y={RY(i)} w={320} h={70} tone={dropped ? 'danger' : 'warning'} fill="soft" dashed={dropped} glow={dropped} glowTone="danger" delay={s === 2 ? 0.6 + i * 0.4 : 0.2 + i * 0.15} />
              <Label x={180} y={RY(i)} size="sm" wrap={290} tone={dropped ? 'faint' : 'ink'} delay={s === 2 ? 0.6 + i * 0.4 : 0.2 + i * 0.15}>
                {r.text}
              </Label>
            </Place>
          );
        })}
      </Place>
      <Place show={s === 0}>
        {RAW.filter((r) => r.bad).map((r, i) => (
          <Label key={r.id} x={370} y={RY(i)} anchor="start" size="sm" tone="danger" delay={1 + i * 0.4}>
            ← {r.bad}
          </Label>
        ))}
      </Place>

      {/* step 1: the target shape */}
      <Place show={s === 1}>
        <CodeBlock code={CODE} x={60} y={190} w={880} size="sm" title="one training example: instruction → response" highlight={[3, 5]} focus delay={0.2} />
        <Label x={500} y={580} size="sm" tone="success" wrap={860} delay={1}>
          every example has the same shape and shows exactly the answer you want
        </Label>
        <Label x={500} y={650} size="sm" tone="muted" wrap={860} delay={1.6}>
          use the same chat format later when you call the model
        </Label>
      </Place>

      {/* step 2: cleaning steps and the clean output */}
      <Place show={s === 2}>
        {STEPS.map((t, i) => (
          <Box key={t} x={505} y={250 + i * 100} w={260} h={70} label={t} labelSize="sm" tone="info" fill="soft" delay={0.3 + i * 0.4} />
        ))}
        <Arrow from={[342, 410]} to={[372, 410]} tone="muted" />
        <Arrow from={[638, 410]} to={[672, 410]} tone="muted" delay={2} />
        <Label x={830} y={175} size="sm" tone="success" weight={650} delay={2}>
          clean pairs
        </Label>
        {['wrong address', 'refund'].map((t, i) => (
          <Box key={t} x={830} y={260 + i * 110} w={260} h={80} label={t} sub="apology + numbered steps" labelSize="sm" tone="success" fill="soft" glow glowTone="success" delay={2.4 + i * 0.3} />
        ))}
      </Place>

      {/* step 3: counts */}
      <Place show={s === 3}>
        <Counter x={280} y={330} value={10000} size="xl" tone="warning" label="RAW LOGS" />
        <Arrow from={[430, 330]} to={[570, 330]} tone="info" delay={0.6} />
        <Counter x={720} y={330} value={1200} size="xl" tone="success" label="CLEAN PAIRS" delay={0.9} />
        <Label x={500} y={480} size="sm" tone="muted" delay={1.4}>
          illustrative counts
        </Label>
      </Place>

      {/* step 4: quality beats quantity */}
      <Place show={s === 4}>
        <Swimlane x={60} y={170} w={420} h={430} title="train on 10,000 raw" tone="warning" active />
        <Swimlane x={520} y={170} w={420} h={430} title="train on 1,200 clean" tone="success" active />
        {['copies “idk, try restarting”', 'repeats a phone number', 'rambles in five styles'].map((t, i) => (
          <Box key={t} x={270} y={300 + i * 95} w={360} h={70} label={t} labelSize="sm" tone="danger" fill="soft" delay={0.5 + i * 0.3} />
        ))}
        {['apology + numbered steps', 'no personal data', 'one consistent style'].map((t, i) => (
          <Box key={t} x={730} y={300 + i * 95} w={360} h={70} label={t} labelSize="sm" tone="success" fill="soft" delay={1.4 + i * 0.3} />
        ))}
        <Label x={500} y={660} size="sm" tone="ink" wrap={880} delay={2.4}>
          fine-tuning imitates every example, mistakes included
        </Label>
      </Place>

      {/* step 5: how much, and variety */}
      <Place show={s === 5}>
        <Meter x={120} y={250} w={760} h={26} value={0.35} tone="success" label="good, varied examples: hundreds to a few thousand" duration={1.4} />
        <Label x={500} y={330} size="sm" tone="muted" delay={0.8}>
          a rule of thumb, not a law
        </Label>
        <Label x={500} y={430} size="sm" tone="ink" weight={650} delay={1.2}>
          cover the inputs real users send
        </Label>
        {['billing', 'login', 'refunds', 'angry user', 'typos'].map((t, i) => (
          <Box key={t} x={150 + i * 175} y={510} w={160} h={56} label={t} labelSize="sm" tone="success" fill="soft" delay={1.5 + i * 0.2} />
        ))}
      </Place>

      {/* step 6: hold out a test set */}
      <Place show={s === 6}>
        <Box x={455} y={330} w={810} h={80} label="train: 90%" labelSize="md" tone="success" fill="soft" />
        <Box x={910} y={330} w={90} h={80} label="test" labelSize="sm" tone="accent" fill="solid" glow delay={0.6} />
        <Label x={910} y={410} size="sm" tone="accent" delay={0.8}>
          10%
        </Label>
        <Label x={500} y={500} size="sm" tone="ink" wrap={860} delay={1.2}>
          never trained on: score the base and the fine-tuned model on these
        </Label>
      </Place>

      {/* step 7: interview card */}
      <Place show={s === 7} delay={0.3}>
        <Box x={500} y={420} w={860} h={290} tone="ink" fill="surface" />
        <Label x={100} y={320} anchor="start" size="sm" weight={650}>
          instruction → response pairs, one format
        </Label>
        <Label x={100} y={372} anchor="start" size="sm" tone="info">
          dedupe, strip personal data, drop bad answers
        </Label>
        <Label x={100} y={424} anchor="start" size="sm" tone="success">
          a few thousand good, varied examples beat many messy ones
        </Label>
        <Label x={100} y={476} anchor="start" size="sm" tone="accent">
          hold out a test set to prove it helped
        </Label>
      </Place>
    </>
  );
}

export default defineChapter({
  title: 'From messy logs to clean instruction-response pairs',
  steps: [
    { caption: 'You want to fine-tune a model on your support logs. Raw logs are messy: the same ticket forty times, customers\' phone numbers, and some answers that are simply bad.', duration: 10000 },
    { caption: 'The target is a set of **instruction-response pairs**: the input the model will see and the exact answer you want, every example in the same chat format.', duration: 10000 },
    { caption: 'Cleaning: **remove duplicates**, **remove personal data** the model could repeat later, **drop wrong or sloppy answers**, and rewrite what is left into the one style you want.', duration: 12000 },
    { caption: 'The set shrinks a lot: here 10,000 raw logs become 1,200 clean pairs (illustrative). That feels like a loss. Is it?', duration: 8500 },
    {
      caption: 'No. Fine-tuning teaches the model to **imitate every example**. The raw set teaches the agents\' mistakes, leaked details and five different styles. The clean set teaches one good behaviour.',
      checkpoint: {
        prompt: 'Which trains the better support model: 10,000 raw logs or 1,200 cleaned pairs?',
        options: ['10,000 raw: more data always wins', '1,200 clean: the model copies whatever it sees', 'They end up the same'],
        answer: 1,
        explanation: 'Fine-tuning imitates its examples, bad ones included. A smaller set of correct, consistent answers teaches the behaviour you actually want.',
      },
      duration: 12000,
    },
    { caption: 'How much? For a format, style or narrow task, a few hundred to a few thousand good examples is often enough. **Variety** matters more than count: cover the inputs real users send, awkward ones too.', duration: 12000 },
    { caption: 'Finally, **hold out** a test set, say 10%, that is never trained on. Comparing the base and fine-tuned model on it shows whether fine-tuning really helped.', duration: 9500 },
    { caption: 'Interview answer: use instruction-response pairs in one consistent format. Clean them: dedupe, strip personal data, drop bad answers. A few thousand good, varied examples beat many messy ones, and a held-out test set proves the gain.', duration: 12000 },
  ],
  Scene,
});

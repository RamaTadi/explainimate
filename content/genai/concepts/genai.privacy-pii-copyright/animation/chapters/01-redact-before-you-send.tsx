'use client';
import { Arrow, Box, Dim, Label, Place, SceneTitle, Swimlane, Table, Travel, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   your system info · the model provider ink · real PII danger
 *   placeholders success · data in flight warning · the redactor accent
 * The ticket, names and card number are made up.
 */

const PII = [
  { real: 'Ana Ruiz', tag: '[NAME_1]' },
  { real: 'ana.ruiz@mail.com', tag: '[EMAIL_2]' },
  { real: '4111 1111 1111 1111', tag: '[CARD_3]' },
];
const COPIES = ['request logs', 'staff review', 'training?'];
const MINE = ['your logs', 'vector store', 'cache'];
const LAYERS: readonly [string, Tone][] = [
  ['send only the fields the task needs', 'info'],
  ['redact PII into placeholders', 'success'],
  ['names need a PII-detection model; it still misses some', 'danger'],
  ['contract: no training, short retention', 'ink'],
  ['most sensitive data: self-host the model', 'info'],
];
const chipY = (i: number) => 270 + i * 62;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const final = s === 7;
  const redacted = s >= 3;
  const lanesDim = s >= 6;

  return (
    <>
      <SceneTitle sub="everything in a prompt leaves your system">Privacy and PII</SceneTitle>

      <Dim when={lanesDim} to={0.04}>
        <Swimlane x={20} y={150} w={500} h={590} title="your system" tone="info" active={s === 0 || s === 2 || s === 3 || s === 5} />
        <Swimlane x={545} y={150} w={435} h={590} title="model provider" tone="ink" active={s === 1 || s === 4} />

        {/* the ticket */}
        <Label x={270} y={222} size="sm" tone="muted">support ticket</Label>
        {PII.map((p, i) => (
          <Box key={p.real} x={270} y={chipY(i)} w={400} h={50} label={redacted ? p.tag : p.real} labelSize="sm" mono tone={redacted ? 'success' : 'danger'} fill="soft" glow={s === 0 || s === 3} glowTone={redacted ? 'success' : 'danger'} delay={redacted ? 0.8 + i * 0.25 : i * 0.2} />
        ))}
        <Label x={270} y={470} size="sm" tone="danger" wrap={420} show={s === 0} delay={0.8}>PII: data that points to a real person</Label>

        {/* step 1: raw prompt goes out */}
        {s === 1 && <Travel key="raw" path={[[490, 330], [650, 330]]} tone="warning" label="prompt" w={100} duration={1} delay={0.3} absorb />}
        {COPIES.map((t, i) => (
          <Box key={t} x={762} y={300 + i * 100} w={340} h={74} label={t} sub={s === 1 ? 'holds the real PII' : 'holds placeholders only'} labelSize="sm" tone={s === 1 ? 'danger' : 'success'} fill="soft" show={s === 1 || s === 4} delay={1.2 + i * 0.3} />
        ))}
        <Label x={762} y={630} size="sm" tone="muted" wrap={380} show={s === 1} delay={2.4}>what is kept depends on the provider’s terms</Label>

        {/* step 2: your own side leaks too */}
        {MINE.map((t, i) => (
          <Box key={t} x={270} y={500 + i * 70} w={300} h={56} label={t} labelSize="sm" tone="danger" fill="soft" show={s === 2} delay={0.3 + i * 0.3} />
        ))}
        <Label x={762} y={430} size="sm" tone="muted" wrap={360} show={s === 2} delay={1.4}>and a model with one customer’s data in context may repeat it to another</Label>

        {/* step 3: redaction */}
        <Box x={270} y={465} w={300} h={56} label="redactor" labelSize="sm" tone="accent" fill="soft" glow show={s === 3} />
        <Table columns={['placeholder', 'real value']} rows={PII.map((p) => [p.tag, p.real])} x={35} y={565} colW={[165, 300]} rowH={40} label="mapping: never leaves" show={s >= 3 && s <= 5} delay={s === 3 ? 1.6 : 0} />

        {/* step 4: placeholders go out */}
        {s === 4 && <Travel key="safe" path={[[490, 330], [650, 330]]} tone="warning" label="prompt" w={100} duration={1} delay={0.3} absorb />}
        <Label x={762} y={630} size="sm" tone="success" wrap={380} show={s === 4} delay={2.2}>the model can still do the task</Label>

        {/* step 5: reply comes back and is restored locally */}
        <Box x={762} y={330} w={380} h={56} label="Dear [NAME_1], refund sent" labelSize="sm" tone="success" fill="soft" show={s === 5} />
        {s === 5 && <Travel key="back" path={[[650, 420], [490, 420]]} tone="warning" label="reply" w={84} duration={1} delay={0.6} absorb />}
        <Arrow from={[600, 420]} to={[525, 420]} tone="faint" show={s === 5} />
        <Box x={270} y={460} w={420} h={56} label="Dear Ana Ruiz, refund sent" labelSize="sm" tone="info" fill="soft" glow glowTone="info" show={s === 5} delay={1.7} />
      </Dim>

      {/* step 6: other layers */}
      {LAYERS.map(([t, tone], i) => (
        <Box key={t} x={500} y={250 + i * 80} w={820} h={62} label={t} labelSize="sm" tone={tone} fill="soft" show={s === 6} delay={i * 0.3} />
      ))}

      <Place show={final} delay={0.3}>
        <Box x={500} y={420} w={860} h={260} tone="ink" fill="surface" />
        <Label x={100} y={335} anchor="start" size="sm" weight={650}>Everything in a prompt goes to a third party</Label>
        <Label x={100} y={390} anchor="start" size="sm" tone="info">minimise what you send</Label>
        <Label x={100} y={445} anchor="start" size="sm" tone="success">redact PII, keep the mapping on your side</Label>
        <Label x={100} y={500} anchor="start" size="sm" tone="accent">no-training contract, or self-host the most sensitive</Label>
      </Place>
    </>
  );
}

export default defineChapter({
  title: 'Redact before you send',
  steps: [
    { caption: 'A support ticket holds **PII**, personally identifiable information: data that points to a real person, such as a name, an email address and a card number.', duration: 10000 },
    { caption: 'Send the ticket to a hosted model as-is and the provider receives all of it. Depending on its terms, copies may sit in request logs, be read by reviewers, or be used for training.', duration: 11500 },
    { caption: 'Your own side leaks too: prompts land in your logs, vector store and cache. And a model holding one customer’s data in its context can repeat it to someone else.', duration: 11000 },
    {
      caption: 'The fix is to **redact** before the call. A redactor swaps each piece of PII for a placeholder and keeps a mapping from placeholder to real value. The mapping stays on your server.',
      checkpoint: {
        prompt: 'To draft a refund reply, which real values does the model actually need?',
        options: ['All three: name, email and card number', 'None: placeholders are enough for the task', 'Only the card number'],
        answer: 1,
        explanation: 'The model needs to know that there is a customer and a card, not who they are. Placeholders carry that, and the real values stay on your side.',
      },
      duration: 12000,
    },
    { caption: 'Now only placeholders leave. Whatever the provider keeps holds no real PII, and the model can still read the ticket and write a reply.', duration: 10000 },
    { caption: 'The reply comes back with placeholders in it. Your code looks them up in the mapping and puts the real name back, locally.', duration: 10000 },
    { caption: 'Redaction is one layer. Send only the fields the task needs; names need a PII-detection model, which still misses some; pick a contract with no training and short retention; self-host the most sensitive work.', duration: 12500 },
    { caption: 'Interview answer: everything in a prompt goes to a third party. Minimise what you send, redact PII into placeholders and keep the mapping on your side, choose providers that don’t train on or keep your data, and self-host the most sensitive work.', duration: 12000 },
  ],
  Scene,
});

'use client';
import { Box, Label, NetNode, SceneTitle, Table, Travel, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   a request in flight info · internal column info · PII column warning
 *   allowed success · denied danger · owner accent
 */

const COLS: { name: string; cls: 'internal' | 'PII' }[] = [
  { name: 'id', cls: 'internal' },
  { name: 'country', cls: 'internal' },
  { name: 'signup_date', cls: 'internal' },
  { name: 'email', cls: 'PII' },
  { name: 'phone', cls: 'PII' },
];
const GX = 440;
const DX = 810;
const AY = 240; // analyst lane
const SY = 400; // support lane
const RULES = ['analyst → internal', 'support → internal + PII', 'others → nothing'];

/* request s: [who, column, allowed] */
const REQ: Record<number, { y: number; col: string; ok: boolean }> = {
  3: { y: AY, col: 'country', ok: true },
  4: { y: AY, col: 'email', ok: false },
  5: { y: SY, col: 'email', ok: true },
};
const LOG = [
  ['analyst', 'country', 'allowed'],
  ['analyst', 'email', 'denied'],
  ['support', 'email', 'allowed'],
];

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const main = s <= 5;
  const req = REQ[s];
  const logRows = s >= 3 ? LOG.slice(0, Math.min(3, s - 2)) : [];
  const target = req ? COLS.findIndex((k) => k.name === req.col) : -1;

  return (
    <>
      <SceneTitle sub="who owns it, how sensitive it is, who may read it, and a record of every request">Data governance</SceneTitle>

      {/* people */}
      <NetNode kind="user" x={110} y={AY} label="analyst" size={80} show={main} />
      <NetNode kind="user" x={110} y={SY} label="support agent" size={80} show={main} />

      {/* the dataset */}
      <Box x={DX} y={330} w={300} h={300} tone="muted" fill="surface" show={main} />
      <Label x={DX - 130} y={205} anchor="start" size="md" mono weight={700} show={main}>
        customers
      </Label>
      <Label x={DX - 130} y={242} anchor="start" size="sm" tone="accent" show={s >= 1 && main} delay={0.4}>
        owner: CRM team
      </Label>
      {COLS.map((k, i) => {
        const tagTone: Tone = s >= 1 ? (k.cls === 'PII' ? 'warning' : 'info') : 'faint';
        const hit = i === target;
        return (
          <g key={k.name}>
            <Label x={DX - 130} y={290 + i * 36} anchor="start" size="sm" mono tone={hit ? (req!.ok ? 'success' : 'danger') : 'ink'} weight={hit ? 700 : 500} show={main}>
              {k.name}
            </Label>
            <Label x={DX + 130} y={290 + i * 36} anchor="end" size="xs" tone={tagTone} show={s >= 1 && main} delay={0.8 + i * 0.15}>
              {k.cls}
            </Label>
          </g>
        );
      })}

      {/* the policy gate */}
      <Box x={GX} y={330} w={230} h={300} label={s >= 2 ? undefined : 'no rules yet'} labelSize="sm" tone={s >= 2 ? 'ink' : 'faint'} fill="surface" dashed={s < 2} show={main} />
      <Label x={GX} y={205} size="sm" weight={700} show={s >= 2 && main}>
        access policy
      </Label>
      {RULES.map((r, i) => (
        <Label key={r} x={GX} y={250 + i * 36} size="xs" tone={req && ((req.y === AY && i === 0) || (req.y === SY && i === 1)) ? 'ink' : 'muted'} show={s >= 2 && main} delay={0.4 + i * 0.3}>
          {r}
        </Label>
      ))}
      <Label x={500} y={540} size="sm" tone="muted" wrap={860} show={s === 0} delay={0.8}>
        without rules: anyone reads emails, copies spread, nobody knows who saw what
      </Label>
      <Label x={500} y={540} size="sm" tone="muted" wrap={860} show={s === 2} delay={1.4}>
        least privilege: each role gets only what its job needs
      </Label>

      {/* the request in flight */}
      {req && (
        <Travel key={s} path={[[160, req.y], [DX - 150, req.y]]} until={req.ok ? 1 : (GX - 115 - 60 - 160) / (DX - 150 - 160)} label={req.col} tone="info" duration={2.2} delay={0.5} w={110} absorb={req.ok} />
      )}
      {req && (
        <Label x={GX} y={430} size="md" weight={700} tone={req.ok ? 'success' : 'danger'} show delay={1.6}>
          {req.ok ? 'ALLOW' : 'DENY'}
        </Label>
      )}

      {/* audit log */}
      <Table
        x={150}
        y={560}
        label="audit log"
        columns={['who', 'asked for', 'decision']}
        colW={[240, 240, 220]}
        rowH={40}
        rows={logRows}
        highlightRows={s >= 3 && s <= 5 ? { [s - 3]: REQ[s]!.ok ? 'success' : 'danger' } : {}}
        show={s >= 3 && main}
        delay={0.2}
      />

      {/* summary */}
      <Table
        x={80}
        y={200}
        columns={['building block', 'what it means']}
        colW={[280, 560]}
        rowH={72}
        rows={[
          ['ownership', 'a named team is responsible'],
          ['classification', 'label columns: internal, PII'],
          ['access policy', 'roles get only what they need'],
          ['audit', 'log who asked for what, and when'],
        ]}
        highlightRows={{ 2: 'success' }}
        show={s >= 6}
      />
      <Label x={500} y={620} size="sm" tone="muted" wrap={840} show={s === 6} delay={0.6}>
        governance sets the rules; access grants and encryption enforce them
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'The policy gate',
  steps: [
    { caption: 'Many people want the `customers` table. With no rules, anyone can read email addresses and nobody knows who did. **Data governance** is the set of rules and responsibilities that fixes this.', duration: 10000 },
    { caption: 'First, **ownership** and **classification**: the CRM team owns the table, and each column gets a sensitivity label. **PII** (personally identifiable information) is data that identifies a person, like an email.', duration: 11500 },
    { caption: 'Next, an **access policy** by **role**, a group of people with the same job. Analysts may read internal columns; support may also read PII. This is **least privilege**.', duration: 10500 },
    { caption: 'The analyst asks for `country`. The policy allows internal columns for analysts, so the request goes through, and the **audit log** records it.', duration: 9500 },
    {
      caption: 'The same analyst asks for `email`. Analysts do not need PII for their work, so the gate **denies** it. The denial is logged too.',
      duration: 9500,
      checkpoint: {
        prompt: 'The analyst now asks for the email column. What does the policy gate do?',
        options: ['Allows it: the analyst was already allowed in', 'Denies it: email is PII and analysts may read only internal columns', 'Allows it but skips the log'],
        answer: 1,
        explanation: 'Access is decided per classification, not once per person. Every decision, allowed or denied, is logged.',
      },
    },
    { caption: 'A support agent asks for `email`. Answering customers needs it, so the policy allows it. The log can now answer "who read emails this month?" in one query.', duration: 10000 },
    { caption: 'Four building blocks: ownership, classification, access policy and audit. Governance decides the rules; security controls, access grants and encryption, enforce them.', duration: 9500 },
    { caption: 'The interview answer: data governance means every dataset has an owner, a sensitivity classification, a least-privilege access policy and an audit log of who accessed what.', duration: 9500 },
  ],
  Scene,
});

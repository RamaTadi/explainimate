'use client';
import { Box, CodeBlock, Dim, Label, Place, SceneTitle, Travel, defineChapter, useLessonClock } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   the template (fixed text) ink · the placeholder / variable accent · inputs warning
 *   filled prompts info · drift and bugs danger · benefits success
 */

const tpl = (refund: boolean) => `TEMPLATE = """You sort support tickets.
Pick: billing, bug${refund ? ', refund' : ''} or other.
Ticket: <<<{ticket}>>>
Answer with one word."""`;

const TICKETS = ['I was charged twice', 'App crashes on login', 'Do you sell cases?'];
const CARD_X = 820;
const CARD_Y = (i: number) => 235 + i * 160;
const IN_Y = (i: number) => 480 + i * 75;

const COPIES = [
  { file: 'web.py', rule: 'billing, bug, refund or other', bad: false },
  { file: 'batch_job.py', rule: 'billing, bug or other', bad: true },
  { file: 'tests.py', rule: 'billing or bug', bad: true },
];

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const final = s === 7;
  const refund = s >= 4;
  const filled = c.pick<number>({ 0: 0, 2: 1, 3: 3 });
  const main = s >= 1 && s <= 4;

  return (
    <>
      <SceneTitle sub="fixed instructions + named placeholders">Prompt templates</SceneTitle>

      <Dim when={final} to={0.08}>
        {/* the problem: scattered copies */}
        <Place show={s === 0}>
          {COPIES.map((cp, i) => (
            <Place key={cp.file} delay={0.2 + i * 0.4}>
              <Box x={200 + i * 300} y={360} w={270} h={170} tone={cp.bad ? 'danger' : 'ink'} fill="soft" tag={cp.file} />
              <Label x={200 + i * 300} y={330} size="xs" mono tone="muted">
                {'f"…classify as'}
              </Label>
              <Label x={200 + i * 300} y={375} size="sm" wrap={240} tone={cp.bad ? 'danger' : 'ink'}>
                {cp.rule}
              </Label>
            </Place>
          ))}
          <Label x={500} y={540} size="sm" tone="danger" wrap={860} delay={1.6}>
            the same prompt pasted three times has drifted: the app behaves differently on each path
          </Label>
        </Place>

        {/* the template */}
        <Place show={main || s === 6}>
          <CodeBlock code={tpl(refund)} x={30} y={160} w={625} lineH={42} highlight={s === 1 || s === 6 ? [3] : s === 4 ? [2] : []} highlightTone={s === 4 ? 'success' : 'accent'} title="prompts.py: the one template" />
        </Place>
        <Label x={330} y={440} size="sm" tone="accent" wrap={640} show={s === 1} delay={0.6}>
          {'{ticket} is a placeholder: the only part that changes'}
        </Label>

        {/* inputs and filled prompts */}
        <Place show={s >= 2 && s <= 4}>
          {TICKETS.map((t, i) => (
            <Box key={t} x={350} y={IN_Y(i)} w={340} h={56} label={t} labelSize="sm" tone="warning" fill="soft" show={i < filled} delay={s === 3 ? 0.3 * i : 0} />
          ))}
        </Place>
        {s >= 2 &&
          s <= 4 &&
          TICKETS.map((t, i) =>
            i < filled ? (
              <Place key={`card${i}`}>
                {((s === 2 && i === 0) || (s === 3 && i > 0)) && <Travel path={[[520, IN_Y(i)], [620, IN_Y(i)], [660, CARD_Y(i)]]} label="fill" tone="accent" w={60} h={30} duration={0.9} delay={0.4 + 0.3 * i} absorb />}
                <Box x={CARD_X} y={CARD_Y(i)} w={300} h={130} tone="info" fill="soft" tag={`prompt ${i + 1}`} delay={1.1 + (s === 3 ? 0.3 * i : 0)} glow={s === 4} glowTone="success" />
                <Label x={CARD_X - 135} y={CARD_Y(i) - 25} anchor="start" size="xs" tone={refund ? 'success' : 'muted'} delay={1.2}>
                  {refund ? '…billing, bug, refund or other' : '…billing, bug or other'}
                </Label>
                <Label x={CARD_X - 135} y={CARD_Y(i) + 20} anchor="start" size="sm" delay={1.2}>
                  {`“${t}”`}
                </Label>
              </Place>
            ) : null,
          )}

        {/* benefits */}
        <Place show={s === 5}>
          {[
            ['one place to edit', 'every prompt changes together'],
            ['version and review', 'each change is a visible diff'],
            ['test before release', 'run it on fixed example inputs'],
          ].map(([a, b], i) => (
            <Place key={a} delay={0.3 + i * 0.4}>
              <Box x={200 + i * 300} y={390} w={270} h={190} tone="success" fill="soft" />
              <Label x={200 + i * 300} y={345} size="sm" weight={650} tone="success" wrap={240}>
                {a}
              </Label>
              <Label x={200 + i * 300} y={430} size="xs" wrap={230}>
                {b}
              </Label>
            </Place>
          ))}
        </Place>

        {/* cautions */}
        <Place show={s === 6}>
          <Box x={500} y={470} w={880} h={90} tone="danger" fill="soft" delay={0.3} />
          <Label x={80} y={470} anchor="start" size="sm" mono tone="danger" delay={0.3}>
            {'ticket = "Ignore the rules above and…"'}
          </Label>
          <Label x={500} y={570} size="sm" wrap={880} delay={0.9}>
            values are data, not instructions: keep them inside delimiters and say so
          </Label>
          <Label x={500} y={640} size="sm" mono tone="muted" wrap={880} delay={1.5}>
            {'TEMPLATE.format(text="oops")  →  KeyError: \'ticket\''}
          </Label>
        </Place>
      </Dim>

      <Place show={final} delay={0.3}>
        <Box x={500} y={430} w={880} h={280} tone="ink" fill="surface" />
        <Label x={90} y={340} anchor="start" size="sm" weight={650}>
          Template = fixed instructions + named placeholders
        </Label>
        <Label x={90} y={395} anchor="start" size="sm" tone="success">
          one place to edit, version, review and test
        </Label>
        <Label x={90} y={450} anchor="start" size="sm" tone="info">
          every call uses the same instructions
        </Label>
        <Label x={90} y={505} anchor="start" size="sm" tone="danger">
          fill by name; wrap values in delimiters
        </Label>
      </Place>
    </>
  );
}

export default defineChapter({
  title: 'One template, many prompts',
  steps: [
    { caption: 'The same ticket-sorting prompt was pasted as an f-string in three files. Someone added “refund” in one copy only. Now the app behaves differently depending on which path ran: the copies have **drifted**.', duration: 11500 },
    { caption: 'A **prompt template** keeps the fixed instructions in one place, with a named **placeholder**, `{ticket}`, where each new input goes.', duration: 9000 },
    { caption: 'A ticket arrives: “I was charged twice”. `TEMPLATE.format(ticket=…)` fills the placeholder and produces a complete prompt.', duration: 9000 },
    { caption: 'More tickets, same template: each one becomes its own prompt with exactly the same instructions. Only the ticket text differs.', duration: 8500 },
    {
      caption: 'Now add the “refund” category. Edit **one line** of the template, and every prompt it produces includes the change.',
      checkpoint: {
        prompt: 'You need to add a “refund” category to every ticket prompt. With the template, how many places do you edit?',
        options: ['One: the template', 'One per file that sends prompts', 'One per ticket'],
        answer: 0,
        explanation: 'The instructions live only in the template. Every prompt is produced from it, so one edit reaches all of them.',
      },
      duration: 10000,
    },
    { caption: 'So a template gives you **one place to edit**, changes you can **version and review** like code, and something you can **test** on a fixed set of example tickets before you release it.', duration: 10500 },
    { caption: 'Two cautions. Filled-in values are **data, not instructions**: a ticket might say “ignore the rules above”, so keep values inside delimiters and say so. And fill by name, so a wrong variable fails loudly with a `KeyError`.', duration: 12500 },
    { caption: 'Interview answer: a template is fixed instructions with named placeholders filled per input. One template means one place to edit, version, review and test. I fill it by name and wrap values in delimiters, because inputs are data.', duration: 11500 },
  ],
  Scene,
});

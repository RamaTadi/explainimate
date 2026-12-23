'use client';
import { Arrow, Box, CodeBlock, Label, SceneTitle, Table, Travel, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   billing (finance) info · email (marketing) accent · storage (operations) warning
 *   class outline ink · risk from a mixed class danger · contained change success
 */

type Pt = [number, number];
const JOBS: { k: string; method: string; cls: string; actor: string; tone: Tone }[] = [
  { k: 'bill', method: 'total()', cls: 'InvoiceCalculator', actor: 'Finance', tone: 'info' },
  { k: 'mail', method: 'send_email()', cls: 'InvoiceMailer', actor: 'Marketing', tone: 'accent' },
  { k: 'store', method: 'save()', cls: 'InvoiceRepository', actor: 'Operations', tone: 'warning' },
];
const ACTOR_X = [190, 500, 810];
const ACTOR_Y = 200;
// method position: inside the one big class, or inside its own class
const inside = (i: number): Pt => [500, 400 + i * 80];
const own = (i: number): Pt => [ACTOR_X[i]!, 500];

const CODE = `class InvoiceCalculator:
    def total(self, invoice): ...

class InvoiceMailer:
    def send(self, invoice, to): ...

class InvoiceRepository:
    def save(self, invoice): ...`;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const diagram = s <= 4;
  const split = s >= 3;
  const at = (i: number) => (split ? own(i) : inside(i));

  return (
    <>
      <SceneTitle sub="a class should have one reason to change">Single responsibility</SceneTitle>

      {/* actors: who asks for changes */}
      {JOBS.map((j, i) => (
        <Box key={`a${j.k}`} x={ACTOR_X[i]!} y={ACTOR_Y} w={220} h={64} label={j.actor} sub="asks for changes" labelSize="sm" tone={j.tone} show={diagram && s >= 1} delay={i * 0.3} />
      ))}

      {/* the one big class */}
      <Box x={500} y={480} w={420} h={300} tone={s === 2 ? 'danger' : 'ink'} glow={s === 2} glowTone="danger" show={diagram && !split} />
      <Label x={500} y={350} size="md" weight={650} show={diagram && !split}>Invoice</Label>

      {/* the three split classes */}
      {JOBS.map((j, i) => (
        <g key={`c${j.k}`}>
          <Box x={own(i)[0]} y={480} w={280} h={160} tone={s === 4 && j.k === 'mail' ? 'success' : 'ink'} glow={s === 4 && j.k === 'mail'} glowTone="success" show={diagram && split} delay={0.2} />
          <Label x={own(i)[0]} y={430} size="sm" weight={650} show={diagram && split} delay={0.4}>{j.cls}</Label>
        </g>
      ))}

      {/* method boxes keep their identity and move */}
      {JOBS.map((j, i) => (
        <Box key={j.k} x={at(i)[0]} y={at(i)[1]} w={230} h={60} label={j.method} labelSize="sm" mono tone={j.tone} fill="soft" glow={s === 2 && j.k === 'mail'} glowTone="accent" show={diagram} />
      ))}

      {/* reasons to change */}
      {JOBS.map((j, i) => (
        <Arrow key={`r${j.k}`} from={[ACTOR_X[i]!, ACTOR_Y + 34]} to={split ? [own(i)[0], 400] : [500 + (i - 1) * 90, 330]} trim={4} tone={j.tone} show={diagram && s >= 1} delay={0.9 + i * 0.3} />
      ))}
      <Label x={500} y={680} size="sm" tone="danger" wrap={880} show={s === 1} delay={1.8}>
        Three groups can ask for changes to one class: three reasons to change.
      </Label>

      {s === 2 && <Travel key="edit2" path={[[ACTOR_X[1]!, ACTOR_Y + 34], [500, 330]]} label="new wording" tone="accent" absorb duration={1.3} delay={0.3} />}
      <Label x={500} y={680} size="sm" tone="danger" wrap={880} show={s === 2} delay={1.8}>
        An email change reopens a class that also holds tax maths and database code.
      </Label>
      {s === 4 && <Travel key="edit4" path={[[ACTOR_X[1]!, ACTOR_Y + 34], [500, 400]]} label="new wording" tone="accent" absorb duration={1.3} delay={0.3} />}
      <Label x={500} y={640} size="sm" tone="success" wrap={880} show={s === 4} delay={1.8}>
        Only InvoiceMailer changes. Billing and storage are never touched.
      </Label>

      <CodeBlock x={140} y={160} w={720} code={CODE} highlight={[4, 5]} highlightTone="accent" show={s === 5} />
      <Label x={500} y={600} size="sm" tone="muted" wrap={860} show={s === 5} delay={0.6}>
        Invoice just holds the data. The calculator can be tested with no database or email server.
      </Label>

      <Table
        x={60}
        y={190}
        columns={['misreading', 'actually']}
        colW={[440, 440]}
        rowH={70}
        rows={[
          ['one method per class', 'many methods, one job'],
          ['split as small as possible', 'split where reasons differ'],
        ]}
        highlightCols={{ 1: 'success' }}
        show={s === 6}
      />

      <Label x={500} y={380} size="md" wrap={840} show={s === 7} delay={0.2}>
        One reason to change per class. Split by who asks for changes, so each change touches one small class.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'One reason to change',
  steps: [
    { caption: 'An `Invoice` class does three jobs: it calculates the **total**, **sends an email**, and **saves** itself to the database. It works, so what is wrong?', duration: 9500 },
    { caption: 'Ask who requests changes. Finance changes billing rules, marketing changes email wording, operations changes storage. A **reason to change** is one such source: this class has **three**.', duration: 12000 },
    { caption: 'Marketing wants new wording. You open a class that also holds the tax maths and the database code. A slip can break billing, and the whole class is retested and redeployed for one sentence.', duration: 12000 },
    { caption: 'The **single responsibility principle**: a class should have **one reason to change**. Split by responsibility: each method moves into its own focused class.', duration: 11000 },
    {
      caption: 'Marketing changes the wording again. Now only `InvoiceMailer` is edited. Billing and storage are never opened, so they cannot break.',
      duration: 10500,
      checkpoint: {
        prompt: 'After the split, marketing changes the email wording. Which classes are edited?',
        options: ['All three', 'InvoiceMailer only', 'InvoiceMailer and InvoiceCalculator', 'None: wording lives in Invoice'],
        answer: 1,
        explanation: 'Each class now has one reason to change. Email wording belongs to the mailer alone.',
      },
    },
    { caption: 'In code: three small classes, each with one job. `Invoice` just holds the data, and each piece can be tested alone. This is **high cohesion**: things that change together live together.', duration: 11500 },
    { caption: 'Two misreadings. One responsibility is not one method: a class can have many methods about the same job. And don\'t split everything tiny; split where the reasons to change actually differ.', duration: 11500 },
    { caption: 'The interview answer: SRP means a class has one reason to change, one job for one group of people. A class that calculates, emails and saves is split into a calculator, a mailer and a repository.', duration: 11000 },
  ],
  Scene,
});

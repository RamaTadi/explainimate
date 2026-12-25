'use client';
import { Arrow, Box, CodeBlock, Dim, Label, Place, SceneTitle, Travel, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   the three checkpoints ink · allowed / usable success · needs permission / risk danger
 *   unsettled law warning · licence terms accent · data in flight info
 * Sources, the model licence and the code are made-up examples; this is not legal advice.
 */

const STAGES = [
  { id: 'data', label: 'training data', x: 170, on: [1, 2] },
  { id: 'model', label: 'model', x: 500, on: [3] },
  { id: 'output', label: 'output', x: 830, on: [4, 5, 6] },
];

const SOURCES: readonly { t: string; lic: string; ok: boolean }[] = [
  { t: 'old novels', lic: 'public domain', ok: true },
  { t: 'wiki articles', lic: 'open licence: credit the author', ok: true },
  { t: 'news site', lic: 'all rights reserved', ok: false },
  { t: 'forum', lic: 'terms: no scraping', ok: false },
];
const srcY = (i: number) => 350 + i * 82;

const QUESTIONS: readonly { q: string; a: string; tone: Tone }[] = [
  { q: '1. May you use it?', a: 'provider terms: usually yes', tone: 'success' },
  { q: '2. Can anyone own it?', a: 'some countries need a human author', tone: 'warning' },
  { q: '3. Does it copy someone’s work?', a: 'it can, nearly word for word', tone: 'danger' },
];

const CODE = 'def parse_row(r):\n    k, v = r.split("=")\n    return k.strip(), v';

const CHECKS = ['read model and data licences', 'record where training data came from', 'screen published output for copies', 'a human edits what matters', 'involve the legal team'];

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const final = s === 8;

  return (
    <>
      <SceneTitle sub="three places to check: data, model, output">Copyright and licensing</SceneTitle>

      <Dim when={final} to={0.08}>
        {/* the three checkpoints */}
        {STAGES.map((st, i) => (
          <Box key={st.id} x={st.x} y={220} w={220} h={64} label={st.label} labelSize="sm" tone={st.on.includes(s) ? 'accent' : 'ink'} fill="soft" glow={s === 0 || st.on.includes(s)} glowTone="accent" opacity={s > 0 && s < 7 && !st.on.includes(s) ? 0.35 : 1} delay={i * 0.2} />
        ))}
        <Arrow from={[285, 220]} to={[385, 220]} tone="faint" />
        <Arrow from={[615, 220]} to={[715, 220]} tone="faint" />
        <Label x={500} y={350} size="sm" tone="muted" wrap={760} show={s === 0} delay={0.8}>
          copyright: the creator controls copying · licence: the terms for anyone else
        </Label>

        {/* steps 1-2: sources and their licences */}
        {SOURCES.map((src, i) => (
          <Box
            key={src.t}
            x={210}
            y={srcY(i)}
            w={370}
            h={66}
            label={src.t}
            sub={src.lic}
            labelSize="sm"
            tone={s === 2 ? (src.ok ? 'success' : 'danger') : 'ink'}
            fill="soft"
            show={s === 1 || s === 2}
            delay={s === 1 ? i * 0.25 : 0}
          />
        ))}
        <Box x={810} y={470} w={260} h={130} label="your training set" sub="sources recorded" labelSize="sm" tone="success" fill="soft" show={s === 2} delay={0.2} />
        {s === 2 &&
          SOURCES.filter((x) => x.ok).map((src, i) => (
            <Travel key={src.t} path={[[400, srcY(i)], [680, 470]]} tone="info" label="text" w={64} duration={1} delay={0.6 + i * 0.4} absorb />
          ))}
        <Label x={420} y={srcY(2)} size="sm" tone="danger" anchor="start" show={s === 2} delay={1.6}>needs permission</Label>
        <Label x={420} y={srcY(3)} size="sm" tone="danger" anchor="start" show={s === 2} delay={1.8}>needs permission</Label>
        <Label x={500} y={690} size="sm" tone="warning" wrap={860} show={s === 2} delay={2.4}>
          training on unlicensed work without permission: disputed, and different by country
        </Label>

        {/* step 3: the model's own licence */}
        <Place show={s === 3}>
          <Box x={500} y={470} w={600} h={250} tone="accent" fill="soft" />
          <Label x={500} y={385} size="sm" weight={650} tone="accent">an open-weight model’s licence</Label>
          <Label x={500} y={445} size="sm">commercial use allowed?</Label>
          <Label x={500} y={495} size="sm" delay={0.3}>uses it forbids?</Label>
          <Label x={500} y={545} size="sm" delay={0.6}>credit required?</Label>
        </Place>
        <Label x={500} y={650} size="sm" tone="muted" show={s === 3} delay={1}>read it before you ship</Label>

        {/* steps 4-6: three questions about the output */}
        {QUESTIONS.map((q, i) => (
          <Place key={q.q} show={s >= 4 + i && s <= 6}>
            <Box x={500} y={330 + i * 66} w={880} h={54} tone={q.tone} fill="soft" glow={s === 4 + i} glowTone={q.tone} />
            <Label x={85} y={330 + i * 66} anchor="start" size="sm" weight={650}>{q.q}</Label>
            <Label x={920} y={330 + i * 66} anchor="end" size="sm" tone={q.tone} delay={0.5}>{q.a}</Label>
          </Place>
        ))}
        <Label x={500} y={560} size="sm" tone="muted" wrap={820} show={s === 5} delay={1}>
          human editing and selection strengthen the claim
        </Label>
        <Label x={260} y={545} size="sm" tone="info" show={s === 6}>generated output</Label>
        <CodeBlock x={50} y={570} w={430} code={CODE} lineNumbers={false} highlight={[1, 2, 3]} highlightTone="danger" show={s === 6} />
        <Label x={740} y={545} size="sm" tone="accent" show={s === 6} delay={0.6}>a training repo, copyleft licence</Label>
        <CodeBlock x={520} y={570} w={430} code={CODE} lineNumbers={false} highlight={[1, 2, 3]} highlightTone="danger" show={s === 6} delay={0.6} />

        {/* step 7: what teams do */}
        {CHECKS.map((t, i) => (
          <Box key={t} x={500} y={330 + i * 72} w={640} h={58} label={t} labelSize="sm" tone="success" fill="soft" show={s === 7} delay={i * 0.25} />
        ))}
      </Dim>

      <Place show={final} delay={0.3}>
        <Box x={500} y={420} w={880} h={260} tone="ink" fill="surface" />
        <Label x={90} y={335} anchor="start" size="sm" weight={650}>Copyright touches data, model and output</Label>
        <Label x={90} y={390} anchor="start" size="sm" tone="accent">training data and open models carry licences</Label>
        <Label x={90} y={445} anchor="start" size="sm" tone="warning">output: usable, maybe not ownable, may copy</Label>
        <Label x={90} y={500} anchor="start" size="sm" tone="success">check licences, screen output, involve legal</Label>
      </Place>
    </>
  );
}

export default defineChapter({
  title: 'Data, model, output',
  steps: [
    { caption: '**Copyright** lets a creator control who copies their work; a **licence** sets the terms for everyone else. In generative AI they show up three times: in the training data, the model and the output.', duration: 11500 },
    { caption: 'Every training source carries terms. Some is **public domain**, free for anyone. Open licences allow use under conditions, often giving credit (**attribution**). Others are all rights reserved, or a site’s terms forbid scraping.', duration: 12500 },
    { caption: 'Text you may use flows into your training set, with its source recorded. The rest needs the owner’s permission. Whether training on such work without permission is allowed is disputed and differs by country.', duration: 12500 },
    { caption: 'The model has terms too. An **open-weight** model, one whose weights you can download, ships with its own licence: it may limit commercial use, forbid some uses or require credit. Read it before you ship.', duration: 11500 },
    { caption: 'Now the output, three separate questions. First: may you use it? Most providers’ terms give the customer the right to use what the model generates.', duration: 9500 },
    { caption: 'Second: can anyone own it? In some countries copyright needs a **human author**, so purely machine-made text or images may not be protectable at all. Real human editing and selection help.', duration: 11000 },
    {
      caption: 'Third: does it copy someone’s work? A model can reproduce training code almost word for word. If that code came under a **copyleft** licence, one that says shipped copies must share their source, the copy brings that duty with it.',
      checkpoint: {
        prompt: 'The model generated this code itself. Can it still be a copy of someone else’s work?',
        options: ['No: generated text is always original', 'Yes: it can reproduce training text nearly word for word'],
        answer: 1,
        explanation: 'Models memorise some of their training data. A near-verbatim copy can infringe or carry the original licence, so published output is screened.',
      },
      duration: 13000,
    },
    { caption: 'So teams read model and data licences, record where data came from, screen published output for copies, have a human edit what matters, and involve the legal team.', duration: 10500 },
    { caption: 'Interview answer: copyright touches the data, the model and the output. Data and open models carry licences; outputs may be usable but not ownable, and may copy training text. The law differs by country and is unsettled, so check licences, screen output and involve legal.', duration: 12500 },
  ],
  Scene,
});

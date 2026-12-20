'use client';
import { Arrow, BarChart, Box, Dim, Label, Meter, Place, SceneTitle, Travel, defineChapter, useLessonClock } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   the question and answer ink · true content success · invented content danger
 *   the learned answer shape info · the token being chosen accent · risk zones warning
 * The answer, the citation and the probabilities are illustrative; the citation is deliberately invented.
 */

const SLOTS = [
  { key: 'au', slot: 'authors', fill: 'Smith & Lee', x: 140, w: 170 },
  { key: 'yr', slot: 'year', fill: '2015', x: 320, w: 130 },
  { key: 'jr', slot: 'journal', fill: 'Insect Rest…', x: 510, w: 190 },
  { key: 'vo', slot: 'volume', fill: '12(3)', x: 705, w: 140 },
  { key: 'pg', slot: 'pages', fill: '45-52', x: 865, w: 140 },
];
const AUTHOR_P = [
  { label: 'Smith', value: 0.18 },
  { label: 'Lee', value: 0.15 },
  { label: 'Brown', value: 0.14 },
  { label: 'Klein', value: 0.12 },
  { label: 'Patel', value: 0.11 },
];
const SLOT_Y = 520;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const final = s === 8;
  const checked = s >= 1;

  return (
    <>
      <SceneTitle sub="fluent, confident, and invented">Hallucination</SceneTitle>

      <Dim when={final} to={0.08}>
        <Box x={500} y={180} w={920} h={60} tone="ink" fill="surface" />
        <Label x={500} y={180} size="sm">
          “Give me a source showing that honeybees sleep.”
        </Label>

        {/* the answer */}
        <Box x={500} y={305} w={920} h={130} tone="ink" fill="surface" delay={0.4} />
        <Box x={500} y={278} w={880} h={40} tone="success" fill="soft" show={checked && s <= 2} />
        <Box x={500} y={332} w={880} h={40} tone="danger" fill="soft" show={checked} glow={s === 1} glowTone="danger" />
        <Label x={70} y={278} anchor="start" size="sm" delay={0.6}>
          Yes, honeybees sleep in short bouts, mostly at night
        </Label>
        <Label x={70} y={332} anchor="start" size="sm" delay={1}>
          (Smith & Lee, 2015, Journal of Insect Rest Studies, 12(3), 45-52).
        </Label>
        <Label x={500} y={400} size="sm" tone="danger" weight={650} show={s >= 1 && s <= 2}>
          ✗ no such paper exists: authors, year, journal and pages are invented
        </Label>
        <Label x={500} y={440} size="sm" tone="success" show={s >= 1 && s <= 2} delay={0.5}>
          ✓ the sleep claim itself is true
        </Label>

        {/* definition */}
        <Place show={s === 2}>
          <Box x={500} y={570} w={820} h={110} tone="danger" fill="surface" />
          <Label x={500} y={570} size="sm" wrap={760}>
            hallucination: fluent, confident output that is false or backed by no source
          </Label>
        </Place>

        {/* the learned shape, filled slot by slot */}
        <Place show={s === 3 || s === 4}>
          <Label x={60} y={445} anchor="start" size="sm" tone="info" weight={650}>
            the shape it learned: a citation
          </Label>
          {SLOTS.map((sl, i) => (
            <Place key={sl.key} delay={i * 0.3}>
              <Box x={sl.x} y={SLOT_Y} w={sl.w} h={56} tone="info" fill="soft" label={sl.slot} labelSize="sm" glow={s === 4 && i === 0} glowTone="accent" />
              <Label x={sl.x} y={SLOT_Y + 60} size="sm" mono tone="danger" delay={0.5 + i * 0.3} show={s === 3}>
                {sl.fill}
              </Label>
            </Place>
          ))}
        </Place>
        {s === 3 &&
          SLOTS.map((sl, i) => <Travel key={`t-${sl.key}`} path={[[sl.x, SLOT_Y + 30], [sl.x, SLOT_Y + 50]]} tone="danger" w={18} h={18} duration={0.4} delay={0.4 + i * 0.3} absorb />)}

        {/* one slot zoomed: no clear winner */}
        <Place show={s === 4}>
          <Arrow from={[140, SLOT_Y + 32]} to={[140, 590]} tone="accent" />
          <BarChart x={100} y={600} w={440} h={90} max={0.3} format={(v) => v.toFixed(2)} bars={AUTHOR_P.map((b, i) => ({ ...b, tone: i === 0 ? ('accent' as const) : undefined }))} />
          <Label x={790} y={640} size="sm" tone="accent" wrap={360} delay={0.6}>
            no clear winner, but it must output a token: it picks one and moves on
          </Label>
        </Place>

        {/* what it has vs what it lacks */}
        <Place show={s === 5}>
          <Box x={270} y={560} w={420} h={230} tone="success" fill="soft" />
          <Label x={270} y={475} size="sm" weight={650} tone="success">
            learned from training text
          </Label>
          <Label x={270} y={570} size="sm" wrap={360}>
            common facts (bees sleep), and the shape of a citation
          </Label>
          <Box x={730} y={560} w={420} h={230} tone="danger" fill="soft" delay={0.5} />
          <Label x={730} y={475} size="sm" weight={650} tone="danger" delay={0.5}>
            does not have
          </Label>
          <Label x={730} y={570} size="sm" wrap={360} delay={0.5}>
            a list of real papers to look up, or a step that checks truth
          </Label>
        </Place>

        {/* where it hits hardest */}
        <Place show={s === 6}>
          {['names, numbers, dates', 'quotes, citations, links', 'rare topics', 'events after training', 'long answers'].map((t, i) => (
            <Box key={t} x={i < 3 ? 190 + i * 310 : 345 + (i - 3) * 310} y={i < 3 ? 520 : 630} w={290} h={70} label={t} labelSize="sm" tone="warning" fill="soft" delay={i * 0.25} />
          ))}
        </Place>

        {/* tone is not evidence */}
        <Place show={s === 7}>
          <Meter x={70} y={500} w={380} h={18} value={1} tone="success" label="sounds sure: true sentence" />
          <Meter x={550} y={500} w={380} h={18} value={1} tone="danger" label="sounds sure: invented citation" delay={0.4} />
          <Label x={500} y={590} size="md" tone="danger" weight={650} delay={0.9}>
            the tone sounds equally sure either way
          </Label>
          <Label x={500} y={655} size="sm" tone="muted" wrap={760} delay={1.4}>
            confident wording is not evidence: hallucination can be reduced, not removed
          </Label>
        </Place>
      </Dim>

      <Place show={final} delay={0.3}>
        <Box x={500} y={430} w={860} h={250} tone="ink" fill="surface" />
        <Label x={100} y={345} anchor="start" size="sm" weight={650}>
          Hallucination
        </Label>
        <Label x={100} y={400} anchor="start" size="sm" tone="danger">
          fluent, confident output that is false or unsupported
        </Label>
        <Label x={100} y={450} anchor="start" size="sm" tone="info">
          cause: predicts plausible tokens, never looks facts up
        </Label>
        <Label x={100} y={500} anchor="start" size="sm" tone="warning">
          worst on specifics, rare topics, recent events
        </Label>
      </Place>
    </>
  );
}

export default defineChapter({
  title: 'Filling the shape of an answer',
  steps: [
    { caption: 'Ask a large language model (LLM) for a source showing that honeybees sleep. It answers at once, fluently, with authors, a year, a journal and page numbers (an illustrative answer).', duration: 10000 },
    {
      caption: 'Check it. The sleep claim is true. But **no such paper exists**: the authors, year, journal and pages were all invented. The precise look proved nothing.',
      checkpoint: {
        prompt: 'The citation has authors, a year, a journal, a volume and pages. Does that precision make it trustworthy?',
        options: ['Yes: a made-up source would look vaguer', 'No: precise-looking details can be invented too', 'Yes, if the claim before it is true'],
        answer: 1,
        explanation: 'The model is very good at producing the form of a citation. Precision and fluency say nothing about whether the source exists; here it does not.',
      },
      duration: 11000,
    },
    { caption: 'This is a **hallucination**: fluent, confident output that is false or backed by no source. Often, as here, true and invented content sit side by side.', duration: 9500 },
    { caption: 'Why? From its training text the model learned the **shape** of a citation: authors, year, journal, volume, pages. Predicting the next token, it fills each slot with something **plausible**.', duration: 11000 },
    { caption: 'Zoom in on the first slot. No author stands out: the probabilities are spread thin (illustrative). But the model must output some token, so it picks one and keeps going in the same confident style.', duration: 11500 },
    { caption: 'What it has: common facts, like bees sleeping, and the patterns of answers. What it lacks: a list of real papers to look things up in, or any step that checks the truth.', duration: 10500 },
    { caption: 'It hits hardest on **specific details** (names, numbers, dates, quotes, citations, links), rare topics with little training text, events after training, and long answers where slips pile up.', duration: 11000 },
    { caption: 'And training text rarely says “I don’t know”, so the model rarely does. Right or wrong, the tone sounds equally sure. **Confident wording is not evidence.** Hallucination can be reduced, not removed.', duration: 11000 },
    { caption: 'Interview answer: a hallucination is fluent, confident output that is false or unsupported. It happens because an LLM predicts plausible next tokens instead of looking facts up, so when it lacks a fact it still fills in the shape of an answer.', duration: 12000 },
  ],
  Scene,
});

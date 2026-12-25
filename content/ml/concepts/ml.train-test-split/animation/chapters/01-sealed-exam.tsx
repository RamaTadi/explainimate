'use client';
import { Arrow, Box, Label, SceneTitle, defineChapter, useLessonClock } from '@/lesson';

const CARDS = Array.from({ length: 20 }, (_, i) => i + 1);
// A fixed shuffle (Python: random.Random(7).shuffle).
const SHUFFLED = [18, 16, 12, 19, 8, 7, 20, 4, 15, 1, 10, 6, 17, 9, 14, 3, 2, 13, 5, 11];
const CW = 46;
const CH = 62;

/** Where card `id` sits on a given step. */
function pos(id: number, step: number): [number, number] {
  if (step === 0) {
    const i = id - 1;
    return [150 + (i % 10) * 58, 260 + Math.floor(i / 10) * 78];
  }
  const i = SHUFFLED.indexOf(id);
  if (step === 1) return [150 + (i % 10) * 58, 260 + Math.floor(i / 10) * 78];
  // cut: first 16 → training pile (2 rows of 8), last 4 → test pile
  if (i < 16) return [100 + (i % 8) * 54, 290 + Math.floor(i / 8) * 76];
  return [700 + (i - 16) * 54, 290];
}

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const split = s >= 2;
  const opened = s >= 4;
  return (
    <>
      <SceneTitle sub="learn on one pile, grade on a sealed one">Train/test split</SceneTitle>

      {CARDS.map((id) => {
        const [x, y] = pos(id, s);
        const test = SHUFFLED.indexOf(id) >= 16;
        const tone = !split ? 'ink' : test ? (opened ? 'accent' : 'warning') : 'info';
        return <Box key={id} x={x} y={y} w={CW} h={CH} radius={6} label={String(id)} labelSize="xs" mono tone={tone} fill={split ? 'soft' : 'surface'} />;
      })}

      <Label x={500} y={440} size="sm" tone="faint" show={s === 0}>
        20 labelled examples, in file order
      </Label>
      <Label x={500} y={440} size="sm" tone="accent" weight={600} show={s === 1}>
        shuffle first: files are often sorted
      </Label>

      {/* pile captions */}
      <Label x={289} y={210} size="sm" tone="info" weight={650} show={split}>
        training set: 16 (80%)
      </Label>
      <Label x={781} y={210} size="sm" tone={opened ? 'accent' : 'warning'} weight={650} show={split}>
        test set: 4 (20%)
      </Label>
      <Box x={781} y={290} w={250} h={100} dashed fill="none" tone="warning" show={split && !opened} />
      <Label x={781} y={370} size="xs" tone="warning" show={split && !opened}>
        sealed
      </Label>

      {/* training */}
      <Box x={289} y={560} w={200} h={76} label="model" tone="accent" fill="soft" show={s >= 3} />
      <Arrow from={[289, 410]} to={[289, 516]} tone="info" show={s >= 3} label="learns from" labelSize="xs" labelOffset={-70} />
      <Label x={289} y={650} size="sm" mono weight={650} tone="muted" show={s >= 3}>
        on studied cards: 100%
      </Label>

      {/* the exam */}
      <Arrow from={[395, 560]} to={[690, 345]} tone="accent" show={opened && s <= 5} label="graded once" labelSize="xs" labelOffset={30} />
      <Label x={781} y={470} size="md" mono weight={700} tone="accent" show={opened}>
        70%
      </Label>
      <Label x={781} y={510} size="xs" tone="faint" show={opened}>
        on unseen cards (illustrative)
      </Label>

      <Label x={680} y={620} size="sm" tone="danger" weight={600} wrap={560} show={s === 5}>
        tune until this number rises, and it stops being "unseen"
      </Label>
      <Label x={500} y={715} size="sm" tone="accent" weight={650} wrap={900} show={s === 6}>
        sealed test score, used once = the estimate for new data
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'The sealed exam pile',
  steps: [
    { caption: 'We have 20 labelled examples, drawn as numbered cards. We want to know how well a model will do on **new** data it has never seen.', duration: 7500 },
    { caption: 'First **shuffle**. Data files are often sorted, by date or by class, and a plain cut would give the two piles different kinds of rows.', duration: 7500 },
    { caption: 'Then cut: 16 cards (80%) become the **training set**, the study pile. 4 cards (20%) become the **test set**, sealed away before any learning happens.', duration: 9000 },
    { caption: 'The model learns only from the training set. Graded on those same cards, it scores **100%**: it may simply have memorized them.', duration: 8000 },
    {
      caption: 'Open the sealed pile once. On cards it never saw, it scores **70%** (illustrative). That is the honest estimate for new data; the 100% was memorization.',
      checkpoint: {
        prompt: 'The model scores 100% on the cards it studied. What does that tell you about how it will do on new data?',
        options: ['It will also score about 100%', 'Very little: it may have memorized them'],
        answer: 1,
        explanation: 'A flexible model can fit its training examples perfectly. Only unseen data shows whether it learned a pattern.',
      },
      duration: 10000,
    },
    { caption: 'Keep the test set honest: split **before** anything learns from the data, and look at it **once**, at the end. If you keep adjusting the model until the test score rises, the test set is no longer unseen.', duration: 11000 },
    { caption: 'The interview line: we split before training; the model learns on the training set, and the sealed **test set**, scored once at the end, estimates performance on unseen data.', duration: 9500 },
  ],
  Scene,
});

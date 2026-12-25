'use client';
import { Arrow, Box, Dim, Label, SceneTitle, Travel, defineChapter, useLessonClock, type Point, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   question nodes ink · leaves (answers) success · example in flight warning
 *   the path being taken accent
 * Illustrative tree and prices.
 */

const ROOT: Point = [500, 210];
const LEFT: Point = [230, 390];
const RIGHT: Point = [720, 390];
const MID: Point = [560, 570];
const EXP: Point = [860, 570];
const QW = 320;
const LW = 200;
const H = 70;

const PATH_A: Point[] = [[280, 210], [500, 250], [720, 425], [860, 535], [860, 640]];
const PATH_B: Point[] = [[280, 210], [500, 250], [230, 355], [230, 460]];

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const final = c.at(8);
  const grown = c.at(2);
  const regression = c.at(6);
  const houseA = s <= 3 || s === 6;
  const houseB = s === 4 || s === 5;
  const onA = c.during(3, 3) || c.during(6, 6);
  const onB = c.during(4, 5);
  const edgeTone = (on: boolean): Tone => (on ? 'accent' : 'faint');

  const leafLabel = (cls: string, price: string) => (regression ? price : cls);

  return (
    <>
      <SceneTitle sub="predict by answering questions">Decision trees</SceneTitle>

      <Dim when={final} to={0.15}>
        {/* the example card */}
        <Box x={160} y={210} w={230} h={110} tone="warning" fill="soft" show={houseA || houseB} />
        <Label x={160} y={185} size="sm" weight={650} tone="warning" show={houseA || houseB}>
          {houseB ? 'house B' : 'house A'}
        </Label>
        <Label x={160} y={230} size="xs" tone="ink" show={houseA || houseB}>
          {houseB ? '70 m² · 25 min walk' : '120 m² · 5 min walk'}
        </Label>

        {/* root */}
        <Box x={ROOT[0]} y={ROOT[1]} w={QW} h={H} label="size > 100 m²?" labelSize="sm" show={c.at(1)} glow={c.during(1, 1)} tone={onA || onB ? 'accent' : 'ink'} />
        <Label x={ROOT[0] + QW / 2 + 16} y={ROOT[1] - 50} anchor="end" size="xs" tone="faint" show={c.during(1, 2)}>
          root
        </Label>

        {/* branches */}
        <Arrow from={[ROOT[0], ROOT[1] + H / 2]} to={[LEFT[0], LEFT[1] - H / 2]} label="no" tone={edgeTone(onB)} show={grown} />
        <Arrow from={[ROOT[0], ROOT[1] + H / 2]} to={[RIGHT[0], RIGHT[1] - H / 2]} label="yes" tone={edgeTone(onA)} show={grown} />
        <Arrow from={[RIGHT[0], RIGHT[1] + H / 2]} to={[MID[0], MID[1] - H / 2]} label="no" tone="faint" show={grown} delay={0.3} />
        <Arrow from={[RIGHT[0], RIGHT[1] + H / 2]} to={[EXP[0], EXP[1] - H / 2]} label="yes" tone={edgeTone(onA)} show={grown} delay={0.3} />

        <Box x={RIGHT[0]} y={RIGHT[1]} w={QW} h={H} label="near a station?" labelSize="sm" show={grown} delay={0.2} tone={onA ? 'accent' : 'ink'} />
        <Box x={LEFT[0]} y={LEFT[1]} w={LW} h={H} label={leafLabel('cheap', '€180k')} labelSize="sm" tone="success" fill="soft" show={grown} delay={0.2} glow={onB} glowTone="success" />
        <Box x={MID[0]} y={MID[1]} w={LW} h={H} label={leafLabel('mid', '€310k')} labelSize="sm" tone="success" fill="soft" show={grown} delay={0.5} />
        <Box x={EXP[0]} y={EXP[1]} w={LW} h={H} label={leafLabel('expensive', '€420k')} labelSize="sm" tone="success" fill="soft" show={grown} delay={0.5} glow={onA} glowTone="success" />
        <Label x={LEFT[0]} y={LEFT[1] + 60} size="xs" tone="success" show={c.during(2, 2)} delay={0.6}>
          leaf = an answer
        </Label>
        <Label x={MID[0]} y={MID[1] + 60} size="xs" tone="muted" show={c.during(6, 6)}>
          average price of its houses
        </Label>

        {/* examples travelling down */}
        <Travel key={`a-${s}`} path={PATH_A} label="A" tone="warning" duration={2.4} delay={0.4} show={onA} glow />
        <Travel key="b" path={PATH_B} label="B" tone="warning" duration={1.6} delay={0.4} show={onB} glow />
        <Label x={860} y={690} size="sm" weight={650} tone="success" show={onA} delay={2.9}>
          {regression ? 'predicts €420k' : 'predicts: expensive'}
        </Label>
        <Label x={230} y={510} size="sm" weight={650} tone="success" show={onB} delay={2.1}>
          predicts: cheap
        </Label>
      </Dim>

      {/* where leaf answers come from */}
      <Box x={330} y={680} w={560} h={100} tone="success" fill="soft" show={c.during(7, 7)} />
      <Label x={330} y={680} size="sm" wrap={520} show={c.during(7, 7)}>
        a leaf keeps the training rows that reached it
      </Label>
      <Box x={190} y={570} w={320} h={100} tone="ink" fill="surface" show={c.during(7, 7)} delay={0.2} />
      <Label x={190} y={570} size="xs" wrap={300} show={c.during(7, 7)} delay={0.2}>
        {'category → majority vote\nnumber → average'}
      </Label>

      <Box x={500} y={360} w={800} h={170} fill="soft" tone="accent" show={final} />
      <Label x={500} y={315} size="md" wrap={760} show={final}>
        Questions route the example to a leaf.
      </Label>
      <Label x={500} y={420} size="sm" tone="muted" wrap={740} show={final} delay={0.2}>
        Leaf = majority class (classification) or average (regression).
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'A chain of yes/no questions',
  steps: [
    { caption: 'A house: 120 m², a 5-minute walk from a station. Is it cheap, mid-priced or expensive? A **decision tree** answers by asking a few yes/no questions, like a game of twenty questions.', duration: 9000 },
    { caption: 'Every prediction starts at the top question, the **root**. Each question checks one feature against a threshold: is the size above 100 square metres?', duration: 8000 },
    { caption: 'Each answer leads down a branch, either to another question or to an end point called a **leaf**. A leaf holds an answer, not a question.', duration: 8000 },
    { caption: 'House A answers **yes** (bigger than 100 m²), then **yes** (near a station). It lands in the leaf "expensive". That is the prediction.', duration: 9000 },
    {
      caption: 'House B: 70 m², a 25-minute walk. It answers **no** at the root and reaches the leaf "cheap" straight away. Examples can take paths of different lengths.',
      checkpoint: {
        prompt: 'House B is 70 m² and far from a station. Where does it end up?',
        options: ['cheap', 'mid', 'expensive'],
        answer: 0,
        explanation: 'The root asks about size first. 70 m² answers "no", which leads straight to the "cheap" leaf; the station question is never asked.',
      },
      duration: 9500,
    },
    { caption: 'Only the questions on its own path matter. The station question never affects house B, because the size question already decided its branch.', duration: 7500 },
    { caption: 'The same tree can predict a **number**. Swap each leaf\'s category for the average price of the training houses that landed there. House A now gets €420k. That is a regression tree.', duration: 10000 },
    { caption: 'Where do leaf answers come from? During training, every training row is sent down the questions. A leaf stores the **majority class** of its rows, or the **average** of their values.', duration: 10000 },
    { caption: 'Interview answer: a decision tree routes an example through yes/no questions on its features until a leaf. The leaf predicts the majority class of its training rows, or their average for regression.', duration: 9500 },
  ],
  Scene,
});

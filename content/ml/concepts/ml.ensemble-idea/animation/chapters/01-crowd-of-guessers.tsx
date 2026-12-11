'use client';
import { Arrow, Box, Dim, Label, Meter, SceneTitle, defineChapter, useLessonClock } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   truth success · individual guesses (models) info · the average / vote accent
 *   shared error danger
 * Illustrative guesses. Vote accuracy: P(at least 3 of 5 right | each right 70%, independent) ≈ 0.84.
 */

const TRUTH = 500;
const INDEP = [620, 430, 555, 385, 470, 590, 445, 535, 505];
const SHARED = [700, 610, 660, 595, 645, 685, 630, 670, 655];
const px = (v: number) => 100 + (v - 350) * 2;
const LINE_Y = 420;
const mean = (a: readonly number[]) => a.reduce((t, v) => t + v, 0) / a.length;
const avgErr = (a: readonly number[]) => mean(a.map((v) => Math.abs(v - TRUTH)));

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const final = c.at(8);
  const shared = c.at(5);
  const guesses = shared ? SHARED : INDEP;
  const visibleCount = s === 0 ? 1 : 9;
  const avg = mean(guesses);
  const showAvg = c.at(2) && s <= 5;
  const ml = c.during(6, 7);

  return (
    <>
      <SceneTitle sub="independent errors cancel when you average">Why ensembles work</SceneTitle>

      <Dim when={ml || final} to={ml ? 0 : 0.12}>
        {/* number line */}
        <Arrow from={[80, LINE_Y]} to={[920, LINE_Y]} tone="faint" head="none" trim={0} draw={false} />
        {[400, 500, 600, 700].map((v) => (
          <Label key={v} x={px(v)} y={LINE_Y + 36} size="xs" tone="muted" mono>
            {String(v)}
          </Label>
        ))}
        <Label x={80} y={LINE_Y + 80} anchor="start" size="sm" tone="muted" show={s <= 1}>
          how many sweets are in the jar?
        </Label>
        <Arrow from={[px(TRUTH), 200]} to={[px(TRUTH), LINE_Y]} tone="success" head="none" width="bold" trim={0} draw={false} />
        <Label x={px(TRUTH)} y={180} size="sm" weight={650} tone="success">
          true count 500
        </Label>

        {/* error arrows from the truth */}
        {guesses.map((g, i) => (
          <Arrow key={`e${i}-${shared}`} from={[px(TRUTH), 300 - i * 9]} to={[px(g), 300 - i * 9]} tone={shared ? 'danger' : 'info'} width="hair" show={c.during(3, 3) || s === 5} delay={0.1 + i * 0.05} trim={0} />
        ))}

        {/* guesses */}
        {guesses.map((g, i) => (
          <Box key={i} x={px(g)} y={LINE_Y - 30 - (i % 3) * 26} w={20} h={20} radius={10} fill="solid" tone="info" show={i < visibleCount} delay={s === 1 ? i * 0.12 : 0} />
        ))}
        <Label x={px(620)} y={LINE_Y - 80} size="xs" tone="info" show={s === 0} delay={0.4}>
          guess 620: 120 off
        </Label>

        {/* the average */}
        <Box x={px(avg)} y={LINE_Y + 130} w={150} h={52} label={`avg ${Math.round(avg)}`} labelSize="sm" mono tone="accent" fill="soft" glow={s === 2 || s === 5} show={showAvg} from="up" />
        <Arrow from={[px(avg), LINE_Y + 104]} to={[px(avg), LINE_Y + 8]} tone="accent" show={showAvg} />

        <Meter x={100} y={640} w={360} value={avgErr(guesses) / 160} tone="info" label="typical single guess" valueLabel={`${Math.round(avgErr(guesses))} off`} show={c.during(4, 5)} />
        <Meter x={540} y={640} w={360} value={Math.abs(avg - TRUTH) / 160} tone={shared ? 'danger' : 'accent'} label="the average" valueLabel={`${Math.round(Math.abs(avg - TRUTH))} off`} show={c.during(4, 5)} delay={0.4} />
        <Label x={720} y={165} size="sm" tone="danger" wrap={330} show={c.during(5, 5)} delay={0.6}>
          all misread the same label: the error is shared
        </Label>
      </Dim>

      {/* in ML: models vote */}
      {[0, 1, 2, 3, 4].map((i) => (
        <Box key={`m${i}`} x={180 + i * 160} y={260} w={120} h={70} label={`model ${i + 1}`} labelSize="sm" tone="info" show={ml} delay={i * 0.08} />
      ))}
      <Meter x={150} y={420} w={700} value={0.7} tone="info" label="one model: right" valueLabel="70%" show={ml} delay={0.4} />
      <Meter x={150} y={510} w={700} value={0.837} tone="accent" label="majority vote of 5 independent models" valueLabel="84%" show={ml} delay={0.9} duration={1.4} />
      <Meter x={150} y={600} w={700} value={0.983} tone="accent" label="majority vote of 25" valueLabel="98%" show={ml} delay={1.5} duration={1.4} />
      <Box x={500} y={690} w={760} h={64} fill="soft" tone="success" show={c.during(7, 7)} />
      <Label x={500} y={690} size="sm" wrap={720} show={c.during(7, 7)}>
        members must be decent and make different mistakes
      </Label>

      <Box x={500} y={360} w={820} h={180} fill="soft" tone="accent" show={final} />
      <Label x={500} y={315} size="md" wrap={760} show={final}>
        Independent errors cancel; shared errors stay.
      </Label>
      <Label x={500} y={420} size="sm" tone="muted" wrap={760} show={final} delay={0.2}>
        Averaging cuts variance, not bias.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'A crowd of guessers',
  steps: [
    { caption: 'A jar holds 500 sweets. One person guesses 620: off by 120. A single guess has its own error.', duration: 6500 },
    { caption: 'Eight more people guess. Some are too high, some too low. On average a single guess is **64** sweets off.', duration: 7500 },
    {
      caption: 'Now average all nine guesses: **504**. Only 4 off, better than almost every person in the crowd.',
      checkpoint: {
        prompt: 'Each guess is about 64 off on average. How far off is the average of all nine guesses?',
        options: ['About 64, the same', 'Much less than 64', 'More than 64'],
        answer: 1,
        explanation: 'The highs and lows point in opposite directions, so they cancel when averaged. The average is 504, only 4 off.',
      },
      duration: 9000,
    },
    { caption: 'Why: each guess is the truth plus that person\'s own error. The errors point in **different directions**. Averaging adds them up, and opposite errors cancel.', duration: 9000 },
    { caption: 'Side by side: a typical single guess is 64 off, the average is 4 off. This only works because the errors are **independent**: one person\'s mistake says nothing about another\'s.', duration: 9500 },
    { caption: 'The catch: suppose everyone read the same misleading label on the jar. Now all guesses lean high **together**. The average is 650, still 150 off. A **shared** error does not cancel.', duration: 10500 },
    { caption: 'In machine learning the guessers are **models**. Numbers are averaged; classes go to a **majority vote**. Five independent models, each right 70% of the time, vote correctly 84% of the time.', duration: 10500 },
    { caption: 'So an ensemble needs members that are each better than chance and that make **different mistakes**. Averaging reduces variance, the scatter between models, not a bias they all share.', duration: 9500 },
    { caption: 'Interview answer: ensembles work because independent errors cancel when you average or vote, which reduces variance. Members must be decent and diverse; shared errors do not average away.', duration: 9500 },
  ],
  Scene,
});

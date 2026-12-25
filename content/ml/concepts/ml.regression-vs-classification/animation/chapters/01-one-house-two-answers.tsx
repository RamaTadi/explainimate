'use client';
import { Arrow, Box, Dim, Label, SceneTitle, defineChapter, useLessonClock } from '@/lesson';

// Price scale for the regression panel: $200k .. $450k mapped onto x 380 .. 920.
const X0 = 380;
const X1 = 920;
const px = (k: number) => X0 + ((k - 200) / 250) * (X1 - X0);
const TRACK_Y = 290;

const CHEAP_X = 540;
const EXP_X = 800;
const BUCKET_Y = 610;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const reg = s >= 1;
  const cls = s >= 3;
  const tokenX = s === 4 ? CHEAP_X : EXP_X;
  const tokenY = s >= 3 ? BUCKET_Y - 72 : 500;
  return (
    <>
      <SceneTitle sub="same houses, two kinds of answer">Regression vs classification</SceneTitle>

      {/* the input */}
      <Box x={190} y={330} w={240} h={120} label="120 m²" sub="3 bedrooms" tag="input: one house" glow={s === 0} />
      <Arrow from={[190, 392]} to={[190, 478]} tone="muted" />
      <Box x={190} y={520} w={200} h={76} label="model" tone="accent" fill="soft" />
      <Label x={190} y={640} size="sm" tone="faint" wrap={240} show={s === 0}>
        what should it output?
      </Label>

      {/* regression panel */}
      <Dim when={s === 3 || s === 4}>
        <Label x={X0} y={190} anchor="start" size="sm" weight={650} tone={s === 0 ? 'faint' : 'ink'}>
          Regression: "What will it sell for?"
        </Label>
        <Arrow from={[292, 500]} to={[X0 - 24, TRACK_Y - 24]} tone="accent" show={reg && s <= 2} />
        <Box x={(X0 + X1) / 2} y={TRACK_Y} w={X1 - X0} h={8} radius={4} fill="soft" tone="muted" show={reg} />
        <Label x={X0} y={TRACK_Y + 40} size="xs" tone="faint" mono show={reg}>
          $200k
        </Label>
        <Label x={X1} y={TRACK_Y + 40} size="xs" tone="faint" mono show={reg}>
          $450k
        </Label>
        <Box x={px(280)} y={TRACK_Y} w={14} h={46} radius={4} fill="solid" tone="accent" show={reg} />
        <Label x={px(280)} y={TRACK_Y - 50} size="sm" mono weight={650} tone="accent" show={reg}>
          $280,000
        </Label>
        <Box x={px(310)} y={TRACK_Y} w={14} h={46} radius={4} fill="solid" tone="success" show={s >= 2} />
        <Label x={px(310) + 10} y={TRACK_Y + 40} anchor="start" size="xs" mono tone="success" show={s >= 2}>
          true $310,000
        </Label>
        <Box x={px(420)} y={TRACK_Y} w={14} h={46} radius={4} fill="solid" tone="danger" show={s >= 2} />
        <Label x={px(420)} y={TRACK_Y - 50} size="sm" mono weight={650} tone="danger" show={s >= 2}>
          $420,000
        </Label>
        <Label x={X0} y={TRACK_Y + 95} anchor="start" size="sm" tone="success" show={s >= 2}>
          $280,000 is $30,000 off: a small miss
        </Label>
        <Label x={X0} y={TRACK_Y + 130} anchor="start" size="sm" tone="danger" show={s >= 2}>
          $420,000 is $110,000 off: a big miss
        </Label>
      </Dim>

      {/* classification panel */}
      <Dim when={s === 1 || s === 2}>
        <Label x={X0} y={490} anchor="start" size="sm" weight={650} tone={s === 0 ? 'faint' : 'ink'}>
          Classification: "Cheap or expensive?"
        </Label>
        <Arrow from={[292, 540]} to={[CHEAP_X - 130, BUCKET_Y]} tone="accent" show={cls && s <= 4} />
        <Box x={CHEAP_X} y={BUCKET_Y} w={220} h={96} label="cheap" sub="under $250k" tone={s === 4 ? 'danger' : 'muted'} fill="soft" show={cls} />
        <Box x={EXP_X} y={BUCKET_Y} w={220} h={96} label="expensive" sub="$250k or more" tone={s === 3 ? 'success' : 'muted'} fill="soft" show={cls} />
        <Box x={tokenX} y={tokenY} w={96} h={30} radius={15} fill="solid" tone={s === 4 ? 'danger' : 'success'} label="house" labelSize="xs" show={s === 3 || s === 4} />
        <Label x={EXP_X} y={BUCKET_Y + 80} size="sm" tone="success" weight={650} show={s === 3}>
          right
        </Label>
        <Label x={CHEAP_X} y={BUCKET_Y + 80} size="sm" tone="danger" weight={650} show={s === 4}>
          wrong: no "almost"
        </Label>
      </Dim>

      <Label x={500} y={712} size="sm" tone="accent" weight={650} wrap={900} show={s === 5}>
        delivery time in minutes: 25 vs 26 is close → regression
      </Label>
      <Label x={500} y={712} size="sm" tone="accent" weight={650} wrap={900} show={s === 6}>
        a number on a scale → regression · a category → classification
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'One house, two kinds of answer',
  steps: [
    {
      caption: 'One house goes into a model: 120 m², 3 bedrooms. We can ask two different questions about it: **what will it sell for?** or **is it cheap or expensive?** The inputs are the same. Only the kind of answer differs.',
      duration: 9500,
    },
    { caption: 'Asking for the price is **regression**: the model outputs a number on a scale. Here it predicts $280,000.', duration: 7000 },
    {
      caption: 'The true price was $310,000, so the model is $30,000 off. A prediction of $420,000 would be $110,000 off, which is worse. In regression **close counts**: an error is a distance.',
      duration: 10000,
    },
    {
      caption: 'Asking "cheap or expensive?" is **classification**: the model picks one category from a fixed list. Here it says "expensive", and that is right.',
      duration: 8000,
    },
    {
      caption: 'If it said "cheap", it would simply be **wrong**. There is no "almost cheap": categories have no distance between them, so each prediction is right or wrong.',
      duration: 9000,
    },
    {
      caption: 'Delivery time in minutes is a number on a scale. Being 1 minute off is better than 20 minutes off, so it is **regression**.',
      checkpoint: {
        prompt: 'An app predicts how many minutes a pizza delivery will take. Regression or classification?',
        options: ['Regression', 'Classification'],
        answer: 0,
        explanation: 'The answer is a quantity where a small miss beats a big miss. "Late or on time?" would be classification.',
      },
      duration: 8000,
    },
    {
      caption: 'The interview line: **regression** predicts a continuous number, so errors are distances; **classification** predicts a category from a fixed set, so each prediction is right or wrong. House price is regression; "cheap or expensive" from the same data is classification.',
      duration: 12000,
    },
  ],
  Scene,
});

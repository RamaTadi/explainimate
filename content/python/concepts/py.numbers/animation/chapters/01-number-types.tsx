'use client';
import { Arrow, Box, Cells, Label, SceneTitle, defineChapter, useLessonClock } from '@/lesson';

const INT_DIGITS = ['1', '2', '6', '7', '6', '5', '0', '6', '0', '0', '2', '2'];
const FLOAT_SLOTS = ['1', '.', '2', '6', '7', '6', '5', '0'];

function Scene() {
  const c = useLessonClock();
  // the int row grows digit by digit; the float row has a fixed number of slots
  const intLen = c.pick({ 0: 0, 1: 1, 2: 6, 3: 12 });
  const planeStage = c.during(7, 8);
  return (
    <>
      <SceneTitle sub="three kinds of number, built in">int, float and complex</SceneTitle>

      <Label x={60} y={185} size="sm" tone="accent" anchor="start" weight={620} show={c.at(1) && !c.at(7)}>
        int: whole numbers, as many digits as needed
      </Label>
      <Cells values={INT_DIGITS.slice(0, intLen)} keys={INT_DIGITS.slice(0, intLen).map((_, i) => i)} x={60} y={260} cell={56} gap={8} indices={false} highlight={c.during(3, 3) ? { 11: 'accent' } : {}} show={c.at(1) && !c.at(7)} />
      <Label x={880} y={260} size="sm" tone="muted" anchor="start" show={c.during(3, 4)}>
        …
      </Label>
      <Label x={500} y={330} size="sm" tone="muted" wrap={860} show={c.during(3, 3)}>
        2 ** 100 = 1267650600228229401496703205376, every digit exact
      </Label>

      <Label x={60} y={420} size="sm" tone="info" anchor="start" weight={620} show={c.at(4) && !c.at(7)}>
        float: fixed number of slots (about 16 digits)
      </Label>
      <Cells values={FLOAT_SLOTS} x={60} y={495} cell={56} gap={8} indices={false} highlight={{ 0: 'info', 2: 'info', 3: 'info', 4: 'info', 5: 'info', 6: 'info', 7: 'info' }} show={c.at(4) && !c.at(7)} />
      <Box x={680} y={495} w={150} h={56} label="e+30" mono tone="info" fill="soft" show={c.at(4) && !c.at(7)} />
      <Label x={500} y={570} size="sm" tone="muted" wrap={860} show={c.during(4, 4)}>
        2.0 ** 100 → 1.2676506002282294e+30: later digits are dropped
      </Label>
      <Box x={500} y={620} w={520} h={70} label="1 + 2.0 → 3.0   ·   10 / 2 → 5.0" mono labelSize="sm" tone="info" fill="soft" show={c.during(6, 6)} />

      <Arrow from={[200, 600]} to={[820, 600]} show={planeStage} trim={0} />
      <Arrow from={[300, 690]} to={[300, 200]} show={planeStage} trim={0} />
      <Label x={830} y={630} size="xs" tone="faint" anchor="end" show={planeStage}>
        real
      </Label>
      <Label x={315} y={210} size="xs" tone="faint" anchor="start" show={planeStage}>
        imaginary (j)
      </Label>
      <Arrow from={[300, 600]} to={[540, 280]} tone="accent" label="abs(z) = 5.0" labelOffset={-80} show={planeStage && c.at(8)} trim={[0, 14]} />
      <Box x={555} y={265} w={150} h={56} label="3 + 4j" mono tone="accent" fill="soft" glow show={planeStage} />
      <Label x={540} y={630} size="xs" tone="faint" show={planeStage}>
        3
      </Label>
      <Label x={270} y={280} size="xs" tone="faint" show={planeStage}>
        4
      </Label>
      <Label x={500} y={420} size="md" tone="success" weight={620} wrap={860} show={c.at(9)}>
        int: exact, any size · float: fixed size, ~16 digits · complex: real + imaginary
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Three kinds of number',
  steps: [
    { caption: 'Python has three built-in number types. The first two, **int** and **float**, are everywhere; the third, **complex**, is for maths and science code.' },
    { caption: 'An **int** (integer) is a whole number. Watch what happens as we compute `2 ** 100`, 2 to the power 100.' },
    { caption: 'In many languages an integer has a fixed size and **overflows**: it runs out of room and wraps around to a wrong value. Python\'s int instead just grows more digits.' },
    {
      caption: '`2 ** 100` is printed with every one of its 31 digits exact. The only limit is your computer\'s memory.',
      checkpoint: {
        prompt: 'What does `2 ** 1000` give in Python?',
        options: ['An overflow error', 'A wrong, wrapped-around number', 'The exact answer, with about 300 digits'],
        answer: 2,
        explanation: 'Python ints grow as large as needed, so the answer is exact. It just takes a bit more memory and time.',
      },
    },
    { caption: 'A **float** is a number with a decimal point. It lives in a **fixed amount of space**, so it keeps only about 16 significant digits. `2.0 ** 100` keeps the first digits and an exponent: `e+30` means "times 10 to the power 30".', duration: 8000 },
    { caption: 'So the trade-off: an int is **exact** but only for whole numbers; a float covers fractions and huge ranges but with **limited precision**.' },
    { caption: 'When an int meets a float, the result is a float: `1 + 2.0` is `3.0`. And `/` always gives a float: `10 / 2` is `5.0`.' },
    { caption: 'The third type, **complex**, has a real part and an imaginary part, written with `j`. Picture it as a point on a plane: `3 + 4j` is 3 across and 4 up.' },
    { caption: '`z.real` is 3.0, `z.imag` is 4.0, and `abs(z)` is its distance from zero: 5.0.' },
    { caption: 'Summary: ints are exact and never overflow; floats are fixed-size with about 16 digits of precision; complex numbers pair a real and an imaginary part.' },
  ],
  Scene,
});

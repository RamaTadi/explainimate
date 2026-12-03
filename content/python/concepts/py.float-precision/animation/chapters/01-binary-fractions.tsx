'use client';
import { Arrow, Box, Cells, Label, SceneTitle, defineChapter, useLessonClock } from '@/lesson';

// 0.1 in binary: 0.0 0011 0011 0011 … (the pattern never ends)
const BITS = ['0', '.', '0', '0', '0', '1', '1', '0', '0', '1', '1', '0', '0', '1', '1'];

// number line: 0.3 sits at x=500; 1 unit on screen = a tiny distance, exaggerated
const LINE_Y = 470;

function Scene() {
  const c = useLessonClock();
  const bitsShown = c.pick({ 0: 0, 2: BITS.length });
  const chopped = c.at(3);
  const lineStage = c.during(5, 8);
  const band = c.at(7);
  return (
    <>
      <SceneTitle sub="decimals stored in binary are rounded">Why 0.1 + 0.2 != 0.3</SceneTitle>

      <Box x={500} y={220} w={620} h={80} label="0.1 + 0.2  →  0.30000000000000004" mono tone={c.during(0, 1) ? 'danger' : 'muted'} fill="soft" glow={c.during(0, 0)} show={!lineStage && !c.at(9)} />
      <Label x={500} y={295} size="sm" tone="muted" wrap={820} show={c.during(1, 1)}>
        same answer in almost every language: it is how floats are stored
      </Label>

      <Label x={60} y={330} size="sm" tone="accent" anchor="start" weight={620} show={c.during(2, 4)}>
        0.1 written in binary (base 2):
      </Label>
      <Cells
        values={BITS.slice(0, bitsShown)}
        x={60}
        y={400}
        cell={46}
        gap={5}
        indices={false}
        dim={chopped ? [11, 12, 13, 14] : []}
        highlight={c.during(2, 2) ? { 3: 'accent', 4: 'accent', 5: 'accent', 6: 'accent' } : chopped ? { 10: 'danger' } : {}}
        show={c.during(2, 4)}
      />
      <Label x={840} y={400} size="md" tone="muted" anchor="start" show={c.during(2, 2)}>
        …forever
      </Label>
      <Arrow from={[593, 490]} to={[593, 428]} tone="danger" show={c.during(3, 3)} trim={0} />
      <Label x={615} y={475} size="sm" tone="danger" anchor="start" show={c.during(3, 3)}>
        chopped here
      </Label>
      <Box x={500} y={560} w={720} h={76} label="stored: 0.10000000000000000555…" mono tone="danger" fill="soft" show={c.during(3, 4)} />

      <Arrow from={[100, LINE_Y]} to={[900, LINE_Y]} head="none" tone="muted" show={lineStage} trim={0} />
      <Box x={500} y={LINE_Y} w={4} h={60} tone="ink" fill="solid" radius={1} show={lineStage} />
      <Label x={500} y={LINE_Y - 60} size="sm" mono show={lineStage}>
        stored 0.3
      </Label>
      <Box x={560} y={LINE_Y} w={22} h={22} radius={11} tone="accent" fill="solid" glow={c.during(5, 6)} show={c.at(5) && lineStage} />
      <Label x={600} y={LINE_Y + 55} size="sm" mono tone="accent" show={c.at(5) && lineStage}>
        0.1 + 0.2
      </Label>
      <Label x={500} y={600} size="sm" tone="danger" wrap={820} show={c.during(6, 6)}>
        == asks “exactly equal?” → False (the gap is exaggerated here)
      </Label>
      <Box x={500} y={LINE_Y} w={220} h={44} tone="success" fill="soft" dashed show={band && lineStage} />
      <Label x={500} y={600} size="sm" tone="success" wrap={820} show={c.during(7, 8)}>
        math.isclose(0.1 + 0.2, 0.3) → True
      </Label>
      <Label x={500} y={670} size="sm" tone="muted" wrap={820} show={c.during(8, 8)}>
        for money: use Decimal, or count whole cents as ints
      </Label>
      <Label x={500} y={420} size="md" tone="success" weight={620} wrap={820} show={c.at(9)}>
        Floats are rounded binary fractions. Never compare them with == ; use math.isclose.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Binary fractions get rounded',
  steps: [
    { caption: 'Add `0.1 + 0.2` in Python and you get `0.30000000000000004`. And `0.1 + 0.2 == 0.3` is **False**.' },
    { caption: 'This is not a Python bug. Almost every language does the same, because of how computers store numbers with a decimal point (**floats**).' },
    { caption: 'Floats are stored in **binary**: base 2, only 0s and 1s. Just as 1/3 is 0.333… forever in decimal, 0.1 in binary is `0.000110011…` and the `0011` repeats forever.', duration: 8000 },
    { caption: 'A float only has room for a **fixed number of binary digits**, so the pattern is chopped off.' },
    { caption: 'The stored value is `0.10000000000000000555…`. Python usually *prints* it as `0.1`, but the tiny error is really there. 0.2 and 0.3 are also slightly off.',
      checkpoint: {
        prompt: 'After chopping, the stored value of 0.1 is…',
        options: ['Exactly 0.1', 'Very slightly different from 0.1', 'Rounded to 0'],
        answer: 1,
        explanation: 'Cutting off an endless pattern always loses a tiny piece, so the stored number is a hair away from 0.1. The same happens to 0.2 and 0.3.',
      },
    },
    { caption: 'Add the stored 0.1 and the stored 0.2. Their small errors add up, and the sum lands a hair to the right of the stored 0.3.' },
    { caption: '`==` asks "**exactly** equal?". The two points are not in exactly the same place, so the answer is False.' },
    { caption: 'The fix: ask "**close enough**?". `math.isclose(a, b)` draws a tiny tolerance band around one number and checks that the other falls inside.', duration: 6500 },
    { caption: 'When values must be exact in decimal, such as money, use the `decimal` module, which stores decimal digits, or store whole cents as ints.' },
    { caption: 'Remember: 0.1 has no exact binary form, so floats carry tiny rounding errors. Compare floats with `math.isclose`, not `==`.' },
  ],
  Scene,
});

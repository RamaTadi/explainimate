'use client';
import { BarChart, Box, Cells, Label, Matrix, SceneTitle, defineChapter, useLessonClock, type Tone } from '@/lesson';

// One simulated run of fair coin tosses (seeded): heads after 10, 100 and 10,000 tosses.
const RUNS = [
  { n: '10', heads: 7, total: 10 },
  { n: '100', heads: 54, total: 100 },
  { n: '10,000', heads: 5030, total: 10000 },
];

const RX = 600;

function Scene() {
  const c = useLessonClock();
  const run = RUNS[Math.min(2, c.step)] ?? RUNS[0]!;
  const pH = run.heads / run.total;
  const coins = c.during(0, 2);
  const die = c.during(3, 4) || c.during(6, 7);
  const dieHl = c.pick<Record<number, Tone>>({
    3: { 5: 'accent' },
    4: { 0: 'info', 1: 'warning' },
    6: { 1: 'info', 3: 'info', 5: 'info' },
    7: { 1: 'info', 3: 'info', 5: 'accent' },
    8: {},
  });
  const dieDim = c.during(7, 7) ? [0, 2, 4] : [];
  return (
    <>
      <SceneTitle sub="how often something happens, in the long run">Probability basics</SceneTitle>

      {/* coin tosses: the fraction settles */}
      <BarChart
        bars={[
          { label: 'heads', value: pH, tone: 'accent' },
          { label: 'tails', value: 1 - pH, tone: 'info' },
        ]}
        x={90}
        y={230}
        w={380}
        h={320}
        max={1}
        format={(v) => v.toFixed(3)}
        yLabel="fraction of tosses"
        show={coins}
      />
      <Label x={RX} y={260} anchor="start" size="md" weight={650} show={coins}>
        {`after ${run.n} tosses`}
      </Label>
      <Label x={RX} y={320} anchor="start" size="sm" mono tone="accent" show={coins}>
        {`${run.heads.toLocaleString('en-US')} heads → ${pH.toFixed(3)}`}
      </Label>
      <Label x={RX} y={400} anchor="start" size="sm" tone="muted" wrap={360} show={c.during(0, 1)}>
        short runs are noisy
      </Label>
      <Box x={RX + 180} y={420} w={360} h={90} label="P(heads) = 0.5" sub="where the fraction settles" labelSize="md" tone="accent" fill="soft" glow={c.during(2, 2)} show={c.during(2, 2)} />
      <Label x={RX} y={520} anchor="start" size="xs" tone="faint" wrap={360} show={coins}>
        one simulated run of a fair coin
      </Label>

      {/* a die: six equally likely outcomes */}
      <Cells values={[1, 2, 3, 4, 5, 6]} x={90} y={300} cell={90} gap={10} indices={false} highlight={dieHl} dim={dieDim} label="one roll of a die" show={die} />
      <Label x={90} y={420} anchor="start" size="md" mono show={c.during(3, 3)}>
        P(6) = 1/6
      </Label>
      <Label x={90} y={470} anchor="start" size="sm" tone="muted" show={c.during(3, 3)}>
        1 favourable outcome out of 6 equally likely ones
      </Label>

      {/* mutually exclusive */}
      <Label x={90} y={420} anchor="start" size="md" mono show={c.during(4, 4)}>
        P(1 or 2) = 1/6 + 1/6 = 2/6
      </Label>
      <Box x={330} y={530} w={480} h={90} label="mutually exclusive" sub="cannot both happen in one roll, so add" labelSize="sm" tone="warning" fill="soft" show={c.during(4, 4)} />

      {/* independent: two coins */}
      <Matrix
        data={[
          ['H, H', 'H, T'],
          ['T, H', 'T, T'],
        ]}
        x={170}
        y={250}
        cell={130}
        brackets={false}
        rowHighlight={{ 0: 'info' }}
        colHighlight={{ 0: 'accent' }}
        highlight={[{ r: 0, c: 0, tone: 'success' }]}
        show={c.during(5, 5)}
      />
      <Label x={150} y={315} anchor="end" size="xs" tone="info" show={c.during(5, 5)}>
        first heads
      </Label>
      <Label x={235} y={225} size="xs" tone="accent" show={c.during(5, 5)}>
        second heads
      </Label>
      <Label x={RX} y={280} anchor="start" size="md" mono show={c.during(5, 5)}>
        P(both heads) = 1/4
      </Label>
      <Label x={RX} y={330} anchor="start" size="md" mono tone="accent" show={c.during(5, 5)}>
        = 1/2 × 1/2
      </Label>
      <Label x={RX} y={375} anchor="start" size="xs" tone="success" show={c.during(5, 5)}>
        both heads: 1 cell of 4
      </Label>
      <Box x={RX + 180} y={450} w={360} h={100} label="independent" sub="one doesn't change the other" labelSize="sm" tone="info" fill="soft" show={c.during(5, 5)} />

      {/* conditional */}
      <Label x={90} y={420} anchor="start" size="sm" tone="muted" show={c.during(6, 6)}>
        You are told: the roll is even.
      </Label>
      <Label x={90} y={420} anchor="start" size="md" mono tone="accent" show={c.during(7, 7)}>
        P(6 | even) = 1/3
      </Label>
      <Label x={90} y={480} anchor="start" size="sm" tone="muted" wrap={820} show={c.during(7, 7)}>
        only 3 outcomes are still possible, and 6 is one of them
      </Label>
      <Box x={500} y={590} w={820} h={80} label="P(A | B) = P(A and B) / P(B) = (1/6) / (3/6)" mono labelSize="sm" tone="accent" fill="soft" glow={c.during(7, 7)} show={c.during(7, 7)} />

      {/* ML: models output conditional probabilities */}
      <Box x={500} y={430} w={760} h={110} label="P(spam | this email's words) = 0.92" sub="a classifier's output is a conditional probability" mono labelSize="sm" tone="accent" fill="soft" show={c.at(8)} />
      <Label x={500} y={540} size="sm" tone="muted" wrap={880} show={c.during(8, 8)}>
        not the same as P(these words | spam): watch the direction
      </Label>
      <Box x={290} y={600} w={340} h={80} label="exclusive" sub="can't both happen: add" labelSize="sm" tone="warning" fill="soft" show={c.at(9)} />
      <Box x={710} y={600} w={340} h={80} label="independent" sub="no influence: multiply" labelSize="sm" tone="info" fill="soft" show={c.at(9)} />
    </>
  );
}

export default defineChapter({
  title: 'How often, in the long run',
  steps: [
    { caption: 'A **probability** is a number from 0 (never) to 1 (always) that says how often something happens in the long run. Toss a fair coin 10 times: here 7 came up heads, a fraction of 0.7.' },
    { caption: 'After 100 tosses the fraction of heads is 0.54. Short runs wobble a lot.' },
    { caption: 'After 10,000 tosses it is 0.503. The fraction **settles** near 0.5, and that long-run value is what we mean by P(heads) = 0.5.', duration: 8000 },
    { caption: 'With equally likely outcomes, probability is favourable outcomes over all outcomes. A die has 6 faces, so P(6) = 1/6.' },
    { caption: '"Roll a 1" and "roll a 2" are **mutually exclusive**: one roll cannot be both. For exclusive events, P(A or B) is simply P(A) + P(B) = 2/6.' },
    { caption: 'Now toss two coins. They are **independent**: the first result does not change the second. For independent events, P(A and B) = P(A) × P(B), so both heads is 1/2 × 1/2 = 1/4, one cell out of four.', duration: 9000 },
    {
      caption: 'A **conditional probability** asks: given that B happened, how likely is A? Someone rolls a die and tells you the result is even.',
      checkpoint: {
        prompt: 'Given that the roll is even, what is the probability it is a 6?',
        options: ['1/6', '1/3', '1/2'],
        answer: 1,
        explanation: 'Only 2, 4 and 6 are still possible, all equally likely, and 6 is one of them.',
      },
    },
    { caption: 'Knowing "even" removes 1, 3 and 5. Of the 3 outcomes left, one is a 6, so P(6 | even) = 1/3. In general P(A | B) = P(A and B) / P(B).', duration: 9000 },
    { caption: 'This is the language of ML outputs. A spam filter that says 0.92 is reporting a conditional probability: the chance of spam **given** this email\'s words.' },
    { caption: 'The interview line: probability is the long-run frequency of an event. Exclusive events cannot happen together, so their probabilities add; independent events do not affect each other, so they multiply. P(A | B) is the chance of A once you know B.' },
  ],
  Scene,
});

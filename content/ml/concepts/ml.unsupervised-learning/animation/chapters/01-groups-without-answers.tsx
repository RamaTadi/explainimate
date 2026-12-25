'use client';
import { Arrow, Box, Label, SceneTitle, defineChapter, useLessonClock, type Point, type Tone } from '@/lesson';

// Plot: visits per month (x) and monthly spend in $100s (y), both 0..10.
const PX = 90;
const PY = 180;
const PW = 480;
const PH = 440;
const P = (x: number, y: number): Point => [PX + (x / 10) * PW, PY + PH - (y / 10) * PH];

// 18 simulated customers; groups as found by k-means with 3 clusters (checked in Python).
const PTS: readonly (readonly [number, number, number])[] = [
  [2.2, 2.6, 0], [2.2, 1.1, 0], [2.6, 2.3, 0], [1.6, 2.4, 0], [2.3, 2.2, 0], [2.0, 2.4, 0],
  [7.0, 2.9, 1], [7.2, 3.4, 1], [7.5, 2.8, 1], [7.0, 2.8, 1], [7.5, 2.8, 1], [8.4, 3.7, 1],
  [3.1, 6.7, 2], [4.9, 7.7, 2], [5.1, 8.2, 2], [6.5, 7.2, 2], [4.7, 9.4, 2], [5.5, 8.5, 2],
];
const CENTRES = [
  { x: 2.15, y: 2.17, r: 62, name: 'occasional', tone: 'info' as Tone },
  { x: 7.43, y: 3.07, r: 72, name: 'frequent, small baskets', tone: 'success' as Tone },
  { x: 4.97, y: 7.95, r: 105, name: 'big spenders', tone: 'accent' as Tone },
];
const ODD: Point = P(9.5, 9.6);
const RX = 630;

function Scene() {
  const c = useLessonClock();
  const grouped = c.at(2);
  return (
    <>
      <SceneTitle sub="find structure in data that has no answer key">Unsupervised learning</SceneTitle>

      {/* axes */}
      <Arrow from={P(0, 0)} to={P(10.3, 0)} tone="faint" width="hair" draw={false} />
      <Arrow from={P(0, 0)} to={P(0, 10.3)} tone="faint" width="hair" draw={false} />
      <Label x={P(10, 0)[0]} y={P(0, 0)[1] + 28} anchor="end" size="xs" tone="faint">
        visits per month
      </Label>
      <Label x={PX} y={PY - 26} anchor="start" size="xs" tone="faint">
        monthly spend ($100s)
      </Label>

      {/* group rings */}
      {CENTRES.map((g, i) => (
        <Box key={`ring${i}`} x={P(g.x, g.y)[0]} y={P(g.x, g.y)[1]} w={g.r * 2} h={g.r * 2} radius={g.r} tone={g.tone} fill="soft" dashed strokeWidth="hair" show={grouped} delay={i * 0.15} />
      ))}

      {/* customers */}
      {PTS.map(([x, y, g], i) => (
        <Box key={i} x={P(x, y)[0]} y={P(x, y)[1]} w={18} h={18} radius={9} tone={grouped ? (CENTRES[g]?.tone ?? 'ink') : 'muted'} fill="solid" />
      ))}

      {/* group names (given by people, not the algorithm) */}
      {CENTRES.map((g, i) => (
        <Label key={`n${i}`} x={i === 2 ? P(g.x, g.y)[0] + g.r + 12 : P(g.x, g.y)[0]} y={i === 2 ? P(g.x, g.y)[1] : P(g.x, g.y)[1] - g.r - 18} anchor={i === 2 ? 'start' : 'middle'} size="xs" weight={650} tone={g.tone} show={c.at(3)}>
          {g.name}
        </Label>
      ))}

      {/* an odd one out */}
      <Box x={ODD[0]} y={ODD[1]} w={22} h={22} radius={11} tone="danger" fill="solid" glow show={c.during(6, 6)} />
      <Label x={ODD[0] + 14} y={ODD[1] - 34} anchor="end" size="xs" tone="danger" weight={650} show={c.during(6, 6)}>
        fits no group: check it
      </Label>

      {/* right panel */}
      <Box x={RX + 170} y={260} w={340} h={90} label="no labels" sub="just measurements, no answer key" labelSize="sm" tone="muted" fill="soft" show={c.during(0, 1)} />
      <Label x={RX} y={360} anchor="start" size="sm" tone="muted" wrap={340} show={c.during(1, 1)}>
        supervised: every example comes with its answer
      </Label>
      <Label x={RX} y={450} anchor="start" size="sm" tone="accent" weight={650} wrap={340} show={c.during(1, 1)}>
        unsupervised: there is no answer to copy
      </Label>
      <Box x={RX + 170} y={260} w={340} h={90} label="clustering" sub="k-means, asked for 3 groups" labelSize="sm" tone="accent" fill="soft" glow={c.during(2, 2)} show={c.during(2, 3)} />
      <Label x={RX} y={360} anchor="start" size="sm" tone="muted" wrap={340} show={c.during(2, 3)}>
        similar customers end up in the same group
      </Label>
      <Label x={RX} y={440} anchor="start" size="sm" tone="info" wrap={340} show={c.during(3, 3)}>
        the names come from people looking at each group
      </Label>
      <Box x={RX + 170} y={300} w={340} h={130} label="useful and stable?" sub="judge by what they let you do" labelSize="sm" tone="success" fill="soft" show={c.during(5, 5)} />
      <Label x={RX} y={420} anchor="start" size="sm" tone="muted" wrap={340} show={c.during(5, 5)}>
        how many groups is your choice too
      </Label>
      <Box x={RX + 170} y={260} w={340} h={90} label="anomaly detection" sub="flag what fits no group" labelSize="sm" tone="danger" fill="soft" show={c.during(6, 6)} />
      <Label x={RX} y={370} anchor="start" size="sm" tone="muted" wrap={340} show={c.during(6, 6)}>
        also: compress many features into a few (dimensionality reduction)
      </Label>
      <Box x={RX + 170} y={360} w={340} h={160} label="data → structure" sub="groups, oddities, simpler views" labelSize="md" tone="accent" fill="soft" show={c.at(7)} />
    </>
  );
}

export default defineChapter({
  title: 'Groups without answers',
  steps: [
    { caption: 'A shop has 18 customers, each described by visits per month and monthly spend. There are **no labels**: nobody has said which kind of customer anyone is.' },
    { caption: 'In supervised learning every example would come with its answer. Here there is nothing to copy. **Unsupervised learning** looks for structure in the data itself.' },
    { caption: 'A **clustering** algorithm (here k-means, asked for 3 groups) puts customers that are close together, meaning similar, into the same group. The groups appear with no answer key at all.', duration: 9000 },
    { caption: 'The algorithm only found the groups. People look at them and give them meaning: occasional visitors, frequent small baskets, big spenders. Marketing can now treat each group differently.', duration: 9000 },
    {
      caption: 'With no answer key, checking the result is harder.',
      checkpoint: {
        prompt: 'How do you know these groups are good?',
        options: ['Compute accuracy against the true labels', 'Check they are useful and stable, since there are no true labels', 'The algorithm guarantees they are correct'],
        answer: 1,
        explanation: 'There are no labels to compare with. You judge whether the groups are stable (they reappear on new data) and useful for a decision.',
      },
    },
    { caption: 'There is no accuracy to compute. You judge groups by whether they are **stable** (they reappear with new data) and **useful** for a decision. Even the number of groups is a choice you make.', duration: 9000 },
    { caption: 'A second use: a point that fits no group is unusual, so it can be flagged for review. That is **anomaly detection**, handy for new kinds of fraud no one has labelled yet. A third: compressing many features into a few.', duration: 10000 },
    { caption: 'The interview line: unsupervised learning finds structure in unlabelled data, such as clusters of similar customers, unusual points or a compressed view. With no answer key, people interpret the results and judge them by stability and usefulness.' },
  ],
  Scene,
});

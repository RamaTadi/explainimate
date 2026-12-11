'use client';
import { Arrow, Box, Dim, Label, Meter, SceneTitle, defineChapter, useLessonClock } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   spam warning · not spam info · impurity bars muted→accent · chosen split success
 * Illustrative counts. Gini = 1 − Σp²; entropy = −Σ p·log₂p; values computed below.
 */

const gini = (a: number, b: number) => 1 - (a / (a + b)) ** 2 - (b / (a + b)) ** 2;
const ent = (a: number, b: number) => -[a / (a + b), b / (a + b)].reduce((t, p) => t + (p > 0 ? p * Math.log2(p) : 0), 0);
type Kids = readonly [readonly [number, number], readonly [number, number]];
const after = (k: Kids, f: (a: number, b: number) => number) => k.reduce((t, [a, b]) => t + ((a + b) / 10) * f(a, b), 0);

const CANDS: readonly { id: string; q: string; cx: number; kids: Kids; at: number }[] = [
  { id: 'A', q: 'contains "free"?', cx: 170, kids: [[4, 1], [1, 4]], at: 2 },
  { id: 'B', q: 'sent at night?', cx: 500, kids: [[3, 3], [2, 2]], at: 3 },
  { id: 'C', q: 'has a link?', cx: 830, kids: [[5, 3], [0, 2]], at: 4 },
];

function Dots({ x, y, spam, ham, perRow = 5, delay = 0 }: { x: number; y: number; spam: number; ham: number; perRow?: number; delay?: number }) {
  const n = spam + ham;
  const rows = Math.ceil(n / perRow);
  return (
    <>
      {Array.from({ length: n }, (_, i) => {
        const r = Math.floor(i / perRow);
        const inRow = Math.min(perRow, n - r * perRow);
        const col = i % perRow;
        return (
          <Box key={i} x={x + (col - (inRow - 1) / 2) * 24} y={y + (r - (rows - 1) / 2) * 24} w={18} h={18} radius={9} fill="solid" tone={i < spam ? 'warning' : 'info'} delay={delay + i * 0.03} />
        );
      })}
    </>
  );
}

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const final = c.at(8);
  const entropy = c.during(6, 6);
  const gainsOn = c.at(5);
  const f = entropy ? ent : gini;
  const parentImp = f(5, 5);
  const unit = entropy ? 'entropy' : 'Gini';
  const fmt = (v: number) => (entropy ? v.toFixed(2) : String(Number(v.toFixed(3))));

  return (
    <>
      <SceneTitle sub="score each candidate question by how mixed it leaves the groups">Choosing a split</SceneTitle>

      <Dim when={final} to={0.12}>
        {/* parent node */}
        <Box x={500} y={205} w={330} h={80} tone="ink" />
        <Dots x={500} y={205} spam={5} ham={5} perRow={10} />
        <Label x={300} y={205} anchor="end" size="sm" tone="muted">
          10 emails
        </Label>
        <Label x={700} y={190} anchor="start" size="sm" mono tone="accent" show={c.at(1)}>
          {`${unit} ${fmt(parentImp)}`}
        </Label>
        <Label x={700} y={225} anchor="start" size="xs" tone="muted" show={c.during(1, 1)} wrap={280}>
          {entropy ? '' : '1 − 0.5² − 0.5²'}
        </Label>
        <Label x={160} y={240} size="xs" tone="warning" show={s === 0}>
          ● spam
        </Label>
        <Label x={160} y={270} size="xs" tone="info" show={s === 0}>
          ● not spam
        </Label>

        {CANDS.map((cd) => {
          const on = c.at(cd.at);
          const win = gainsOn && cd.id === 'A';
          const aft = after(cd.kids, f);
          const gain = parentImp - aft;
          const dimmed = s === 7 && cd.id !== 'A';
          return (
            <Dim key={cd.id} when={dimmed} to={0.2}>
              <Arrow from={[500, 250]} to={[cd.cx, 315]} head="none" tone={win ? 'success' : 'faint'} show={on} trim={0} />
              <Label x={cd.cx} y={340} size="sm" weight={650} tone={win ? 'success' : 'ink'} show={on}>
                {cd.q}
              </Label>
              {cd.kids.map((_, k) => (
                <Box key={k} x={cd.cx + (k === 0 ? -72 : 72)} y={430} w={130} h={92} tone={win ? 'success' : 'ink'} fill="surface" show={on} delay={0.15} glow={s === 7 && cd.id === 'A'} glowTone="success" />
              ))}
              {on &&
                cd.kids.map(([a, b], k) => (
                  <Dots key={`d${k}`} x={cd.cx + (k === 0 ? -72 : 72)} y={430} spam={a} ham={b} perRow={4} delay={0.3} />
                ))}
              {cd.kids.map(([a, b], k) => (
                <Label key={`g${k}`} x={cd.cx + (k === 0 ? -72 : 72)} y={500} size="xs" mono tone="muted" show={on} delay={0.5}>
                  {fmt(f(a, b))}
                </Label>
              ))}
              <Meter x={cd.cx - 125} y={565} w={250} h={16} value={aft / parentImp} tone={win ? 'success' : 'accent'} label="after split" valueLabel={fmt(aft)} show={on} delay={0.8} duration={1.2} />
              <Label x={cd.cx} y={625} size="sm" mono weight={650} tone={win ? 'success' : 'muted'} show={gainsOn} delay={0.3}>
                {`gain ${fmt(gain)}`}
              </Label>
              <Label x={cd.cx} y={660} size="xs" tone="success" show={win && s <= 6} delay={0.6}>
                ✓ chosen
              </Label>
            </Dim>
          );
        })}

        <Label x={170} y={680} size="xs" tone="success" wrap={300} show={c.during(7, 7)} delay={0.4}>
          repeat inside each child
        </Label>
      </Dim>

      <Box x={500} y={360} w={820} h={180} fill="soft" tone="accent" show={final} />
      <Label x={500} y={315} size="md" wrap={760} show={final}>
        Pick the split with the biggest gain.
      </Label>
      <Label x={500} y={420} size="sm" tone="muted" show={final} delay={0.2}>
        {'gain = parent impurity − size-weighted child impurity\nGini and entropy usually agree'}
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Pick the purest split',
  steps: [
    { caption: 'Ten emails: five spam, five not. The tree must pick one yes/no question to split them. Which question is best? It needs a number for "how mixed is a group".', duration: 8500 },
    { caption: 'That number is **impurity**. **Gini impurity** = 1 minus the sum of each class fraction squared. Here: 1 − 0.5² − 0.5² = **0.50**, as mixed as two classes can be. A pure group scores 0.', duration: 10500 },
    { caption: 'Candidate one: "contains *free*?" gives groups of 4 spam + 1 and 1 spam + 4. Each child has Gini 0.32, so after the split the impurity is **0.32**. The bar shrank.', duration: 9500 },
    { caption: 'Candidate two: "sent at night?" gives 3/3 and 2/2. Both children are still perfectly mixed: 0.50 after the split. This question tells the tree nothing.', duration: 8500 },
    {
      caption: 'Candidate three: "has a link?" gives 5/3 and a pure 0/2. Children score 0.47 and 0, but they are **weighted by size**: 0.8 × 0.47 + 0.2 × 0 = **0.375**.',
      checkpoint: {
        prompt: '"has a link?" makes one pure group of 2 and one group of 5 spam + 3 not. Will it beat "contains free?" (0.32)?',
        options: ['Yes, a pure child wins', 'No, it scores worse than 0.32', 'They tie'],
        answer: 1,
        explanation: 'Children are weighted by their size. The big mixed group (8 of 10 emails, Gini 0.47) dominates, giving 0.375, worse than 0.32.',
      },
      duration: 10500,
    },
    { caption: '**Information gain** = parent impurity minus impurity after the split: 0.18, 0 and 0.125. The tree picks the biggest gain: "contains *free*?".', duration: 9000 },
    { caption: '**Entropy** is another impurity score, −Σ p·log₂p, in bits: 1 for a 50/50 group, 0 for a pure one. The gains change to 0.28, 0 and 0.24, but the winner is the same.', duration: 10000 },
    { caption: 'The tree is **greedy**: it takes the best split now, then repeats the same search inside each child, until groups are pure or a limit such as maximum depth stops it.', duration: 9000 },
    { caption: 'Interview answer: a tree picks the split with the highest information gain, the parent\'s impurity minus the size-weighted impurity of its children, using Gini or entropy. Both are zero for a pure node.', duration: 10000 },
  ],
  Scene,
});

'use client';
import { Arrow, Box, Label, Meter, Place, SceneTitle, Swimlane, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   features ink · filter lane info · wrapper lane warning · embedded lane success
 *   kept feature in its lane tone · dropped feature danger
 */

// Simulated house-price data (400 rows, standardized features), computed in Python:
// |correlation| with price, forward-selection order (validation R²), L1 (lasso) weights.
const F = [
  { name: 'size', corr: 0.86, order: 1, l1: 2.76 },
  { name: 'rooms', corr: 0.72, order: 2, l1: 1.37 },
  { name: 'bedrooms', corr: 0.71, order: 0, l1: 0 },
  { name: 'age', corr: 0.27, order: 3, l1: -0.87 },
  { name: 'distance', corr: 0.13, order: 4, l1: -0.63 },
  { name: 'house_id', corr: 0.01, order: 0, l1: 0 },
];
const THRESH = 0.2;
const RY = (i: number) => 272 + i * 56;
const LANES = [
  { key: 'filter', x: 250, title: 'filter', sub: 'each alone', tone: 'info' as Tone, own: 1 },
  { key: 'wrapper', x: 495, title: 'wrapper', sub: 'try subsets', tone: 'warning' as Tone, own: 3 },
  { key: 'embedded', x: 740, title: 'embedded', sub: 'L1 in training', tone: 'success' as Tone, own: 4 },
];
const LW = 230;
const BAR = 130;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const card = s === 5;

  return (
    <>
      <SceneTitle sub="keep a subset of the original columns">Feature selection</SceneTitle>

      <Place show={!card}>
        <Label x={130} y={225} size="sm" weight={650} tone="muted">feature</Label>
        {F.map((f, i) => (
          <Label key={f.name} x={130} y={RY(i)} size="sm" mono tone={s === 2 && (f.name === 'bedrooms' || f.name === 'distance') ? 'accent' : 'ink'} delay={i * 0.06}>
            {f.name}
          </Label>
        ))}
        <Label x={130} y={RY(5) + 56} size="xs" tone="faint">target: price</Label>

        {LANES.map((l) => (
          <Swimlane key={l.key} x={l.x} y={150} w={LW} h={490} title={l.title} sub={l.sub} tone={l.tone} active={s === l.own || (l.key === 'filter' && s === 2) || s === 6} show={s >= l.own} dim={s >= 1 && s <= 4 && s !== l.own && !(l.key === 'filter' && s === 2)} />
        ))}

        {/* filter: |correlation| bars with a threshold */}
        <Place show={s >= 1}>
          {F.map((f, i) => {
            const keep = f.corr >= THRESH;
            const w = Math.max(4, (f.corr / 0.9) * BAR);
            return (
              <g key={f.name}>
                <Box x={LANES[0]!.x + 20 + w / 2} y={RY(i)} w={w} h={30} radius={4} tone={keep ? 'info' : 'danger'} fill="soft" delay={0.3 + i * 0.1} glow={s === 2 && (f.name === 'bedrooms' || f.name === 'distance')} glowTone="accent" />
                <Label x={LANES[0]!.x + LW - 12} y={RY(i)} anchor="end" size="xs" mono tone={keep ? 'info' : 'danger'} delay={0.3 + i * 0.1}>{f.corr.toFixed(2)}</Label>
              </g>
            );
          })}
          <Arrow from={[LANES[0]!.x + 20 + (THRESH / 0.9) * BAR, 225]} to={[LANES[0]!.x + 20 + (THRESH / 0.9) * BAR, RY(5) + 25]} tone="muted" head="none" dashed delay={1} />
        </Place>

        {/* wrapper: forward selection */}
        <Place show={s >= 3}>
          {F.map((f, i) => (
            <Box key={f.name} x={LANES[1]!.x + LW / 2} y={RY(i)} w={150} h={40} label={f.order ? `kept, ${['1st', '2nd', '3rd', '4th'][f.order - 1]}` : 'dropped'} labelSize="sm" tone={f.order ? 'warning' : 'danger'} fill="soft" delay={f.order ? 0.6 + f.order * 0.7 : 3.8} />
          ))}
          <Meter x={LANES[1]!.x + 20} y={RY(5) + 48} w={LW - 40} value={s >= 3 ? 1 : 0} tone="warning" label="trained" valueLabel="20 models" duration={3.4} delay={0.4} />
        </Place>

        {/* embedded: L1 weights */}
        <Place show={s >= 4}>
          {F.map((f, i) => (
            <Box key={f.name} x={LANES[2]!.x + LW / 2} y={RY(i)} w={150} h={40} label={f.l1 === 0 ? '0' : f.l1.toFixed(2)} labelSize="sm" mono tone={f.l1 === 0 ? 'danger' : 'success'} fill="soft" glow={s === 4 && f.l1 === 0} glowTone="danger" delay={0.4 + i * 0.12} />
          ))}
          <Label x={LANES[2]!.x + LW / 2} y={RY(5) + 56} size="xs" tone="success" delay={1.2}>one training run</Label>
        </Place>
      </Place>

      <Label x={500} y={700} size="sm" tone="muted" wrap={880} show={s === 0}>
        Fewer columns: less overfitting, faster training, easier to explain.
      </Label>
      <Label x={500} y={700} size="sm" tone="accent" wrap={880} show={s === 2} delay={0.4}>
        Kept bedrooms, a near-copy of rooms. Dropped distance, which helps once size is known.
      </Label>

      {/* selection vs dimensionality reduction */}
      <Place show={card}>
        <Box x={265} y={260} w={400} h={90} label="feature selection" sub="a subset of the ORIGINAL columns" labelSize="md" tone="success" fill="soft" />
        <Label x={265} y={360} size="sm" mono tone="success" delay={0.3}>size, rooms, age, distance</Label>
        <Label x={265} y={410} size="sm" tone="muted" delay={0.5}>&quot;size matters most&quot; still makes sense</Label>
        <Box x={735} y={260} w={400} h={90} label="dimensionality reduction (PCA)" sub="NEW columns, blends of all originals" labelSize="sm" tone="info" fill="soft" delay={0.6} />
        <Label x={735} y={360} size="sm" mono tone="info" delay={0.9}>0.6·size + 0.5·rooms + …</Label>
        <Label x={735} y={410} size="sm" tone="muted" delay={1.1}>compresses well, meaning blurs</Label>
      </Place>
    </>
  );
}

export default defineChapter({
  title: 'Three ways to drop columns',
  steps: [
    { caption: 'Six features to predict house price. Some help, some repeat each other, one is pure noise. **Feature selection** keeps the useful original columns and drops the rest.', duration: 9000 },
    { caption: 'A **filter** method scores each feature **alone** against the target, here by how strongly it moves with price (correlation). Keep those above a threshold. Fast, and no model needed.', duration: 10000 },
    { caption: 'But one-at-a-time scoring has blind spots. It keeps **bedrooms**, a near-copy of rooms that adds nothing new. And it drops **distance**, weak alone but useful once size and rooms are known.', duration: 11000 },
    { caption: 'A **wrapper** method uses the model itself. **Forward selection**: try adding each feature, keep the one that most improves the validation score, repeat. It finds size, rooms, age, distance, but it trained **20 models**.', duration: 12000 },
    {
      caption: 'An **embedded** method selects during training. With an L1 penalty, useless weights are pushed to **exactly zero**: bedrooms and house_id drop out in a single training run.',
      checkpoint: {
        prompt: 'We train once with an L1 penalty. Which weights end up at exactly zero?',
        options: ['size and rooms', 'bedrooms and house_id', 'All of them shrink, none reach zero'],
        answer: 1,
        explanation: 'L1 zeroes weights that add nothing: house_id is noise and bedrooms repeats rooms. The useful ones only shrink a little.',
      },
      duration: 10500,
    },
    { caption: 'Selection is not dimensionality reduction. Selection keeps a subset of the **original** columns, so they still mean something. PCA builds **new** columns that blend all the originals: compact, but harder to explain.', duration: 11000 },
    { caption: 'Interview answer: filter scores features one at a time, fast but blind to duplicates and teamwork. Wrapper searches subsets with the model, accurate but expensive. Embedded selects during training, like L1 zeroing weights.', duration: 11000 },
  ],
  Scene,
});

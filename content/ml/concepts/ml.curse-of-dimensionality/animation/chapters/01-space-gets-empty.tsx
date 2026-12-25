'use client';
import { BarChart, Box, Label, SceneTitle, Table, defineChapter, useLessonClock } from '@/lesson';

// Ten data points. Each feature is split into 10 equal slices, so 1 feature = 10
// cells, 2 features = 100 cells, 3 features = 1,000 cells.
const ROWS = [3, 7, 1, 8, 5, 0, 9, 4, 2, 6];
const CELL = 40;
const GX = 160; // left of grid
const GB = 560; // centre y of bottom row
const cx = (i: number) => GX + i * CELL + CELL / 2;
const cy = (r: number) => GB - r * CELL;

// Simulation (Python): 100 random points in a unit cube of d dimensions and one
// random query point; mean over 200 runs of (nearest distance / farthest distance).
const RATIO = [
  { label: '1', value: 0.01 },
  { label: '2', value: 0.05 },
  { label: '3', value: 0.11 },
  { label: '10', value: 0.38 },
  { label: '100', value: 0.76 },
  { label: '1000', value: 0.92 },
];

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const final = c.at(7);
  const grid = s <= 1;
  const twoD = s === 1;

  return (
    <>
      <SceneTitle sub="each new feature makes the same data more spread out">Curse of dimensionality</SceneTitle>

      {grid && (
        <>
          {Array.from({ length: 10 }, (_, r) =>
            Array.from({ length: 10 }, (_, i) => (
              <Box key={`c-${i}-${r}`} x={cx(i)} y={cy(r)} w={CELL - 4} h={CELL - 4} radius={4} fill={r === 0 && !twoD ? 'soft' : 'none'} tone={r === 0 && !twoD ? 'success' : 'faint'} strokeWidth="hair" show={r === 0 || twoD} delay={twoD ? (r + i) * 0.015 : 0} />
            )),
          )}
          {ROWS.map((r, i) => (
            <Box key={`p-${i}`} x={cx(i)} y={twoD ? cy(r) : cy(0)} w={18} h={18} radius={9} fill="solid" tone="accent" delay={0.3 + i * 0.03} />
          ))}
          {twoD &&
            ROWS.map((r, i) => <Box key={`f-${i}`} x={cx(i)} y={cy(r)} w={CELL - 4} h={CELL - 4} radius={4} fill="soft" tone="success" strokeWidth="hair" delay={0.6} />)}
          <Label x={GX + 200} y={GB + 50} size="sm" tone="muted">
            feature 1
          </Label>
          <Label x={GX - 20} y={GB - 200} anchor="end" size="sm" tone="muted" show={twoD}>
            feature 2
          </Label>

          <Label x={800} y={300} size="md" mono weight={650}>
            {twoD ? '100 cells' : '10 cells'}
          </Label>
          <Label x={800} y={360} size="sm" tone="muted">
            10 data points
          </Label>
          <Label x={800} y={430} size="md" mono weight={650} tone={twoD ? 'warning' : 'success'}>
            {twoD ? '10% filled' : '100% filled'}
          </Label>
        </>
      )}

      <Table
        x={140}
        y={220}
        label="points needed to keep one point per cell"
        columns={['features', 'cells', 'points needed']}
        colW={[220, 300, 300]}
        rowH={58}
        rows={[
          ['1', '10', '10'],
          ['2', '100', '100'],
          ['3', '1,000', '1,000'],
          ['10', '10,000,000,000', '10 billion'],
        ]}
        highlightRows={{ 3: 'danger' }}
        show={c.during(2, 2)}
      />
      <Label x={500} y={580} size="sm" tone="muted" wrap={800} show={c.during(2, 2)}>
        Every extra feature multiplies the space by 10. Your data does not grow with it.
      </Label>

      <BarChart x={120} y={250} w={560} h={300} bars={RATIO.map((b) => ({ ...b, tone: b.value > 0.5 ? 'danger' : 'info' }))} max={1} format={(v) => v.toFixed(2)} yLabel="nearest ÷ farthest distance" show={c.during(3, 4)} />
      <Label x={400} y={630} size="sm" tone="faint" show={c.during(3, 4)}>
        number of features
      </Label>
      <Label x={850} y={330} size="sm" wrap={270} show={c.during(3, 3)}>
        With 1 feature, the nearest point is 100 times closer than the farthest.
      </Label>
      <Label x={850} y={330} size="sm" wrap={270} tone="danger" show={c.during(4, 4)}>
        With 1,000 features, the nearest is 92% as far as the farthest. “Near” stops meaning anything.
      </Label>

      <Box x={500} y={410} w={820} h={340} fill="soft" tone="warning" show={c.during(5, 5)} />
      <Label x={500} y={270} size="sm" weight={650} tone="warning" show={c.during(5, 5)}>
        why it hurts
      </Label>
      <Label x={500} y={420} size="sm" wrap={760} lineHeight={1.5} show={c.during(5, 5)}>
        {'Methods that look for similar examples find none that are truly close.\nWith many features and few rows, some feature will match the labels by pure chance, and the model learns that accident.'}
      </Label>

      <Box x={500} y={410} w={820} h={340} fill="soft" tone="success" show={c.during(6, 6)} />
      <Label x={500} y={270} size="sm" weight={650} tone="success" show={c.during(6, 6)}>
        what to do
      </Label>
      <Label x={500} y={420} size="sm" wrap={760} lineHeight={1.5} show={c.during(6, 6)}>
        {'keep fewer, more useful features\ncompress many features into a few (dimensionality reduction)\nget more data, or penalize complex models'}
      </Label>

      <Box x={500} y={330} w={820} h={150} fill="soft" tone="accent" show={final} />
      <Label x={500} y={330} size="md" wrap={760} show={final}>
        More features = an exponentially bigger space for the same data
      </Label>
      <Label x={500} y={500} size="sm" tone="muted" wrap={760} show={final} delay={0.2}>
        Data gets sparse and distances stop telling near from far.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'The space gets empty',
  steps: [
    { caption: 'Ten data points with one **feature**, a measured input. Cut its range into 10 slices: the 10 points fill every slice. The data covers the space well.', duration: 8000 },
    { caption: 'Add a second feature. The same 10 points now live on a 10 × 10 grid of **100 cells**, and 90 of them are empty.', duration: 7500 },
    { caption: 'Each extra feature multiplies the number of cells by 10. Three features: 1,000 cells. Ten features: ten billion. To keep the same coverage you would need that many points. This is the **curse of dimensionality**.', duration: 11000 },
    { caption: 'Distances change too. Throw 100 random points into the space and compare the nearest one with the farthest one. With 1 feature, the nearest is about 100 times closer.', duration: 9000 },
    {
      caption: 'With 1,000 features, the nearest point is **92%** as far away as the farthest. Every point is roughly equally far from every other, so “nearby” stops meaning “similar”.',
      checkpoint: {
        prompt: 'With 1,000 features, how does the distance to the nearest point compare with the distance to the farthest?',
        options: ['Nearest is still 100 times closer', 'They become almost the same', 'Nearest becomes farther than farthest'],
        answer: 1,
        explanation: 'Each feature adds a little random difference; summed over many features, all distances pile up around the same value.',
      },
      duration: 10000,
    },
    { caption: 'Why it hurts: methods that predict from similar examples cannot find truly close ones. And with many features but few rows, some feature will match the labels by pure chance, and the model learns that accident.', duration: 10500 },
    { caption: 'What helps: keep fewer, more useful features; compress many features into a few (**dimensionality reduction**); get more data; or penalize complex models.', duration: 9000 },
    { caption: 'Interview answer: as features are added, the space grows exponentially, so a fixed amount of data becomes sparse and distances concentrate. Models then need far more data or fewer features to generalize.', duration: 9500 },
  ],
  Scene,
});

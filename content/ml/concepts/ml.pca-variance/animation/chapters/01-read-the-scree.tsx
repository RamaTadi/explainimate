'use client';
import { Arrow, BarChart, Box, Label, LineChart, Place, SceneTitle, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   kept components info · dropped components muted · cumulative line accent
 *   the 95% target warning · feature selection success, PCA info (comparison step)
 * Illustrative dataset: 8 scaled features built from 4 hidden factors plus noise;
 * explained-variance shares computed in Python with numpy.
 */

const SHARE = [42.1, 30.5, 15.8, 7.8, 1.8, 0.9, 0.6, 0.5];
const CUM = SHARE.reduce<number[]>((a, v) => [...a, Math.round(((a[a.length - 1] ?? 0) + v) * 10) / 10], []);

const X = 110, Y = 230, W = 560, H = 380;
const gap = W / SHARE.length;
const bx = (i: number) => X + i * gap + gap / 2;
const vy = (v: number) => Y + H - (v / 100) * H;
const PX = 720;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const keep = s >= 3 ? 4 : 8;
  const compare = s === 5;
  const card = s >= 6;
  const chart = !compare && !card;
  const nCum = s >= 2 ? 8 : 0;

  const bars = SHARE.map((v, i) => ({ label: `PC${i + 1}`, value: v, tone: (s >= 3 && i >= keep ? 'muted' : 'info') as Tone }));

  return (
    <>
      <SceneTitle sub="how much of the spread each component keeps">Choosing the number of components</SceneTitle>

      <Place show={chart}>
        <BarChart x={X} y={Y} w={W} h={H} bars={bars} max={100} format={(v) => (s >= 2 ? '' : `${v}`)} yLabel="explained variance (%)" />
        <LineChart x={bx(0)} y={Y} w={bx(7) - bx(0)} h={H} xDomain={[0, 7]} yDomain={[0, 100]} series={[{ id: 'cum', points: CUM.slice(0, nCum).map((v, i) => [i, v] as const), tone: 'accent' }]} show={s >= 2} delay={0.3} />
        {CUM.map((v, i) => (
          <Box key={`p${i}`} x={bx(i)} y={vy(v)} w={16} h={16} radius={8} fill="solid" tone="accent" show={s >= 2} delay={0.4 + i * 0.15} glow={s >= 3 && i === 3} />
        ))}
        <Arrow from={[X, vy(95)]} to={[X + W, vy(95)]} head="none" dashed tone="warning" show={s >= 3} draw />
        <Label x={X - 10} y={vy(95)} anchor="end" size="sm" tone="warning" show={s >= 3}>95%</Label>
        <Arrow from={[bx(3), vy(CUM[3]!) + 14]} to={[bx(3), Y + H]} head="none" dashed tone="accent" width="hair" show={s >= 3} delay={0.5} />
      </Place>

      <Place show={chart}>
        <Label x={PX} y={240} anchor="start" size="sm" wrap={260} show={s === 0}>8 features in, 8 components out, biggest first.</Label>
        <Label x={PX} y={240} anchor="start" size="sm" wrap={260} show={s === 1}>The first three hold most of the spread. The tail is tiny.</Label>
        <Label x={PX} y={240} anchor="start" size="sm" wrap={260} tone="accent" show={s === 2}>Cumulative: 42, 73, 88, 96 …</Label>
        <Label x={PX} y={240} anchor="start" size="sm" wrap={260} tone="accent" weight={650} show={s === 3} delay={0.6}>Keep 4 of 8. 96.2% of the variance stays.</Label>
        <Label x={PX} y={240} anchor="start" size="sm" wrap={260} show={s === 4}>The bars flatten after PC4: the elbow agrees.</Label>
        <Label x={PX} y={360} anchor="start" size="sm" wrap={260} tone="muted" show={s === 4}>Or try several counts and keep the best validation score.</Label>
      </Place>

      {/* PCA vs feature selection */}
      <Place show={compare}>
        <Label x={270} y={200} size="md" weight={650} tone="success">feature selection</Label>
        <Label x={730} y={200} size="md" weight={650} tone="info">PCA</Label>
        {['income', 'age', 'visits', 'spend'].map((f, i) => (
          <Box key={f} x={270} y={270 + i * 70} w={300} h={54} label={f} labelSize="sm" tone={i < 2 ? 'success' : 'muted'} fill={i < 2 ? 'soft' : 'none'} dashed={i >= 2} delay={i * 0.1} />
        ))}
        {['PC1 = mix of all', 'PC2 = mix of all'].map((f, i) => (
          <Box key={f} x={730} y={270 + i * 70} w={330} h={54} label={f} labelSize="sm" tone="info" fill="soft" delay={0.4 + i * 0.1} />
        ))}
        <Label x={270} y={590} size="sm" wrap={380} tone="success">keeps original columns: easy to explain</Label>
        <Label x={730} y={590} size="sm" wrap={380} tone="info">new mixed columns: compact, hard to explain</Label>
      </Place>

      <Place show={card} delay={0.2}>
        <Box x={500} y={420} w={820} h={320} tone="ink" fill="surface" />
        <Label x={130} y={305} anchor="start" size="md" weight={650}>Two habits</Label>
        <Label x={130} y={375} anchor="start" size="sm" wrap={740}>scale features before PCA</Label>
        <Label x={130} y={440} anchor="start" size="sm" wrap={740}>fit PCA on training data only, then apply it to test data</Label>
        <Label x={130} y={505} anchor="start" size="sm" wrap={740} tone="muted">the tiny last components are often mostly noise</Label>
      </Place>
    </>
  );
}

export default defineChapter({
  title: 'Read the scree plot',
  steps: [
    { caption: 'An illustrative dataset with 8 scaled features. PCA turns them into 8 components, ordered by **explained variance**: the share of the total spread each one captures. These bars are a **scree plot**.', duration: 10000 },
    { caption: 'PC1 explains 42%, PC2 30%, PC3 16%. After that the bars are small, and the last four together explain under 4%.', duration: 8000 },
    { caption: 'Add the **cumulative explained variance**: the running total. It climbs 42, 73, 88, 96 and on to 100%.', duration: 8000 },
    {
      caption: 'A common rule: keep the **fewest components that reach 95%**. The line crosses 95% at PC4, so keep 4 of 8 features\' worth and still hold 96.2% of the variance.',
      checkpoint: {
        prompt: 'The cumulative line reads 42, 73, 88, 96, 98, … With a 95% target, how many components do you keep?',
        options: ['2', '3', '4', 'All 8'],
        answer: 2,
        explanation: 'Three components reach only 88%. The fourth takes the total to 96.2%, past the 95% target.',
      },
      duration: 10000,
    },
    { caption: 'Other checks: the bars flatten sharply after PC4, an elbow that agrees. If PCA feeds a model, try several counts and keep the best validation score. For a 2D plot, keep 2.', duration: 10000 },
    { caption: '**PCA vs feature selection.** Feature selection keeps some original columns, so it stays easy to explain. PCA builds new columns, each a mix of all features: compact, but hard to explain.', duration: 10500 },
    { caption: 'Two habits: scale features before PCA, and fit PCA on the training data only, then apply it to test data so nothing leaks. The tiny last components are often mostly noise.', duration: 9500 },
    { caption: 'Interview answer: plot explained variance and its cumulative curve, keep the fewest components that reach about 95%, and check with the elbow or a validation score. PCA makes mixed features; selection keeps original ones.', duration: 9500 },
  ],
  Scene,
});

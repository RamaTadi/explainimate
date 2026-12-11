'use client';
import { Arrow, Box, Label, Meter, Place, SceneTitle, Swimlane, Table, Travel, defineChapter, useLessonClock } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   bagging lane info · boosting lane warning · training data ink
 *   rows in flight (bootstrap samples) info · errors in flight danger · the error that falls accent
 */

const LX = 265;
const RX = 735;
const TREES_L = [120, 265, 410];
const CHAIN_Y = [330, 415, 500];

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const table = s === 6;
  const bagOn = s >= 1 && s <= 2;
  const boostOn = s >= 3 && s <= 4;
  return (
    <>
      <SceneTitle sub="same data, two ways to combine many trees">Bagging vs boosting</SceneTitle>

      <Place show={!table}>
        <Swimlane x={40} y={140} w={450} h={530} title="bagging" sub="side by side" tone="info" active={bagOn} dim={boostOn} />
        <Swimlane x={510} y={140} w={450} h={530} title="boosting" sub="in a chain" tone="warning" active={boostOn} dim={bagOn} />

        {/* bagging */}
        <Box x={LX + 25} y={250} w={180} h={50} label="training data" labelSize="sm" tone="ink" fill="surface" />
        {TREES_L.map((x, i) => (
          <Box key={`bt${i}`} x={x} y={370} w={120} h={64} label={`tree ${i + 1}`} sub="deep" labelSize="sm" tone="info" fill="soft" show={s >= 1} delay={1.6} />
        ))}
        {s === 1 &&
          TREES_L.map((x, i) => <Travel key={`bs${i}`} path={[[LX, 275], [x, 305], [x, 338]]} tone="info" label="sample" size="xs" duration={1.4} delay={0.3} absorb />)}
        {TREES_L.map((x, i) => (
          <Arrow key={`ba${i}`} from={[x, 402]} to={[LX, 490]} tone="info" trim={[0, 6]} show={s >= 2} delay={0.2} />
        ))}
        <Box x={LX} y={515} w={200} h={50} label="average / vote" labelSize="sm" tone="info" fill="solid" show={s >= 2} delay={0.8} glow={s === 2} glowTone="info" />

        {/* boosting */}
        <Arrow from={[RX - 40, 275]} to={[RX - 70, 302]} tone="warning" show={s >= 3} />
        <Box x={RX + 25} y={250} w={180} h={50} label="training data" labelSize="sm" tone="ink" fill="surface" />
        {CHAIN_Y.map((y, i) => (
          <Box key={`ct${i}`} x={RX - 70} y={y} w={140} h={56} label={`tree ${i + 1}`} sub="shallow" labelSize="sm" tone="warning" fill="soft" show={s >= 3} delay={i * 1.3} />
        ))}
        {[0, 1].map((i) => (
          <Arrow key={`ca${i}`} from={[RX - 70, CHAIN_Y[i]! + 28]} to={[RX - 70, CHAIN_Y[i + 1]! - 28]} tone="danger" show={s >= 3} delay={0.6 + i * 1.3} />
        ))}
        {s === 3 &&
          [0, 1].map((i) => <Travel key={`ce${i}`} path={[[RX - 70, CHAIN_Y[i]! + 28], [RX - 70, CHAIN_Y[i + 1]! - 28]]} tone="danger" label="errors" size="xs" duration={0.8} delay={0.6 + i * 1.3} absorb />)}
        <Label x={RX - 84} y={(CHAIN_Y[0]! + CHAIN_Y[1]!) / 2} anchor="end" size="xs" tone="danger" show={s >= 3} delay={0.8}>errors left</Label>
        <Label x={RX - 84} y={(CHAIN_Y[1]! + CHAIN_Y[2]!) / 2} anchor="end" size="xs" tone="danger" show={s >= 3} delay={2.1}>errors left</Label>
        {CHAIN_Y.map((y, i) => (
          <Arrow key={`cs${i}`} from={[RX, y]} to={[RX + 110, 520]} tone="warning" trim={[0, 6]} show={s >= 4} bend={-0.1} />
        ))}
        <Box x={RX + 110} y={545} w={160} h={50} label="sum" labelSize="sm" tone="warning" fill="solid" show={s >= 4} delay={0.6} glow={s === 4} glowTone="warning" />

        {/* bias / variance meters (illustrative) */}
        <Meter x={80} y={625} w={170} value={0.3} tone="muted" label="bias" show={s >= 1} />
        <Meter x={280} y={625} w={170} value={s >= 2 ? 0.3 : 0.85} tone={s >= 2 ? 'accent' : 'muted'} label="variance" valueLabel={s >= 2 ? 'down' : ''} delay={1.2} duration={1.6} show={s >= 1} />
        <Meter x={550} y={625} w={170} value={s >= 4 ? 0.25 : 0.85} tone={s >= 4 ? 'accent' : 'muted'} label="bias" valueLabel={s >= 4 ? 'down' : ''} delay={1.2} duration={1.6} show={s >= 3} />
        <Meter x={750} y={625} w={170} value={s >= 4 ? 0.35 : 0.2} tone="muted" label="variance" valueLabel={s >= 4 ? 'watch it' : ''} delay={1.2} show={s >= 3} />
        <Label x={500} y={700} size="xs" tone="faint" show={s >= 1 && s <= 5}>bars are illustrative</Label>
      </Place>

      <Table
        x={40}
        y={200}
        columns={['', 'bagging', 'boosting']}
        colW={[200, 360, 360]}
        rowH={62}
        rows={[
          ['trained', 'in parallel', 'in sequence'],
          ['base trees', 'deep, overfit alone', 'shallow, too simple'],
          ['reduces', 'variance', 'bias'],
          ['more trees', 'rarely hurts', 'can overfit'],
          ['example', 'random forest', 'gradient boosting'],
        ]}
        highlightCols={{ 1: 'info', 2: 'warning' }}
        highlightRows={{ 2: 'accent' }}
        show={table}
      />
    </>
  );
}

export default defineChapter({
  title: 'Side by side, or in a chain',
  steps: [
    { caption: 'An **ensemble** combines many models, usually decision trees, into one prediction. There are two classic ways to build one from the same training data: **bagging** and **boosting**.', duration: 8500 },
    { caption: 'Bagging draws a **bootstrap sample** for each tree: rows picked at random with replacement. Each tree is deep and trained independently, all at the same time. A deep tree has low bias but high variance.', duration: 10500 },
    { caption: 'Bagging then **averages** the trees, or lets them vote. Each tree\'s noise points a different way, so averaging cancels much of it: **variance falls**, while bias stays where one tree had it.', duration: 10000 },
    { caption: 'Boosting works **in a chain**. Tree 1 is shallow, too simple on its own. The errors it leaves are passed on, and tree 2 is trained to fix them; tree 3 fixes what is still left.', duration: 10000 },
    { caption: 'Boosting **adds** the trees up. Many simple corrections build a flexible model, so **bias falls**. But each round keeps chasing training error, so variance creeps up if you add too many rounds.', duration: 10000 },
    {
      caption: 'A single deep tree scores 99% on training data and 75% on validation data.',
      duration: 6000,
    },
    { caption: 'Side by side: bagging trains deep trees in parallel and mainly reduces variance; boosting trains shallow trees in sequence and mainly reduces bias. Random forest is bagging; gradient boosting and AdaBoost are boosting.', checkpoint: { prompt: 'Which ensemble targets this problem directly?', options: ['Bagging, it reduces variance', 'Boosting, it reduces bias', 'Neither'], answer: 0, explanation: 'A big train-validation gap is high variance (overfitting). Averaging many deep trees trained on different samples cancels their noise.', }, duration: 11000 },
    { caption: 'Interview answer: bagging averages deep, independently trained trees on bootstrap samples, which reduces variance. Boosting adds shallow trees in sequence, each fixing the last one\'s errors, which reduces bias but can overfit without early stopping.', duration: 10500 },
  ],
  Scene,
});

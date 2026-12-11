'use client';
import { Arrow, Box, Brace, Label, Place, SceneTitle, Swimlane, defineChapter, useLessonClock, type Point, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   input values ink · encoder info · bottleneck code accent · decoder success
 *   reconstruction error warning (small) / danger (anomaly)
 * Colour says WHO; brightness says WHERE TO LOOK.
 * ILLUSTRATIVE values. Errors are computed exactly from the shown numbers:
 *   normal: mean((x − x̂)²) = 0.001; anomaly: mean((y − ŷ)²) = 0.14.
 */

const LX = [210, 330, 450, 570, 690];
const COUNTS = [8, 4, 2, 4, 8];
const CY = 420;
const GAP = 46;
const ys = (n: number) => Array.from({ length: n }, (_, i) => CY + (i - (n - 1) / 2) * GAP);
const POS: Point[][] = COUNTS.map((n, l) => ys(n).map((y) => [LX[l]!, y] as Point));
const R = 15;

const NORMAL = { x: [0.9, 0.1, 0.8, 0.2, 0.7, 0.3, 0.6, 0.4], r: [0.86, 0.14, 0.77, 0.24, 0.68, 0.33, 0.58, 0.43], code: [0.7, -1.2], err: '0.001' };
const ODD = { x: [0.1, 0.9, 0.9, 0.1, 0.2, 0.8, 0.9, 0.1], r: [0.6, 0.3, 0.7, 0.3, 0.5, 0.4, 0.6, 0.4], code: [0.1, 0.4], err: '0.14' };

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const odd = s === 4;
  const d = odd ? ODD : NORMAL;
  const enc = s >= 1 && s <= 4;
  const dec = s >= 2 && s <= 4;
  const layerTone = (l: number): Tone => (l === 2 ? (enc ? 'accent' : 'ink') : l < 2 ? (enc ? 'info' : 'muted') : dec ? 'success' : 'muted');
  const net = s <= 4 || s === 6;
  return (
    <>
      <SceneTitle sub="trained to output its own input, through a bottleneck">Autoencoder</SceneTitle>

      <Place show={net}>
        {POS.slice(0, 4).map((layer, l) =>
          layer.flatMap((a, i) => POS[l + 1]!.map((b, j) => <Arrow key={`${l}-${i}-${j}`} from={a} to={b} trim={[R + 1, R + 1]} head="none" width="hair" tone={l < 2 ? (enc ? 'info' : 'faint') : dec ? 'success' : 'faint'} draw={false} />)),
        )}
        {POS.map((layer, l) => layer.map((p, i) => <Box key={`${l}-${i}`} x={p[0]} y={p[1]} w={R * 2} h={R * 2} radius={R} tone={layerTone(l)} fill="soft" glow={l === 2 && s === 1} />))}

        {/* input values */}
        {d.x.map((v, i) => (
          <Label key={`x${i}-${odd}`} x={150} y={ys(8)[i]!} size="xs" tone={odd ? 'danger' : 'ink'} mono anchor="end">
            {v.toFixed(1)}
          </Label>
        ))}
        <Label x={120} y={215} size="xs" tone="faint">
          input
        </Label>
        {/* code */}
        <Place show={s >= 1 && s <= 4}>
          {d.code.map((v, i) => (
            <Label key={`c${i}-${odd}`} x={450} y={ys(2)[i]! + (i === 0 ? -42 : 42)} size="xs" tone="accent" mono>
              {v.toFixed(1)}
            </Label>
          ))}
          <Label x={450} y={215} size="xs" tone="accent">
            code (bottleneck)
          </Label>
        </Place>
        {/* reconstruction */}
        <Place show={dec}>
          {d.r.map((v, i) => (
            <Label key={`r${i}-${odd}`} x={750} y={ys(8)[i]!} size="xs" tone="success" mono anchor="start" delay={0.5}>
              {v.toFixed(2)}
            </Label>
          ))}
          <Label x={790} y={215} size="xs" tone="faint">
            rebuilt
          </Label>
        </Place>
        <Brace x1={190} x2={470} y={625} label="encoder" tone="info" show={enc} />
        <Brace x1={430} x2={710} y={680} label="" tone="success" show={dec} />
        <Label x={570} y={725} size="sm" tone="success" show={dec}>
          decoder
        </Label>

        {/* error readout */}
        <Swimlane x={830} y={300} w={150} h={240} tone={odd ? 'danger' : 'warning'} active show={s >= 3 && s <= 4} />
        <Label x={905} y={345} size="xs" tone={odd ? 'danger' : 'warning'} wrap={130} show={s >= 3 && s <= 4}>
          rebuild error
        </Label>
        <Label key={`e${odd}`} x={905} y={430} size="lg" tone={odd ? 'danger' : 'warning'} mono show={s >= 3 && s <= 4} delay={0.4}>
          {d.err}
        </Label>
        <Label key={`v${odd}`} x={905} y={495} size="xs" tone={odd ? 'danger' : 'muted'} wrap={130} show={s >= 3 && s <= 4} delay={0.6}>
          {odd ? 'unusual: flag it' : 'normal'}
        </Label>
      </Place>

      {/* vs PCA */}
      <Place show={s === 5}>
        <Swimlane x={60} y={170} w={420} h={480} title="PCA" sub="straight directions" tone="info" active />
        <Swimlane x={520} y={170} w={420} h={480} title="autoencoder" sub="learned, can bend" tone="success" active />
        <Label x={270} y={370} size="sm" tone="ink" wrap={360}>
          keeps the straight directions with the most variance
        </Label>
        <Label x={270} y={500} size="sm" tone="muted" wrap={360}>
          fast, no training, easy to read
        </Label>
        <Label x={730} y={370} size="sm" tone="ink" wrap={360}>
          linear + squared error: the same subspace as PCA
        </Label>
        <Label x={730} y={500} size="sm" tone="success" wrap={360} delay={0.4}>
          nonlinear layers: captures curved structure
        </Label>
      </Place>
    </>
  );
}

export default defineChapter({
  title: 'Squeeze and rebuild',
  steps: [
    { caption: 'A network with 8 inputs and 8 outputs, and its target is simply **its own input**. That sounds trivial, except the middle layer has only **2** neurons. No labels are needed: the data is its own answer key.', duration: 11000 },
    { caption: 'The **encoder** squeezes the 8 input numbers through 4 neurons into 2: the **code**. This narrow layer is the **bottleneck**. Two numbers cannot hold all eight exactly.', duration: 10000 },
    { caption: 'The **decoder** rebuilds 8 numbers from the 2-number code: the **reconstruction**. Compare it with the input: close, but not identical.', duration: 9000 },
    { caption: 'The loss is the **reconstruction error**, here the mean squared difference between input and rebuilt values: 0.001. Backpropagation trains both halves to shrink it, so the code learns to keep what most of the data shares.', duration: 12000 },
    {
      caption: 'Train it on normal data only. Now an **unusual** input arrives, unlike anything seen in training. The code can’t describe it, so the rebuild is poor: error **0.14**, over 100× higher. A high error flags an anomaly, such as an odd transaction.',
      checkpoint: {
        prompt: 'The autoencoder was trained only on normal transactions. A strange one goes through. What happens to its reconstruction error?',
        options: ['It is about the same as for normal ones', 'It is much higher', 'It is exactly zero'],
        answer: 1,
        explanation: 'The network only learned to compress and rebuild patterns it saw in training. An input unlike them is rebuilt badly, so its error is high, which is how autoencoders detect anomalies.',
      },
      duration: 13000,
    },
    { caption: '**vs PCA** (principal component analysis): PCA keeps the straight directions with the most variance. An autoencoder with no nonlinear activations and squared error learns the same subspace. With nonlinear layers it can follow **curved** structure, at the cost of more data, training and tuning.', duration: 13000 },
    { caption: 'Interview answer: an autoencoder reconstructs its input through a narrow bottleneck; the encoder makes a short code, the decoder rebuilds, and the loss is reconstruction error. Uses: compression, denoising, and anomaly detection via high error. A linear one matches PCA; nonlinear ones capture curves.', duration: 13000 },
  ],
  Scene,
});

'use client';
import { Arrow, Box, Label, Place, SceneTitle, Swimlane, Travel, defineChapter, useLessonClock } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   the weight w accent · graph nodes ink · local slopes (×3, ×1, ×4) info
 *   a small change in flight warning · the loss and its total slope success
 * Colour says WHO; brightness (dim / glow) says WHERE TO LOOK.
 *
 * Numbers: x = 3, y = 4, w = 2 → p = 6, e = 2, L = 4. Local slopes 3, 1, 2e = 4.
 * Checked in Python: L(2.01) = 4.1209, so ΔL = 0.1209 ≈ 12 × 0.01.
 */

const NX = [120, 373, 627, 880];
const NY = 290;
const BW = 180;
const BH = 100;
const NODES = [
  { label: 'w', sub: 'the weight', value: '2', tone: 'accent' as const },
  { label: 'p = w × 3', sub: 'prediction', value: '6', tone: 'ink' as const },
  { label: 'e = p − 4', sub: 'error', value: '2', tone: 'ink' as const },
  { label: 'L = e²', sub: 'loss', value: '4', tone: 'success' as const },
];
const SLOPES = ['×3', '×1', '×4'];
const SLOPE_WHY = ['p = 3w', 'e = p − 4', 'slope of e² is 2e = 4'];
const NUDGE = ['+0.01', '+0.03', '+0.03', '+0.12'];
const DY = 500; // the nudge row
const TRAVEL = 1.1;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const card = s === 6;
  const dimAll = card;
  return (
    <>
      <SceneTitle sub="a small change, multiplied step by step">Chain rule on a computation graph</SceneTitle>

      <Place opacity={dimAll ? 0.25 : 1}>
        <Swimlane x={30} y={150} w={940} h={260} title="forward: compute each node from the one before" tone="muted" active={s === 0} />
        {NODES.map((n, i) => (
          <Box key={n.label} x={NX[i]!} y={NY} w={BW} h={BH} label={n.label} sub={n.sub} mono labelSize="sm" tone={n.tone} fill={i === 3 && s >= 4 ? 'soft' : 'surface'} glow={i === 3 && s === 4} glowTone="success" />
        ))}
        {NODES.map((n, i) => (
          <Label key={`v${i}`} x={NX[i]!} y={NY + 72} size="sm" mono tone={n.tone === 'ink' ? 'muted' : n.tone} delay={s === 0 ? 0.5 + i * 0.6 : 0}>
            {`= ${n.value}`}
          </Label>
        ))}
        {/* forward values travel left to right on the first step */}
        {s === 0 &&
          [0, 1, 2].map((i) => (
            <Travel key={`f${i}`} path={[[NX[i]! + BW / 2 - 10, NY], [NX[i + 1]! - BW / 2 + 10, NY]]} delay={0.3 + i * 0.6} duration={0.5} tone="muted" w={20} h={20} absorb />
          ))}

        {/* local slopes on the edges */}
        {SLOPES.map((sl, i) => (
          <Arrow key={sl + i} from={[NX[i]! + BW / 2, NY]} to={[NX[i + 1]! - BW / 2, NY]} tone={s >= 1 ? 'info' : 'muted'} width={s >= 1 ? 'bold' : 'base'} draw={false} />
        ))}
        {SLOPES.map((sl, i) => (
          <Label key={`s${i}`} x={(NX[i]! + NX[i + 1]!) / 2} y={NY - 40} size="sm" mono tone="info" weight={700} show={s >= 1} delay={0.4 + i * 0.5}>
            {sl}
          </Label>
        ))}
        {SLOPE_WHY.map((t, i) => (
          <Label key={`w${i}`} x={NX[i + 1]!} y={385} size="xs" tone="info" show={s === 1} delay={0.4 + i * 0.5}>
            {t}
          </Label>
        ))}

        {/* the nudge row */}
        <Label x={40} y={DY - 52} anchor="start" size="sm" tone="warning" show={s >= 2 && s <= 5}>
          nudge w a little: how far does each node move?
        </Label>
        {NUDGE.map((d, i) => {
          const reach = i + 1; // step at which this node's change is shown
          const here = s === reach;
          return (
            <Box key={`n${i}`} x={NX[i]!} y={DY} w={120} h={48} label={d} mono labelSize="sm" tone={i === 3 ? 'success' : 'warning'} fill="soft" show={s >= Math.max(2, reach) && s <= 5} delay={here && i > 0 ? TRAVEL + 0.2 : 0} glow={i === 3 && s === 4} glowTone="success" />
          );
        })}
        {[1, 2, 3].map((i) =>
          s === i + 1 ? (
            <Travel key={`t${i}`} path={[[NX[i - 1]!, DY], [NX[i]!, DY]]} delay={0.4} duration={TRAVEL} label={SLOPES[i - 1]} tone="info" size="sm" absorb />
          ) : null,
        )}
      </Place>

      {/* the total: product of local slopes */}
      <Place show={s >= 5 && !card} delay={0.3}>
        <Box x={500} y={620} w={760} h={110} tone="success" fill="soft" glow={s === 5} glowTone="success" />
        <Label x={500} y={600} size="md" mono tone="ink" weight={650}>
          dL/dw = 4 × 1 × 3 = 12
        </Label>
        <Label x={500} y={648} size="sm" tone="muted">
          check: L at w = 2.01 is 4.1209, up 0.1209 ≈ 12 × 0.01
        </Label>
      </Place>

      {/* step 6: the bigger picture */}
      <Place show={card} delay={0.3}>
        <Box x={500} y={570} w={760} h={250} tone="ink" fill="surface" />
        <Label x={150} y={485} anchor="start" size="sm" tone="ink" weight={650}>
          The same rule, everywhere in a network
        </Label>
        <Label x={150} y={535} anchor="start" size="sm" tone="info">
          along one path: multiply the local slopes
        </Label>
        <Label x={150} y={580} anchor="start" size="sm" tone="info">
          along several paths: add each path’s product
        </Label>
        <Label x={150} y={625} anchor="start" size="sm" tone="muted">
          a network is a huge graph of multiply, add, activation
        </Label>
        <Label x={150} y={665} anchor="start" size="sm" tone="success">
          backpropagation does this for every weight at once
        </Label>
      </Place>

      <Label x={500} y={725} size="sm" tone="ink" wrap={940} show={s === 7}>
        gradient of a weight = product of local slopes from weight to loss
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Slopes multiply along the path',
  steps: [
    { caption: 'A **computation graph** writes a calculation as small steps. Here one weight w = 2 and one input x = 3 give a prediction p = 6, an error e = p − 4 = 2 against the target 4, and a loss L = e² = 4. Values flow forward, node to node.', duration: 11000 },
    { caption: 'Each node has an easy **local slope**: how much its output moves per small move of its input. p = 3w moves ×3. e = p − 4 moves ×1. L = e² has slope 2e, which is ×4 at e = 2.', duration: 10500 },
    { caption: 'Now nudge the weight by **+0.01**. The first node multiplies the change by its local slope: p moves 3 × 0.01 = **+0.03**.', duration: 8500 },
    { caption: 'The error moves exactly with p: 1 × 0.03 = **+0.03**. The change keeps travelling, and each node scales it by its own slope.', duration: 8000 },
    {
      caption: 'The loss moves 4 × 0.03 = **+0.12**. So a change of 0.01 in w became 0.12 in the loss: the loss moves about **12 times** as fast as the weight.',
      checkpoint: {
        prompt: 'The change in w is 0.01, and the local slopes along the path are 3, 1 and 4. How much does the loss move?',
        options: ['0.08', '0.12', '0.07'],
        answer: 1,
        explanation: 'Each node multiplies the change by its local slope: 0.01 × 3 × 1 × 4 = 0.12. Slopes multiply along the path; they do not add.',
      },
      duration: 9500,
    },
    { caption: 'That is the **chain rule**: dL/dw = dL/de × de/dp × dp/dw = 4 × 1 × 3 = **12**. A direct check agrees: at w = 2.01 the loss is 4.1209, up 0.1209.', duration: 10000 },
    { caption: 'A neural network is one huge computation graph of multiplies, adds and activations, each with an easy local slope. Multiply along each path and add over paths, and every weight gets its gradient. **Backpropagation** is the efficient way to do it for all weights.', duration: 11500 },
    { caption: 'Interview answer: the chain rule says the slope of the loss with respect to a weight is the product of the local slopes along the path from the weight to the loss, summed over paths. It is what lets backpropagation compute every gradient.', duration: 9500 },
  ],
  Scene,
});

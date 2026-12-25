'use client';
import { Arrow, Box, CodeBlock, Label, Meter, Place, SceneTitle, Swimlane, Table, defineChapter, useLessonClock } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   preference data info · RLHF's extra machinery warning · the model being trained accent
 *   chosen answer success · rejected answer danger · frozen reference faint
 * Colour says WHO; brightness (dim / glow) says WHERE TO LOOK.
 * Probabilities are illustrative; the losses were computed with the Python shown in the lesson.
 */

const STAGES = [
  { id: 'pairs', x: 140, label: 'preference pairs', sub: 'chosen vs rejected', tone: 'info' as const },
  { id: 'rm', x: 380, label: 'reward model', sub: 'learns to score', tone: 'warning' as const },
  { id: 'rl', x: 620, label: 'RL loop', sub: 'write, score, adjust', tone: 'warning' as const },
  { id: 'out', x: 860, label: 'tuned model', sub: 'the result', tone: 'accent' as const },
];
const PY = 300;
const SCALE = 0.5; // meters show probability 0..0.5

const CODE = `def dpo_loss(p_chosen, ref_chosen,
             p_rejected, ref_rejected, beta=0.5):
    margin = beta * (math.log(p_chosen / ref_chosen)
                     - math.log(p_rejected / ref_rejected))
    return -math.log(1 / (1 + math.exp(-margin)))

dpo_loss(0.2, 0.2, 0.2, 0.2)   # 0.69  no gap yet
dpo_loss(0.4, 0.2, 0.05, 0.2)  # 0.30  big gap`;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const trained = s >= 4;
  return (
    <>
      <SceneTitle sub="learn from preference pairs directly, no reward model">DPO: direct preference optimisation</SceneTitle>

      {/* steps 0–1: the RLHF pipeline, then the DPO shortcut */}
      <Place show={s <= 1}>
        {STAGES.map((st) => {
          const skipped = s === 1 && st.tone === 'warning';
          return <Box key={st.id} x={st.x} y={PY} w={200} h={96} label={st.label} sub={st.sub} labelSize="sm" tone={skipped ? 'faint' : st.tone} fill="soft" dashed={skipped} />;
        })}
        {[0, 1, 2].map((i) => (
          <Arrow key={i} from={[STAGES[i]!.x + 100, PY]} to={[STAGES[i + 1]!.x - 100, PY]} tone={s === 1 ? 'faint' : 'muted'} />
        ))}
        <Label x={500} y={200} size="sm" tone="warning" show={s === 0} delay={0.6}>
          RLHF: two stages, several models kept in balance
        </Label>
      </Place>
      <Arrow from={[140, PY + 50]} to={[860, PY + 50]} bend={0.25} tone="accent" draw show={s === 1} delay={0.6} />
      <Label x={500} y={PY + 200} size="md" tone="accent" weight={650} show={s === 1} delay={1.4}>
        DPO: one ordinary training stage
      </Label>

      {/* step 2+: one preference pair */}
      <Place show={s >= 2 && s <= 4}>
        <Box x={500} y={185} w={560} h={56} label="Explain recursion to a child." labelSize="sm" tone="info" fill="surface" tag="prompt" />
        <Box x={270} y={290} w={420} h={84} tone="success" fill="soft" tag="chosen" delay={0.4} />
        <Label x={270} y={290} size="sm" wrap={380} delay={0.4}>
          “A function that calls itself, like dolls nested inside dolls.”
        </Label>
        <Box x={730} y={290} w={420} h={84} tone="danger" fill="soft" tag="rejected" delay={0.8} />
        <Label x={730} y={290} size="sm" wrap={380} delay={0.8}>
          “Recursion is when a function is recursive.”
        </Label>
      </Place>

      {/* steps 3–4: probabilities under the reference and the trained model */}
      <Place show={s >= 3 && s <= 4}>
        <Swimlane x={60} y={370} w={420} h={300} title="P(chosen answer)" tone="success" active={trained} />
        <Swimlane x={520} y={370} w={420} h={300} title="P(rejected answer)" tone="danger" active={trained} />
        <Meter x={100} y={460} w={340} value={0.2 / SCALE} tone="faint" label="reference (frozen copy)" valueLabel="0.20" />
        <Meter x={100} y={580} w={340} value={(trained ? 0.4 : 0.2) / SCALE} tone="accent" label="model being trained" valueLabel={trained ? '0.40' : '0.20'} duration={1.6} delay={trained ? 0.4 : 0} />
        <Meter x={560} y={460} w={340} value={0.2 / SCALE} tone="faint" label="reference (frozen copy)" valueLabel="0.20" />
        <Meter x={560} y={580} w={340} value={(trained ? 0.05 : 0.2) / SCALE} tone="accent" label="model being trained" valueLabel={trained ? '0.05' : '0.20'} duration={1.6} delay={trained ? 0.4 : 0} />
      </Place>
      <Label x={500} y={705} size="sm" tone="muted" show={s === 3} delay={0.8}>
        at the start both models are identical (illustrative numbers)
      </Label>
      <Label x={500} y={705} size="sm" tone="accent" show={s === 4} delay={2.2}>
        chosen ×2 vs the reference, rejected ×¼: a big gap
      </Label>

      {/* step 5: the loss */}
      <Place show={s === 5}>
        <CodeBlock code={CODE} x={50} y={135} w={900} size="sm" title="the DPO loss for one pair" highlight={[3, 4]} focus delay={0.2} />
        <Label x={500} y={605} size="sm" tone="ink" wrap={860} delay={1.2}>
          margin = how much more the model raised the chosen answer than the rejected one, each compared with the reference
        </Label>
        <Label x={150} y={690} size="sm" tone="muted" delay={1.8}>
          loss
        </Label>
        <Label x={260} y={690} size="lg" tone="faint" delay={1.8}>
          0.69
        </Label>
        <Arrow from={[320, 690]} to={[520, 690]} tone="accent" delay={2.1} />
        <Label x={580} y={690} size="lg" tone="accent" weight={650} delay={2.4}>
          0.30
        </Label>
        <Label x={790} y={690} size="sm" tone="muted" delay={2.6}>
          bigger gap, lower loss
        </Label>
      </Place>

      {/* step 6: the reference as an anchor */}
      <Place show={s === 6}>
        <Box x={200} y={360} w={280} h={130} label="reference" sub="frozen starting model" labelSize="sm" tone="faint" fill="soft" />
        <Box x={800} y={360} w={280} h={130} label="model being trained" sub="learns from the pairs" labelSize="sm" tone="accent" fill="soft" glow delay={0.3} />
        <Arrow from={[340, 360]} to={[660, 360]} head="both" dashed tone="info" label="beta: how far it may drift" labelOffset={-30} delay={0.8} />
        <Label x={500} y={540} size="sm" tone="ink" wrap={820} delay={1.4}>
          gains are measured against the reference, so the model cannot wreck its language skills just to push one answer down
        </Label>
      </Place>

      {/* step 7: RLHF vs DPO */}
      <Table
        x={85}
        y={200}
        columns={['', 'RLHF', 'DPO']}
        colW={[330, 200, 300]}
        rowH={62}
        rows={[
          ['training stages', 'two', 'one'],
          ['reward model', 'yes', 'no'],
          ['models in training', 'several', 'two'],
          ['stability', 'touchy', 'like normal training'],
          ['scores fresh answers', 'yes', 'no, fixed pairs'],
        ]}
        highlightCols={{ 2: 'accent' }}
        show={s === 7}
        stagger={0.25}
      />

      {/* step 8: interview card */}
      <Place show={s === 8} delay={0.3}>
        <Box x={500} y={420} w={860} h={290} tone="ink" fill="surface" />
        <Label x={100} y={320} anchor="start" size="sm" weight={650}>
          DPO trains straight on preference pairs
        </Label>
        <Label x={100} y={372} anchor="start" size="sm" tone="success">
          chosen answer up, rejected answer down
        </Label>
        <Label x={100} y={424} anchor="start" size="sm" tone="faint">
          measured against a frozen reference copy
        </Label>
        <Label x={100} y={476} anchor="start" size="sm" tone="accent">
          no reward model, no RL loop: simpler and more stable
        </Label>
      </Place>
    </>
  );
}

export default defineChapter({
  title: 'Preference pairs train the model directly',
  steps: [
    { caption: '**RLHF** (reinforcement learning from human feedback) starts from preference pairs, trains a **reward model** to score answers, then runs a reinforcement-learning loop that pushes the model toward high scores. Two stages, several models.', duration: 12000 },
    { caption: '**DPO (direct preference optimisation)** skips the middle. It uses the preference pairs to train the model directly, in one ordinary training stage, with no reward model and no loop.', duration: 10000 },
    { caption: 'One **preference pair**: a prompt, the answer people **chose**, and the answer they **rejected**. A DPO dataset is thousands of these.', duration: 9000 },
    { caption: 'Two models are involved. The **reference** is a frozen copy of the starting model. The other is the model being trained. At the start they give each answer the same probability.', duration: 11000 },
    {
      caption: 'One training step on this pair: the model makes the **chosen** answer more likely and the **rejected** answer less likely. The reference does not move.',
      checkpoint: {
        prompt: 'DPO trains on this pair. What happens to the trained model\'s probability for each answer?',
        options: ['Both go up', 'Chosen goes up, rejected goes down', 'Only the rejected one changes'],
        answer: 1,
        explanation: 'DPO pushes the two answers apart: more probability for the chosen one, less for the rejected one, compared with the frozen reference.',
      },
      duration: 11000,
    },
    { caption: 'The loss looks at the **margin**: how much the model raised the chosen answer over the reference, minus how much it raised the rejected one. With no gap the loss is 0.69; with this gap it falls to 0.30.', duration: 13000 },
    { caption: 'Why compare with the reference? It acts as an anchor. The setting **beta** controls how far the model may drift from it, so the model cannot damage its general language skills just to push one answer down.', duration: 12000 },
    { caption: 'Side by side: RLHF needs a reward model, an RL loop and careful balancing. DPO is one stable stage on fixed pairs. The cost: DPO never scores fresh answers the model writes during training.', duration: 12000 },
    { caption: 'Interview answer: DPO trains directly on preference pairs, raising the chosen answer\'s probability and lowering the rejected one, relative to a frozen reference copy. It drops the reward model and RL loop, so it is simpler and more stable.', duration: 11000 },
  ],
  Scene,
});

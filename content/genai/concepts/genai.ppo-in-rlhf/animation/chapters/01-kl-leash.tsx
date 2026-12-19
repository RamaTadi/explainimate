'use client';
import { Arrow, Box, Label, Meter, Place, SceneTitle, Table, Travel, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   policy (the LLM being trained) accent · reference model (frozen start) muted
 *   reward model info · value model warning · reward hacking / penalty danger
 *   the honest, good outcome success
 * Colour says WHO; brightness (dim / glow) says WHERE TO LOOK.
 *
 * Numbers (illustrative, beta = 0.1): total = reward − beta × KL.
 *   good answer:   reward 2.0, KL 3  → 2.0 − 0.3 = 1.7
 *   hacked answer: reward 3.5, KL 25 → 3.5 − 2.5 = 1.0
 * PPO clip range 0.8–1.2 (epsilon 0.2), a common default.
 */

// policy-space plane
const REF: [number, number] = [380, 500];
const DRIFT: [number, number][] = [REF, [450, 460], [530, 400], [600, 340], [660, 300]];
const LEASHED: [number, number] = [470, 440];
const R = 140;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const loop = s === 0;
  const plane = s >= 1 && s <= 3;
  const table = s === 4;
  const clip = s === 5;
  const four = s === 6;
  const card = s === 7;

  return (
    <>
      <SceneTitle sub="maximise reward, but stay near the reference">PPO and the KL penalty</SceneTitle>

      {/* the RLHF loop */}
      <Place show={loop}>
        <Box x={140} y={330} w={200} h={80} label="prompt" labelSize="sm" tone="ink" fill="surface" />
        <Box x={450} y={330} w={240} h={100} label="policy" sub="LLM being trained" labelSize="sm" tone="accent" fill="soft" glow glowTone="accent" />
        <Box x={820} y={330} w={240} h={100} label="reward model" sub="frozen judge" labelSize="sm" tone="info" fill="surface" />
        <Arrow from={[242, 330]} to={[328, 330]} tone="faint" draw={false} />
        <Arrow from={[572, 330]} to={[698, 330]} tone="accent" label="answer" labelSize="xs" draw={false} />
        <polyline points="820,382 820,460 450,460" style={{ fill: 'none', stroke: 'var(--c-info)', strokeWidth: 2 }} />
        <Arrow from={[450, 460]} to={[450, 384]} tone="info" draw={false} />
        <Label x={635} y={490} size="xs" tone="info">
          score → update the policy
        </Label>
        <Label x={500} y={610} size="sm" tone="muted" wrap={800} delay={2}>
          repeat for many prompts: make high-scoring answers more likely
        </Label>
      </Place>
      {loop && <Travel path={[[572, 330], [698, 330]]} tone="accent" w={22} h={22} duration={0.8} delay={0.4} absorb />}
      {loop && <Travel path={[[820, 382], [820, 460], [450, 460], [450, 384]]} tone="info" label="2.0" size="xs" duration={1.4} delay={1.4} absorb />}

      {/* a plane of possible policies */}
      <Place show={plane}>
        <Box x={560} y={440} w={760} h={420} tone="faint" fill="none" dashed tag="every possible way the model could behave" />
        <circle cx={REF[0]} cy={REF[1]} r={12} style={{ fill: 'var(--c-ink-2)' }} />
        <Label x={REF[0]} y={REF[1] + 36} size="xs" tone="muted">
          reference (start)
        </Label>
        <Box x={830} y={300} w={200} h={80} tone="danger" fill="soft" label="hack corner" sub="long, flattering" labelSize="sm" opacity={s === 2 ? 1 : 0.5} glow={s === 2} glowTone="danger" />
      </Place>
      {s === 1 && <Travel path={DRIFT} tone="accent" label="policy" size="xs" duration={2.4} delay={0.3} />}
      <Place show={s === 1 || s === 2} delay={s === 1 ? 2.2 : 0}>
        <Meter x={200} y={620} w={300} h={16} value={0.95} tone="info" label="reward model score" valueLabel="3.5" duration={0.8} />
        <Meter x={570} y={620} w={300} h={16} value={s === 2 ? 0.2 : 0} tone="danger" label="what humans think" valueLabel={s === 2 ? 'worse' : ''} duration={0.8} delay={0.4} show={s === 2} />
      </Place>
      {s === 2 && (
        <g>
          <polyline points={DRIFT.map((p) => p.join(',')).join(' ')} style={{ fill: 'none', stroke: 'var(--c-accent)', strokeWidth: 2, strokeDasharray: '6 8' }} />
          <circle cx={DRIFT[4]![0]} cy={DRIFT[4]![1]} r={13} style={{ fill: 'var(--c-accent)' }} />
        </g>
      )}
      <Place show={s === 3}>
        <circle cx={REF[0]} cy={REF[1]} r={R} style={{ fill: 'none', stroke: 'var(--c-accent)', strokeWidth: 3, strokeDasharray: '10 8' }} />
        <Label x={REF[0]} y={REF[1] - R - 18} size="xs" tone="accent" weight={650}>
          KL leash
        </Label>
      </Place>
      {s === 3 && (
        <>
          <Travel path={[REF, LEASHED]} tone="success" label="policy" size="xs" duration={1} delay={0.4} />
          <Box x={740} y={590} w={380} h={70} label="total = reward − β × KL" mono labelSize="sm" tone="accent" fill="soft" delay={1.2} />
        </>
      )}

      {/* the numbers */}
      <Place show={table}>
        <Label x={500} y={200} size="sm" tone="muted">
          β = 0.1 (illustrative)
        </Label>
        <Table columns={['answer', 'reward', 'KL', 'total']} rows={[['good, normal', '2.0', '3', '1.7'], ['hacked', '3.5', '25', '1.0']]} x={150} y={250} colW={[250, 170, 130, 150]} rowH={64} highlightRows={{ 0: 'success', 1: 'danger' }} stagger={0.4} delay={0.2} />
        <Label x={500} y={520} size="sm" tone="success" wrap={800} delay={1.4}>
          with the penalty, the honest answer wins: 1.7 beats 1.0
        </Label>
      </Place>

      {/* PPO: small, clipped steps */}
      <Place show={clip}>
        <Box x={500} y={250} w={820} h={70} label="advantage = total − value model's expected total" mono labelSize="sm" tone="warning" fill="soft" />
        <Label x={500} y={330} size="sm" tone="muted" wrap={820} delay={0.4}>
          better than expected → raise its tokens' probability; worse → lower it
        </Label>
        <Label x={160} y={430} anchor="start" size="sm" tone="ink" delay={0.8}>
          new ÷ old probability of a token, after one update
        </Label>
        <Meter x={160} y={500} w={680} h={22} value={0.95} tone="danger" label="wanted: 3.0× (too big a jump)" duration={0.8} delay={1} />
        <Meter x={160} y={590} w={680} h={22} value={0.38} tone="accent" label="PPO clips it to at most 1.2×" duration={0.8} delay={1.8} />
        <Label x={500} y={680} size="sm" tone="accent" delay={2.4}>
          many small, safe steps instead of one big jump
        </Label>
      </Place>

      {/* four models in memory */}
      <Place show={four}>
        {(
          [
            ['policy', 'trained', 'accent', 200],
            ['value model', 'trained', 'warning', 400],
            ['reference', 'frozen', 'muted', 600],
            ['reward model', 'frozen', 'info', 800],
          ] as [string, string, Tone, number][]
        ).map(([n, sub, tone, x], i) => (
          <Box key={n} x={x} y={360} w={180} h={110} label={n} sub={sub} labelSize="sm" tone={tone} fill="soft" delay={0.2 + i * 0.3} />
        ))}
        <Label x={500} y={520} size="sm" tone="ink" wrap={820} delay={1.5}>
          four LLM-sized models in memory at once: expensive and fiddly
        </Label>
        <Label x={500} y={590} size="sm" tone="muted" wrap={820} delay={2}>
          one reason simpler methods such as DPO became popular
        </Label>
      </Place>

      <Place show={card} delay={0.3}>
        <Box x={500} y={430} w={840} h={270} tone="ink" fill="surface" />
        <Label x={110} y={335} anchor="start" size="sm" weight={650}>
          The RLHF policy step
        </Label>
        <Label x={110} y={390} anchor="start" size="sm" tone="info">
          policy writes, reward model scores
        </Label>
        <Label x={110} y={440} anchor="start" size="sm" tone="danger">
          total = reward − β × KL from the reference
        </Label>
        <Label x={110} y={490} anchor="start" size="sm" tone="accent">
          PPO: policy-gradient steps, clipped to stay small
        </Label>
        <Label x={110} y={540} anchor="start" size="sm" tone="muted">
          the leash stops reward hacking and drift
        </Label>
      </Place>
    </>
  );
}

export default defineChapter({
  title: 'Chasing reward on a leash',
  steps: [
    { caption: 'In the last phase of RLHF, the **policy** (the LLM being trained) writes an answer, the frozen **reward model** scores it, and a **policy-gradient** update makes high-scoring answers more likely. The usual algorithm is **PPO** (proximal policy optimisation).', duration: 12000 },
    { caption: 'Picture every possible way the model could behave as a plane. Training starts at the **reference** point: the instruction-tuned model. Left alone, the policy walks wherever the reward model\'s score rises, and the score keeps climbing.', duration: 12000 },
    {
      caption: 'But the reward model is only a proxy. The policy has found answers that are long, flattering and repetitive: the score is high, people dislike them. This is **reward hacking**: exploiting the judge instead of getting better.',
      checkpoint: {
        prompt: 'The reward model\'s score keeps rising as the policy drifts far from where it started. Is the model really getting better?',
        options: ['Yes: a higher score always means a better answer', 'Not necessarily: it may be exploiting flaws in the reward model', 'No: the score cannot rise above the reference'],
        answer: 1,
        explanation: 'The reward model was trained on a limited set of human choices. Far from that data its scores are unreliable, and the policy can find odd answers it overrates.',
      },
      duration: 12000,
    },
    { caption: 'The fix is a leash. **KL divergence** (Kullback–Leibler) measures how far the policy\'s token probabilities have moved from the reference model\'s. The training signal becomes **reward − β × KL**, where β (beta) sets how short the leash is.', duration: 13000 },
    { caption: 'With β = 0.1 (illustrative): a good, normal answer scores 2.0 and moved little (KL 3), so its total is **1.7**. The hacked answer scores 3.5 but moved far (KL 25), so its total is only **1.0**. The honest answer now wins.', duration: 12500 },
    { caption: 'PPO then does the update carefully. A **value model** predicts the total an answer to this prompt usually gets; answers that beat it are made more likely. And PPO **clips** each change: a token\'s probability may grow at most about 1.2× per update.', duration: 13500 },
    { caption: 'That means four large models in memory: the policy and value model being trained, and the frozen reference and reward models. This cost is one reason simpler methods such as DPO (direct preference optimisation) became popular.', duration: 11500 },
    { caption: 'Interview answer: PPO updates the policy toward answers the reward model scores highly, in small clipped steps. A KL penalty against the frozen reference model keeps it close to where it started, which prevents reward hacking and drift.', duration: 11000 },
  ],
  Scene,
});

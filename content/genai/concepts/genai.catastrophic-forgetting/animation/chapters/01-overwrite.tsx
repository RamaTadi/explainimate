'use client';
import { Box, Label, Meter, Place, SceneTitle, Travel, defineChapter, useLessonClock } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   old knowledge in the weights success · weights pushed by the new task accent
 *   new-task (legal) data warning · general data mixed back in info · frozen base faint
 *   lost skill danger
 * Colour says WHO; brightness (dim / glow) says WHERE TO LOOK.
 * All skill levels are illustrative.
 */

const GX = 270;
const GY = 440;
const COLS = 5;
const ROWS = 5;
const GAP = 50;
const dots = Array.from({ length: COLS * ROWS }, (_, i) => ({
  i,
  x: GX - ((COLS - 1) * GAP) / 2 + (i % COLS) * GAP,
  y: GY - ((ROWS - 1) * GAP) / 2 + Math.floor(i / COLS) * GAP,
}));
// which weights the new task pushes (illustrative)
const PUSHED_FULL = [0, 1, 2, 4, 5, 6, 8, 9, 11, 12, 13, 15, 16, 18, 19, 20, 22, 23, 24];
const PUSHED_MIX = [2, 8, 12, 16, 22];

type State = 'base' | 'full' | 'mix' | 'lora';
const SKILLS = ['legal drafting (new)', 'translation', 'maths', 'general chat'];
const LEVELS: Record<State, number[]> = {
  base: [0.3, 0.85, 0.8, 0.85],
  full: [0.9, 0.35, 0.25, 0.4],
  mix: [0.86, 0.8, 0.74, 0.8],
  lora: [0.84, 0.82, 0.76, 0.82],
};

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const state: State = s <= 1 ? 'base' : s === 2 ? 'full' : s === 3 ? 'mix' : 'lora';
  const lv = LEVELS[state];
  const pushed = state === 'full' ? PUSHED_FULL : state === 'mix' ? PUSHED_MIX : [];
  const demo = s <= 4;
  return (
    <>
      <SceneTitle sub="new training overwrites the shared weights old skills rely on">Catastrophic forgetting</SceneTitle>

      {/* the shared weights */}
      <Place show={demo}>
        <Label x={GX} y={GY + 150} size="sm" tone="muted">
          {state === 'lora' ? 'base weights: frozen' : 'shared weights (every skill uses them)'}
        </Label>
        {dots.map((d) => {
          const p = pushed.includes(d.i);
          return (
            <Box
              key={d.i}
              x={d.x}
              y={d.y}
              w={28}
              h={28}
              radius={14}
              tone={p ? 'accent' : state === 'lora' ? 'faint' : 'success'}
              fill={p ? 'solid' : 'soft'}
              glow={p && (s === 2 || s === 3)}
              delay={p ? 1 + (d.i % 7) * 0.12 : 0}
            />
          );
        })}
        <Box x={GX} y={GY + 220} w={200} h={54} label="LoRA add-on" labelSize="sm" tone="accent" fill="solid" glow show={state === 'lora'} delay={0.6} />
      </Place>

      {/* skill meters */}
      <Place show={demo}>
        {SKILLS.map((k, i) => (
          <Meter key={k} x={540} y={250 + i * 95} w={400} h={22} value={lv[i]!} tone={i === 0 ? 'warning' : lv[i]! < 0.5 ? 'danger' : 'success'} label={k} duration={1.6} delay={s >= 2 ? 1.6 : 0} />
        ))}
      </Place>

      {/* step 1 and 3: training data flowing in */}
      {[0, 1, 2].map((k) => (
        <Travel key={`legal${k}`} path={[[GX, 140], [GX, GY - 130]]} label="legal" tone="warning" w={90} show={s === 1} absorb delay={0.3 + k * 0.5} duration={1.1} />
      ))}
      <Label x={740} y={640} size="sm" tone="warning" wrap={400} show={s === 1} delay={1}>
        the loss measures only legal text; nothing says “keep maths working”
      </Label>
      {[0, 1, 2, 3].map((k) => (
        <Travel key={`mix${k}`} path={[[GX, 140], [GX, GY - 130]]} label={k === 2 ? 'general' : 'legal'} tone={k === 2 ? 'info' : 'warning'} w={100} show={s === 3} absorb delay={0.2 + k * 0.4} duration={1.1} />
      ))}

      {/* per-step verdicts */}
      <Label x={740} y={640} size="sm" tone="danger" wrap={400} show={s === 2} delay={3}>
        legal up, everything else down sharply: catastrophic
      </Label>
      <Label x={740} y={640} size="sm" tone="info" wrap={400} show={s === 3} delay={3}>
        mix in general examples (replay): the loss now rewards old skills too
      </Label>
      <Label x={740} y={640} size="sm" tone="accent" wrap={400} show={s === 4} delay={2.4}>
        base frozen, small add-on trains: forgets less, not zero
      </Label>

      {/* step 5: training gently and testing */}
      <Place show={s === 5}>
        {[
          { t: 'mix in general data', sub: 'replay: the loss keeps old skills', tone: 'info' as const },
          { t: 'use LoRA or a similar method', sub: 'the base stays frozen', tone: 'accent' as const },
          { t: 'train gently', sub: 'small learning rate, few epochs', tone: 'warning' as const },
          { t: 'test old skills before and after', sub: 'a general-skills test set', tone: 'success' as const },
        ].map((r, i) => (
          <Box key={r.t} x={500} y={230 + i * 115} w={760} h={92} label={r.t} sub={r.sub} labelSize="sm" tone={r.tone} fill="soft" glow={i === 3} glowTone="success" delay={0.2 + i * 0.4} />
        ))}
      </Place>

      {/* step 6: interview card */}
      <Place show={s === 6} delay={0.3}>
        <Box x={500} y={420} w={860} h={290} tone="ink" fill="surface" />
        <Label x={100} y={320} anchor="start" size="sm" weight={650}>
          Forgetting: new training wrecks old skills
        </Label>
        <Label x={100} y={372} anchor="start" size="sm" tone="accent">
          all skills share weights; the new loss ignores old ones
        </Label>
        <Label x={100} y={424} anchor="start" size="sm" tone="info">
          fix: mix in general data, use LoRA, train gently
        </Label>
        <Label x={100} y={476} anchor="start" size="sm" tone="success">
          and test general skills before and after
        </Label>
      </Place>
    </>
  );
}

export default defineChapter({
  title: 'New training overwrites shared weights',
  steps: [
    { caption: 'A model translates, does maths and chats well. Its knowledge is not stored skill by skill: every skill is spread across the **same shared weights**.', duration: 9500 },
    { caption: 'Now fine-tune it only on legal contracts. The loss measures only how well it writes legal text, so each update moves the weights in whatever direction helps legal text.', duration: 10500 },
    {
      caption: 'Many weights get pushed to suit the new task. Legal drafting improves, but translation, maths and chat **drop sharply**. That is **catastrophic forgetting**: large and fast, not a slow fade.',
      checkpoint: {
        prompt: 'The model is fine-tuned only on legal text. What happens to its maths skill?',
        options: ['Unchanged: maths was not in the data', 'It drops: maths used the same weights that just moved', 'It improves along with everything else'],
        answer: 1,
        explanation: 'Skills share weights. Updates that help legal text move weights maths relied on, and nothing in the legal loss pushes back.',
      },
      duration: 13000,
    },
    { caption: 'Fix 1: **mix in old data**, often called replay. Add some general examples to the legal set. Now the loss also rewards the old skills, so the updates must keep them working.', duration: 11500 },
    { caption: 'Fix 2: **LoRA** or another parameter-efficient method. The base weights stay frozen and only a small add-on trains, so the model changes less and forgets less. Not zero, but much less.', duration: 11500 },
    { caption: 'Also train gently, with a small learning rate and few epochs. And **test old skills** before and after: forgetting you do not measure is forgetting you ship.', duration: 10000 },
    { caption: 'Interview answer: catastrophic forgetting is when fine-tuning on a new task sharply degrades old skills, because all skills share weights and the new loss ignores them. Mix in general data, use LoRA, train gently and test general skills.', duration: 11500 },
  ],
  Scene,
});

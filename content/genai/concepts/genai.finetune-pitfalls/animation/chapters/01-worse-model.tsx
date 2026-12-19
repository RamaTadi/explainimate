'use client';
import { Box, Label, LineChart, Meter, Place, SceneTitle, Swimlane, Table, defineChapter, useLessonClock } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   new-task results / training loss accent · held-out (validation) results info
 *   old, general skills success · something going wrong danger · fixes and guards ink
 * Colour says WHO; brightness (dim / glow) says WHERE TO LOOK.
 * All losses and scores are illustrative.
 */

const TRAIN: [number, number][] = [[0, 2.0], [1, 1.4], [2, 1.0], [3, 0.7], [4, 0.45], [5, 0.3], [6, 0.2]];
const VAL: [number, number][] = [[0, 2.0], [1, 1.5], [2, 1.25], [3, 1.2], [4, 1.3], [5, 1.45], [6, 1.6]];
const CX = 90;
const CY = 200;
const CW = 500;
const CH = 360;
const px = (e: number) => CX + (e / 6) * CW;
const py = (v: number) => CY + CH - (v / 2.2) * CH;
const PITFALLS = ['overfits a small dataset', 'forgets old skills', 'copies flaws, invents facts'];

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const chart = s >= 1 && s <= 3;
  return (
    <>
      <SceneTitle sub="three ways the score goes up and the model gets worse">Fine-tuning pitfalls</SceneTitle>

      {/* step 0: the three pitfalls */}
      <Place show={s === 0}>
        <Meter x={150} y={220} w={700} value={0.9} tone="accent" label="score on the training examples" valueLabel="great" duration={1.4} />
        <Label x={500} y={310} size="sm" tone="danger" delay={1.2}>
          …but in real use it is worse. Why?
        </Label>
        {PITFALLS.map((p, i) => (
          <Box key={p} x={180 + i * 320} y={470} w={290} h={110} label={`${i + 1}`} sub={p} labelSize="lg" tone="danger" fill="soft" delay={1.6 + i * 0.3} />
        ))}
      </Place>

      {/* steps 1–3: overfitting */}
      <Place show={chart}>
        <LineChart
          x={CX}
          y={CY}
          w={CW}
          h={CH}
          xDomain={[0, 6]}
          yDomain={[0, 2.2]}
          xLabel="epochs (full passes over the data)"
          yLabel="loss (error), illustrative"
          series={[
            { id: 'train', points: TRAIN, tone: 'accent', label: 'training' },
            ...(s >= 2 ? [{ id: 'val', points: VAL, tone: 'info' as const, label: 'validation' }] : []),
          ]}
        />
      </Place>
      <Label x={845} y={260} size="sm" tone="accent" wrap={230} show={s === 1} delay={1.2}>
        error on the training examples keeps falling
      </Label>
      <Place show={s === 2}>
        <Box x={px(3)} y={py(1.2)} w={22} h={22} radius={11} tone="info" fill="solid" glow glowTone="info" delay={1.4} />
        <Label x={845} y={260} size="sm" tone="info" wrap={230} delay={1.2}>
          error on held-out examples rises after epoch 3
        </Label>
        <Label x={845} y={400} size="sm" tone="danger" wrap={230} delay={2}>
          it is memorising examples, not learning the task
        </Label>
      </Place>
      <Place show={s === 3}>
        <Box x={px(3)} y={py(1.2)} w={22} h={22} radius={11} tone="success" fill="solid" glow glowTone="success" />
        <Label x={px(3)} y={py(1.2) - 40} size="sm" tone="success">
          stop here
        </Label>
        {['stop at the dip', 'fewer epochs', 'smaller learning rate', 'more varied data'].map((t, i) => (
          <Box key={t} x={845} y={250 + i * 85} w={260} h={64} label={t} labelSize="sm" tone="ink" fill="surface" delay={0.6 + i * 0.3} />
        ))}
      </Place>

      {/* step 4: forgetting */}
      <Place show={s === 4}>
        <Meter x={150} y={260} w={700} value={0.9} tone="accent" label="new task: support replies" valueLabel="up" duration={1.6} delay={0.3} />
        <Meter x={150} y={400} w={700} value={0.35} tone="danger" label="old skill: general writing and reasoning" valueLabel="down" duration={1.6} delay={0.9} />
        <Label x={500} y={520} size="sm" tone="ink" wrap={860} delay={2}>
          the same weights hold every skill; training only on the new task shifts them
        </Label>
        <Label x={500} y={600} size="sm" tone="muted" delay={2.6}>
          catastrophic forgetting: the next concept
        </Label>
      </Place>

      {/* step 5: copies flaws, invents facts */}
      <Place show={s === 5}>
        <Swimlane x={60} y={170} w={420} h={460} title="copies flaws" sub="the model imitates its data" tone="danger" active />
        <Swimlane x={520} y={170} w={420} h={460} title="invents facts" sub="style learned, facts not" tone="danger" active focusDelay={0.8} />
        {['“idk, try restarting”', 'the same opening line', 'always three sentences'].map((t, i) => (
          <Box key={t} x={270} y={320 + i * 95} w={340} h={70} label={t} labelSize="sm" tone="danger" fill="soft" delay={0.4 + i * 0.3} />
        ))}
        <Box x={730} y={370} w={360} h={120} tone="danger" fill="soft" delay={1.4} />
        <Label x={730} y={370} size="sm" wrap={320} delay={1.4}>
          “Our Pro plan includes 50 seats.” (it includes 10)
        </Label>
        <Label x={730} y={520} size="sm" tone="muted" wrap={360} delay={2}>
          confident tone, wrong detail
        </Label>
      </Place>

      {/* step 6: the guard */}
      <Place show={s === 6}>
        <Table
          x={100}
          y={200}
          columns={['model', 'task test', 'general skills']}
          colW={[380, 190, 230]}
          rowH={70}
          rows={[
            ['base + good prompt', '0.70', '0.80'],
            ['fine-tuned, 6 epochs', '0.88', '0.45'],
            ['fine-tuned, stopped early', '0.85', '0.76'],
          ]}
          highlightRows={{ 1: 'danger', 2: 'success' }}
          stagger={0.4}
        />
        <Label x={500} y={540} size="sm" tone="ink" wrap={860} delay={1.8}>
          score both models on held-out task and general-skill tests; ship only if the task rises and general skills hold
        </Label>
        <Label x={500} y={640} size="sm" tone="muted" delay={2.4}>
          illustrative scores
        </Label>
      </Place>

      {/* step 7: interview card */}
      <Place show={s === 7} delay={0.3}>
        <Box x={500} y={420} w={860} h={290} tone="ink" fill="surface" />
        <Label x={100} y={320} anchor="start" size="sm" tone="info">
          overfits: training loss falls, validation loss rises
        </Label>
        <Label x={100} y={372} anchor="start" size="sm" tone="success">
          forgets: shared weights shift away from old skills
        </Label>
        <Label x={100} y={424} anchor="start" size="sm" tone="danger">
          copies flaws in the data, invents facts
        </Label>
        <Label x={100} y={476} anchor="start" size="sm" weight={650}>
          guard: held-out task + general tests vs the base
        </Label>
      </Place>
    </>
  );
}

export default defineChapter({
  title: 'How fine-tuning makes a model worse',
  steps: [
    { caption: 'You fine-tune a model and it scores great on its training examples. Then in real use it is worse. Three pitfalls cause most of this: **overfitting**, **forgetting**, and **copying flaws**.', duration: 10500 },
    { caption: 'Pitfall 1. Watch the **training loss**, the error on the examples the model trains on, over several **epochs** (full passes over the data). It keeps falling.', duration: 9500 },
    {
      caption: 'Now the **validation loss**: error on held-out examples the model never trains on. It falls, then **rises** after epoch 3. The model is memorising its small dataset, not learning the task.',
      checkpoint: {
        prompt: 'Training loss keeps falling for six epochs. What does the error on held-out examples do?',
        options: ['Keeps falling too', 'Falls, then rises: the model starts memorising', 'Stays flat the whole time'],
        answer: 1,
        explanation: 'A huge model can memorise a small dataset. Past a point it fits those exact examples better and new ones worse: overfitting.',
      },
      duration: 12000,
    },
    { caption: 'The fix: stop at the **lowest validation loss**, use fewer epochs or a smaller learning rate, and add more varied data.', duration: 9000 },
    { caption: 'Pitfall 2. The same weights hold every skill. Training only on the new task shifts them, so the new task improves while general writing and reasoning drop. That is **catastrophic forgetting**.', duration: 11000 },
    { caption: 'Pitfall 3. The model imitates its data: sloppy answers and repeated phrases become habits. And it learns the **style** of an answer more easily than new facts, so it can state confident, wrong details.', duration: 12000 },
    { caption: 'The guard: score the prompted base model and the fine-tuned model on held-out **task** and **general-skill** tests. Six epochs wins the task but wrecks general skills; stopping early keeps both.', duration: 12500 },
    { caption: 'Interview answer: fine-tuning can overfit a small dataset, forget old skills as shared weights shift, and copy flaws or invent facts. Guard with held-out task and general-skill tests against the prompted base model.', duration: 11000 },
  ],
  Scene,
});

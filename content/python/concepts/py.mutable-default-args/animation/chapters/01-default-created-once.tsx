'use client';
import { Arrow, Box, CodeBlock, Label, SceneTitle, defineChapter, useLessonClock } from '@/lesson';

const BUG = `def f(x=[]):
    x.append(1)
    return x
f()
f()`;
const FIX = `def f(x=None):
    if x is None:
        x = []
    x.append(1)
    return x`;

function Scene() {
  const c = useLessonClock();
  const fix = c.at(5);
  const bugVal = c.at(4) ? '[1, 1]' : c.at(2) ? '[1]' : '[ ]';
  return (
    <>
      <SceneTitle sub="when does the default get created?">Default created once</SceneTitle>
      <CodeBlock key={fix ? 'fix' : 'bug'} x={60} y={130} w={520} code={fix ? FIX : BUG} highlight={c.pick({ 0: [], 1: [1], 2: [2, 3], 3: [4, 5], 4: [2, 3], 5: [1], 6: [2, 3], 7: [2, 3] })} focus={c.at(1)} />
      <Box x={150} y={600} w={200} h={80} label="function f" sub="holds its default" tone="ink" fill="surface" show={c.at(1)} />

      {!fix && (
        <>
          <Arrow from={[250, 600]} to={[420, 600]} label="default" show={c.at(1)} trim={[0, 6]} />
          <Box x={520} y={600} w={200} h={80} tag="the one default list" label={bugVal} mono tone={c.at(4) ? 'danger' : 'accent'} fill="soft" glow={c.during(2, 2) || c.during(4, 4)} show={c.at(1)} />
          <Box x={860} y={520} w={170} h={60} label="x (call 1)" mono tone="muted" show={c.at(2)} />
          <Box x={860} y={680} w={170} h={60} label="x (call 2)" mono tone="muted" show={c.at(3)} />
          <Arrow from={[775, 525]} to={[620, 580]} show={c.at(2)} trim={[0, 4]} />
          <Arrow from={[775, 675]} to={[620, 620]} show={c.at(3)} trim={[0, 4]} />
          <Label x={640} y={470} size="md" weight={620} tone="danger" wrap={380} show={c.at(4)}>
            both calls share one list
          </Label>
        </>
      )}

      {fix && (
        <>
          <Arrow from={[250, 600]} to={[345, 600]} label="default" show={c.at(5)} trim={[0, 6]} />
          <Box x={410} y={600} w={110} h={64} label="None" mono tone="success" fill="soft" show={c.at(5)} />
          <Box x={860} y={520} w={170} h={60} label="x (call 1)" mono tone="muted" show={c.at(6)} />
          <Box x={860} y={680} w={170} h={60} label="x (call 2)" mono tone="muted" show={c.at(7)} />
          <Box x={630} y={520} w={150} h={60} label="[1]" mono tone="success" fill="soft" show={c.at(6)} />
          <Box x={630} y={680} w={150} h={60} label="[1]" mono tone="success" fill="soft" show={c.at(7)} />
          <Arrow from={[775, 520]} to={[710, 520]} show={c.at(6)} trim={0} />
          <Arrow from={[775, 680]} to={[710, 680]} show={c.at(7)} trim={0} />
          <Label x={500} y={440} size="md" weight={620} tone="success" wrap={420} show={c.at(6)}>
            each call builds its own list
          </Label>
        </>
      )}
    </>
  );
}

export default defineChapter({
  title: 'The default is created once',
  steps: [
    { caption: 'A default argument looks like it is fresh on every call. Let us watch what really happens with `x=[]`.' },
    { caption: 'The `def` line runs **once**. Right then Python evaluates `[]`, builds one list and stores it on the function as the default.' },
    { caption: 'Call 1: no `x` is passed, so `x` is attached to the stored default list. `append(1)` changes that list to `[1]`.' },
    {
      caption: 'Call 2: again no `x` is passed. A brand-new call, but `x` attaches to the **same** stored list.',
      checkpoint: {
        prompt: 'What does the second call `f()` return?',
        options: ['`[1]`', '`[1, 1]`'],
        answer: 1,
        explanation: 'The default list was created once and already holds 1 from the first call, so the second append makes it [1, 1].',
      },
    },
    { caption: '`append(1)` runs on the shared list, so it now holds `[1, 1]`. The list keeps growing across calls.', duration: 7000 },
    { caption: 'The fix: default to `None`, a placeholder meaning "nothing passed". `None` is immutable, so sharing it is harmless.' },
    { caption: 'Call 1: `x is None` is true, so the function body runs `x = []` and makes a **fresh** list. It becomes `[1]`.' },
    { caption: 'Call 2 also makes its own fresh list. Nothing is shared, so it is `[1]` again.', duration: 6500 },
    { caption: 'Rule: never use a list, dict or set as a default. Use `None`, and create the object inside the function, where it runs on every call.', duration: 8000 },
  ],
  Scene,
});

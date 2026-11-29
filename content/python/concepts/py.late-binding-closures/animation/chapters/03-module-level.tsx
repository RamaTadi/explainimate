'use client';
import { Arrow, Box, CodeBlock, Label, SceneTitle, defineChapter, useLessonClock } from '@/lesson';

const CODE = `handlers = []
for j in range(3):          # module level
    handlers.append(lambda: j)

print(handlers[0].__closure__)   # None
j = 99
print([h() for h in handlers])   # [99, 99, 99]`;

const FX = [210, 430, 650];

function Scene() {
  const c = useLessonClock();
  const val = c.at(3) ? '99' : '2';
  return (
    <>
      <SceneTitle sub="no closure at all, still late binding">At module level: a global lookup</SceneTitle>
      <CodeBlock x={60} y={140} w={660} size="xs" lineH={34} code={CODE} highlight={c.pick({ 0: [2, 3], 1: [5], 2: [6], 3: [6], 4: [7], 5: [] })} highlightTone={c.during(3, 4) ? 'danger' : 'accent'} focus={c.during(0, 4)} />
      {FX.map((x, k) => (
        <Box key={k} x={x} y={480} w={180} h={80} label={`λ #${k}`} sub="closure: None" labelSize="sm" tone={c.during(1, 1) ? 'accent' : 'ink'} />
      ))}
      {FX.map((x, k) => (
        <Arrow key={k} from={[x, 520]} to={[430, 600]} tone={c.at(4) ? 'danger' : 'muted'} trim={[2, 6]} dashed />
      ))}
      <Box x={430} y={640} w={320} h={80} label={`globals()['j'] → ${val}`} mono labelSize="sm" tone={c.at(3) ? 'danger' : 'info'} fill="soft" />
      <Label x={830} y={640} size="sm" tone="muted" show={c.during(2, 2)} wrap={260}>
        looked up by name on every call
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'At module level: a global lookup',
  steps: [
    { caption: 'Same loop, but at module level. Now `j` is a **global** variable, so there is no enclosing function and no cell to capture.' },
    { caption: 'Indeed, `handlers[0].__closure__` is `None`. Each lambda’s body simply says “load the global named `j`”.' },
    { caption: 'The name is looked up in the module’s globals dict **each time a function is called**. The function stores nothing about `j` at creation time.' },
    {
      caption: 'Later in the module, someone reuses the name: `j = 99`.',
      checkpoint: {
        prompt: 'After `j = 99`, what does `[h() for h in handlers]` return?',
        options: ['`[0, 1, 2]`', '`[2, 2, 2]`', '`[99, 99, 99]`'],
        answer: 2,
        explanation: 'Each call looks up the global `j` at that moment, and it is now 99.',
      },
    },
    { caption: '`[99, 99, 99]`. Unrelated code changed what your callbacks return. That is the same late binding, without any closure: the lookup happens **when the function runs**.' },
    {
      caption: 'So the rule is the same everywhere. A function body refers to **names**, and names are resolved when the body runs: through a cell for enclosing variables, and through dict lookups for globals and builtins.',
      duration: 9000,
    },
  ],
  Scene,
});

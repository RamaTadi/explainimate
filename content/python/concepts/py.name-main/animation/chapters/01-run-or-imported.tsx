'use client';
import { Box, CodeBlock, Label, SceneTitle, defineChapter, useLessonClock } from '@/lesson';

const NO_GUARD = `def area(r):
    return 3.14 * r * r

print("demo:", area(2))`;
const GUARD = `def area(r):
    return 3.14 * r * r

if __name__ == "__main__":
    print("demo:", area(2))`;

function Scene() {
  const c = useLessonClock();
  const guarded = c.at(3);
  const lanes = c.during(0, 5);
  const hl = c.pick<number[]>({ 0: [], 1: [4], 3: [4], 4: [4, 5], 5: [4], 6: [] });
  return (
    <>
      <SceneTitle sub="run this block only when the file is the program">{'if __name__ == "__main__"'}</SceneTitle>

      <CodeBlock x={200} y={160} w={600} title="circle.py" code={guarded ? GUARD : NO_GUARD} highlight={hl} highlightTone={c.during(1, 2) ? 'danger' : 'accent'} lineNumbers={false} />

      {/* two lanes */}
      <Box x={260} y={512} w={420} h={60} mono labelSize="sm" label="run it:  python circle.py" tone={c.during(4, 4) ? 'accent' : 'muted'} show={lanes} />
      <Box x={740} y={512} w={420} h={60} mono labelSize="sm" label="import it:  import circle" tone={c.during(1, 1) || c.during(5, 5) ? 'accent' : 'muted'} show={lanes} />

      <Label x={740} y={585} size="sm" mono tone="danger" show={c.during(1, 1)}>
        demo: 12.56
      </Label>
      <Label x={500} y={665} size="sm" tone="danger" wrap={860} show={c.during(1, 1)}>
        importing runs all top-level code: the demo prints inside someone else&apos;s program
      </Label>

      <Box x={260} y={595} w={360} h={60} mono labelSize="sm" label={'__name__ == "__main__"'} tone="info" fill="soft" glow={c.during(2, 2)} show={c.during(2, 5)} />
      <Box x={740} y={595} w={360} h={60} mono labelSize="sm" label={'__name__ == "circle"'} tone="info" fill="soft" glow={c.during(2, 2)} show={c.during(2, 5)} />

      <Label x={260} y={665} size="sm" mono tone="success" show={c.during(4, 5)}>
        True  →  demo: 12.56
      </Label>
      <Label x={740} y={665} size="sm" mono tone="warning" show={c.during(5, 5)}>
        False  →  block skipped
      </Label>
      <Label x={740} y={710} size="sm" mono tone="muted" show={c.during(5, 5)}>
        circle.area(1)  →  3.14
      </Label>

      {/* summary */}
      <Label x={500} y={540} size="sm" weight={620} tone="ink" wrap={860} show={c.at(6)}>
        one file, two jobs: a module others import, and a script you can run
      </Label>
      <Label x={500} y={620} size="sm" tone="muted" wrap={860} show={c.at(6)}>
        put demos, command-line handling and start-up code under the check, often as main()
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Run directly or imported?',
  steps: [
    { caption: '`circle.py` defines `area` and ends with a quick demo. A file like this can be used two ways: **run directly**, or **imported** by another file.' },
    { caption: 'The problem: importing a module runs all of its top-level code. So `import circle` also prints `demo: 12.56` inside someone else\'s program.', duration: 8000 },
    { caption: 'Python gives every module a variable `__name__`. Run directly, it is the string `"__main__"`. Imported, it is the module\'s own name: `"circle"`.', duration: 8500 },
    { caption: 'So wrap the demo in `if __name__ == "__main__":`. The same file can now tell which way it was started.' },
    { caption: 'Run directly: `__name__` is `"__main__"`, the condition is True, and the demo prints.' },
    {
      caption: 'Imported: `__name__` is `"circle"`, the condition is False, and the block is skipped. The importer still gets `area`.',
      checkpoint: {
        prompt: 'app.py runs import circle. Does the demo print?',
        options: ['Yes, importing runs the whole file', 'No, __name__ is "circle" so the block is skipped', 'It raises an error'],
        answer: 1,
        explanation: 'In an imported module __name__ is the module name, so the guarded block does not run.',
      },
    },
    { caption: 'One file, two jobs: a reusable module and a runnable script. Put demos, command-line handling and start-up code under the check, often as a call to `main()`.', duration: 8500 },
  ],
  Scene,
});

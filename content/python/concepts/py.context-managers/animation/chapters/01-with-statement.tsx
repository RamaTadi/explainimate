'use client';
import { Box, CodeBlock, Label, SceneTitle, defineChapter, useLessonClock } from '@/lesson';

const CODE = `with open('data.txt') as f:
    text = f.read()`;

function Scene() {
  const c = useLessonClock();
  const summary = c.at(6);
  const fileState = c.pick({ 0: 'closed', 1: 'open', 4: 'closed' });
  const fileTone = fileState === 'open' ? 'accent' : 'muted';
  return (
    <>
      <SceneTitle sub="set up, run the block, always clean up">The with statement</SceneTitle>
      {!summary && (
        <>
          <CodeBlock x={60} y={130} w={560} code={CODE} highlight={c.pick({ 0: [], 1: [1], 2: [2], 3: [2], 4: [1] })} focus={c.at(1)} />
          <Box x={500} y={500} w={340} h={90} tag="the file" label={fileState} mono tone={fileTone} fill="soft" glow={c.during(1, 1) || c.during(4, 4)} show={c.at(1)} />
          <Label x={500} y={400} size="md" tone="info" show={c.during(1, 1)}>
            1  set up: the file is opened
          </Label>
          <Label x={500} y={400} size="md" tone="muted" show={c.during(2, 2)}>
            2  the block uses the file
          </Label>
          <Label x={500} y={400} size="md" tone="danger" show={c.during(3, 3)}>
            2  the block raises an error...
          </Label>
          <Label x={500} y={400} size="md" tone="success" show={c.during(4, 5)}>
            3  clean up: the file is closed
          </Label>
          <Label x={500} y={620} size="sm" tone="muted" wrap={780} show={c.during(4, 4)}>
            only now does the error continue on its way
          </Label>
          <Label x={500} y={620} size="sm" tone="muted" wrap={780} show={c.at(5)}>
            a normal finish, an error and a return all end in the same cleanup
          </Label>
        </>
      )}
      {summary && (
        <>
          <Label x={500} y={250} size="lg" weight={650} tone="ink">
            with = guaranteed cleanup
          </Label>
          <Label x={500} y={360} size="md" mono tone="success">
            with open(path) as f:
          </Label>
          <Label x={500} y={440} size="md" mono tone="success">
            with lock:
          </Label>
          <Label x={500} y={540} size="sm" tone="muted" wrap={780}>
            whenever something must be closed, released or restored
          </Label>
        </>
      )}
    </>
  );
}

export default defineChapter({
  title: 'The with statement',
  steps: [
    { caption: 'A file must be closed after use. If you forget, or an error skips the closing line, it stays open. The **with** statement closes it for you, every time.' },
    { caption: '**Set up.** `with open(...) as f:` opens the file and attaches it to the name `f`.' },
    { caption: '**Run the block.** The indented lines use the file: `text = f.read()`.' },
    {
      caption: 'Now suppose `f.read()` raises an error in the middle of the block. Python has to leave the block early.',
      checkpoint: {
        prompt: 'The block raised an error. Is the file closed?',
        options: ['No, the error skips the cleanup', 'Yes, `with` cleans up first'],
        answer: 1,
        explanation: '`with` always runs its cleanup step, after a normal finish and after an error, so the file is closed either way.',
      },
    },
    { caption: 'The file is **closed first**, and only then does the error continue. That guarantee is the whole point of `with`.', duration: 7000 },
    { caption: 'The same cleanup runs after a normal finish, and after a `return` or `break` inside the block.' },
    { caption: 'Remember: use **`with`** whenever something must be closed, released or restored, such as `with open(path) as f:` and `with lock:`.', duration: 7500 },
  ],
  Scene,
});

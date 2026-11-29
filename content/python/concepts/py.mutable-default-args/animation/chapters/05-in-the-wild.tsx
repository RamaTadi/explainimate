'use client';
import { Box, CodeBlock, Label, SceneTitle, defineChapter, useLessonClock } from '@/lesson';

const BUG = `from datetime import datetime

def log(msg, when=datetime.now()):
    print(when, msg)

log('start')    # 09:00:00 start
log('later')    # 09:00:00 later   ← same time!`;

const FIX = `def log(msg, when=None):
    if when is None:
        when = datetime.now()   # runs on every call
    print(when, msg)`;

function Scene() {
  const c = useLessonClock();
  const fixed = c.at(3);
  const final = c.at(5);
  return (
    <>
      <SceneTitle sub="the same rule, with a timestamp">It isn’t only lists</SceneTitle>
      {!final && (
        <>
          {!fixed ? (
            <CodeBlock x={60} y={140} w={780} size="xs" lineH={36} code={BUG} highlight={c.pick({ 0: [3], 1: [6, 7] })} highlightTone={c.at(1) ? 'danger' : 'accent'} focus />
          ) : (
            <CodeBlock x={60} y={140} w={780} size="xs" lineH={36} code={FIX} highlight={[2, 3]} highlightTone="success" focus />
          )}
          <Label x={500} y={500} size="sm" tone="danger" show={c.during(1, 2)} wrap={860}>
            datetime.now() ran once, when def ran. Every call reuses that one moment.
          </Label>
          <Label x={500} y={500} size="sm" tone="success" show={c.at(4)} wrap={860}>
            The rule to remember: anything that must be fresh per call is created inside the body.
          </Label>
        </>
      )}
      {final && (
        <Box x={500} y={400} w={880} h={220} tone="success" fill="soft" glow>
          <Label size="md" wrap={820}>
            “Default values are evaluated once, when def runs, and stored on the function, so a mutable default is shared by every call. Default to None and create the object inside the function.”
          </Label>
        </Box>
      )}
    </>
  );
}

export default defineChapter({
  title: 'It isn’t only lists',
  steps: [
    { caption: 'The rule is about **when defaults are evaluated**, not about lists. Here the default is the current time, `datetime.now()`.' },
    { caption: 'Every log line shows the **same time**. `datetime.now()` ran once, when the `def` line ran, and every call reuses that one value.' },
    {
      caption: 'How would you fix it?',
      checkpoint: {
        prompt: 'How do you make `when` default to the time of each call?',
        options: ['`when=datetime.now` (without the brackets)', 'Default to `None` and call `datetime.now()` inside the body', 'Make `when` a global variable'],
        answer: 1,
        explanation: 'The body runs on every call, so anything that must be fresh per call goes there. `None` means “not provided”.',
      },
    },
    { caption: 'The same fix as before: default to `None`, and compute the value inside the body, which runs on every call.' },
    { caption: 'One rule covers both bugs: if something must be **new for each call**, such as a fresh list or the current time, create it **inside** the function, not in the `def` line.' },
    { caption: 'The interview answer, in two sentences: when defaults are evaluated, and the `None` fix.', duration: 9000 },
  ],
  Scene,
});

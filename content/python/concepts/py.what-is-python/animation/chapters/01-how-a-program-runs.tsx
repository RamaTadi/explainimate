'use client';
import { Arrow, Box, CodeBlock, Label, SceneTitle, defineChapter, useLessonClock } from '@/lesson';

const CODE = `name = "Asha"
print("Hi,", name)
print(2 + 3)`;

function Scene() {
  const c = useLessonClock();
  const line = c.pick({ 0: 0, 2: 1, 3: 2, 4: 3 });
  return (
    <>
      <SceneTitle sub="source file in, results out">How a Python program runs</SceneTitle>
      <CodeBlock x={50} y={170} w={410} code={CODE} title="hello.py" highlight={line ? [line] : []} cursor={line || undefined} focus={line > 0} />
      <Label x={255} y={370} size="sm" tone="muted">
        your source code
      </Label>
      <Arrow from={[470, 260]} to={[545, 260]} show={c.at(1)} trim={[0, 6]} />
      <Box x={680} y={260} w={240} h={110} label="Interpreter" sub="reads one line at a time" tone="accent" fill="soft" glow={c.at(1) && !c.at(5)} show={c.at(1)} />
      <Arrow from={[680, 320]} to={[680, 440]} show={c.at(3)} trim={[0, 6]} />
      <Box x={500} y={590} w={820} h={200} tag="Output" label="" tone="muted" fill="soft" show={c.at(3)} />
      <Label x={130} y={560} size="lg" mono anchor="start" show={c.at(3)}>
        Hi, Asha
      </Label>
      <Label x={130} y={620} size="lg" mono anchor="start" show={c.at(4)}>
        5
      </Label>
      <Label x={500} y={720} size="sm" tone="muted" show={c.at(5)}>
        No separate compile step: run the file, get results.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'How a Python program runs',
  steps: [
    { caption: 'This is a **source file**: three lines of Python written as plain text. On its own it does nothing — a computer cannot follow it directly.' },
    { caption: 'A program called the **interpreter** reads the file and carries out the instructions. It starts at the top.' },
    { caption: 'Line 1: the interpreter stores the text `"Asha"` under the name `name`. Nothing appears on screen yet.' },
    { caption: 'Line 2: it shows a message. `print` writes to the **output**, so `Hi, Asha` appears.' },
    {
      caption: 'Line 3: it works out `2 + 3` and prints the answer, `5`. Then the file ends and the program is done.',
      checkpoint: {
        prompt: 'A program has 5 lines and line 3 has a mistake. What happens?',
        options: ['Nothing runs at all', 'Lines 1–2 run, then it stops at line 3 with an error', 'Lines 1–5 all run and the mistake is ignored'],
        answer: 1,
        explanation: 'The interpreter works line by line, so the lines before the mistake have already run. It stops at the first bad line and names it in the error.',
      },
    },
    { caption: 'That is why Python is called an **interpreted language**: you run the file and the interpreter does the translating and running as it goes, top to bottom, with no separate compile step.' },
  ],
  Scene,
});

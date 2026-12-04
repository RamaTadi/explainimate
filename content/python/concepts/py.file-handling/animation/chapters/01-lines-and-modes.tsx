'use client';
import { Arrow, Box, CodeBlock, Label, SceneTitle, codeLineY, defineChapter, useLessonClock } from '@/lesson';
import type { Tone } from '@/lesson';

const READ = `with open("notes.txt", encoding="utf-8") as f:
    for line in f:
        print(line.strip())`;

const LINES = ['milk\\n', 'eggs\\n', 'bread\\n'];

interface ModeView {
  code: string;
  after: string[];
  tone: Tone;
  note: string;
}

const MODES: Record<number, ModeView> = {
  5: { code: 'open("notes.txt", "r")\n# reading only', after: LINES, tone: 'info', note: 'r: reads; a missing file raises FileNotFoundError' },
  6: { code: 'with open("notes.txt", "w") as f:\n    f.write("tea\\n")', after: ['tea\\n'], tone: 'danger', note: 'w: the file is EMPTIED first, then written' },
  7: { code: 'with open("notes.txt", "a") as f:\n    f.write("tea\\n")', after: [...LINES, 'tea\\n'], tone: 'success', note: 'a: old content kept; writes go to the end' },
};

const FILE_X = 800;
const lineY = (i: number) => 345 + i * 46;

function Scene() {
  const c = useLessonClock();
  const read = c.during(0, 4);
  const modes = c.during(5, 7);
  const current = c.pick<number>({ 0: -1, 2: 0, 3: 2, 4: -1 });
  const printed = c.pick<string[]>({ 0: [], 3: ['milk', 'eggs', 'bread'] });
  const m = modes ? c.pick(MODES) : null;
  return (
    <>
      <SceneTitle sub="a file object hands out lines; the mode decides what happens to old content">Reading and writing files</SceneTitle>

      {/* ---- reading ---- */}
      <CodeBlock x={30} y={135} w={750} lineH={40} code={READ} show={read} highlight={c.pick({ 0: [], 1: [1], 2: [2], 3: [2, 3], 4: [1] })} focus={c.during(1, 3)} />
      <Box x={FILE_X} y={390} w={300} h={190} tag="notes.txt, on disk" tone="faint" fill="surface" show={read} />
      {LINES.map((ln, i) => (
        <Label key={ln} x={680} y={lineY(i)} anchor="start" size="sm" mono tone={current === i ? 'accent' : 'ink'} weight={current === i ? 680 : 500} show={read}>
          {ln}
        </Label>
      ))}
      <Arrow from={[375, 390]} to={[645, 390]} tone="accent" show={read && c.at(1)} />
      <Box x={220} y={390} w={300} h={64} label="file object f" sub={'mode "r": read'} tone="accent" fill="soft" show={read && c.at(1)} />

      <Box x={220} y={510} w={300} h={64} label={current >= 0 ? `line = "${LINES[current] ?? ''}"` : 'line'} mono labelSize="sm" tone="accent" glow={c.during(2, 2)} show={read && c.during(2, 3)} />
      <Box x={FILE_X} y={610} w={300} h={150} tag="output" tone="faint" fill="surface" show={read && c.at(3)} />
      {printed.map((p, i) => (
        <Label key={p} x={680} y={570 + i * 40} anchor="start" size="sm" mono show={read && c.at(3)}>
          {p}
        </Label>
      ))}
      <Label x={220} y={600} size="sm" tone="muted" wrap={380} show={c.during(3, 3)}>
        one line at a time; strip() removes the \n
      </Label>
      <Label x={330} y={700} size="sm" weight={620} tone="success" wrap={560} show={c.during(4, 4)}>
        the block ends: with closes the file automatically
      </Label>

      {/* ---- modes ---- */}
      <CodeBlock x={180} y={140} w={640} lineH={40} code={m ? m.code : ''} show={modes} highlight={[1]} highlightTone={m ? m.tone : 'accent'} />
      <Label x={250} y={300} size="sm" weight={620} tone="muted" show={modes}>
        notes.txt before
      </Label>
      <Label x={750} y={300} size="sm" weight={620} tone="muted" show={modes}>
        notes.txt after
      </Label>
      <Box x={250} y={430} w={300} h={220} tone="faint" fill="surface" show={modes} />
      {LINES.map((ln, i) => (
        <Label key={`b-${ln}`} x={130} y={360 + i * 46} anchor="start" size="sm" mono show={modes}>
          {ln}
        </Label>
      ))}
      <Arrow from={[420, 430]} to={[580, 430]} tone={m ? m.tone : 'accent'} show={modes} />
      <Box x={750} y={430} w={300} h={220} tone={m ? m.tone : 'faint'} fill="surface" glow={c.during(6, 6)} show={modes} />
      {(m ? m.after : []).map((ln, i) => (
        <Label key={`a-${i}-${ln}`} x={630} y={360 + i * 46} anchor="start" size="sm" mono tone={ln === 'tea\\n' ? (m ? m.tone : 'ink') : 'ink'} show={modes}>
          {ln}
        </Label>
      ))}
      <Label x={500} y={600} size="sm" weight={620} tone={m ? m.tone : 'accent'} wrap={900} show={modes}>
        {m ? m.note : ''}
      </Label>
      <Label x={500} y={660} size="sm" tone="muted" wrap={900} show={c.during(7, 7)}>
        write() never adds a newline for you
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Lines in, and the three modes',
  steps: [
    { caption: 'A file sits on disk: `notes.txt`, three lines. Each line ends in an invisible **newline character**, written `\\n`.' },
    { caption: '`open("notes.txt")` gives back a **file object**, named `f` here: your program\'s connection to the file. With no mode given, it opens for **reading**.' },
    {
      caption: '`for line in f` hands out **one line at a time**. On the first pass, `line` is `"milk\\n"`, newline included.',
      checkpoint: {
        prompt: 'What is `line` on the first pass of `for line in f`?',
        options: ['"milk"', '"milk\\n"', 'the whole file as one string'],
        answer: 1,
        explanation: 'The loop yields one line at a time, and each line keeps the newline character that ended it.',
      },
    },
    { caption: 'The loop moves on: `"eggs\\n"`, then `"bread\\n"`. `strip()` removes the newline before printing. Only one line is held at a time, so even a huge file is fine.' },
    { caption: 'When the `with` block ends, the file is **closed automatically**, even if an error happened inside. That is the usual way to open a file.' },
    { caption: 'The second argument is the **mode**. `"r"`, the default, only reads, and leaves the file as it was. If the file does not exist, `open` raises `FileNotFoundError`.' },
    {
      caption: '`"w"` opens for writing and **empties the file first**. After writing `"tea\\n"`, milk, eggs and bread are gone.',
      duration: 8000,
      checkpoint: {
        prompt: 'notes.txt holds milk, eggs, bread. You open it with "w" and write "tea\\n". What does it contain now?',
        options: ['milk, eggs, bread, tea', 'only tea', 'tea, milk, eggs, bread'],
        answer: 1,
        explanation: 'Mode "w" erases the existing content as soon as the file is opened; only what you write afterwards remains.',
      },
    },
    { caption: '`"a"` **appends**: the old lines stay and every write goes to the end. Both `"w"` and `"a"` create the file if it is missing. And `write()` never adds a newline for you.' },
  ],
  Scene,
});

'use client';
import { Arrow, Cells, CodeBlock, Label, SceneTitle, defineChapter, useLessonClock } from '@/lesson';

const LETTERS = ['a', 'b', 'c', 'd'];
const ROW_Y = [345, 415, 485, 555];
const LEFT_X = 70;
const CELL = 52;
const GAP = 6;

function Scene() {
  const c = useLessonClock();
  // step 1..4 builds rows 1..4 on the += side
  const built = Math.min(Math.max(c.pick({ 0: 0, 1: 1, 2: 2, 3: 3, 4: 4 }), 0), 4);
  const copied = [1, 3, 6, 10][built - 1] ?? 0;
  const scale = c.at(6);
  return (
    <>
      <SceneTitle sub={'build "abcd" from four pieces'}>+= in a loop vs join</SceneTitle>

      <CodeBlock x={40} y={130} w={430} code={'s = ""\nfor p in parts:\n    s += p'} highlight={c.during(1, 4) ? [3] : []} lineNumbers={false} show={!scale} />
      <CodeBlock x={530} y={130} w={430} code={'s = "".join(parts)'} highlight={c.during(5, 5) ? [1] : []} lineNumbers={false} show={!scale} />

      {LETTERS.map((_, r) => (
        <Cells
          key={r}
          values={LETTERS.slice(0, r + 1)}
          x={LEFT_X}
          y={ROW_Y[r] ?? 0}
          cell={CELL}
          gap={GAP}
          indices={false}
          highlight={{ [r]: 'accent' }}
          dim={r < built - 1 ? LETTERS.slice(0, r + 1).map((_, i) => i) : []}
          show={built > r && !scale}
        />
      ))}
      {LETTERS.map((_, r) => (
        <Label key={`n${r}`} x={380} y={ROW_Y[r] ?? 0} size="sm" tone={r === built - 1 ? 'accent' : 'faint'} show={built > r && !scale}>
          {`copies ${r + 1}`}
        </Label>
      ))}
      <Label x={255} y={640} size="md" weight={620} tone="danger" show={c.during(4, 5)}>
        {`total copied: ${copied}`}
      </Label>

      <Cells values={LETTERS} x={620} y={370} cell={CELL} gap={GAP} indices={false} label="parts" show={c.at(5) && !scale} />
      <Arrow from={[730, 410]} to={[730, 500]} trim={0} label="one pass" show={c.at(5) && !scale} />
      <Cells values={LETTERS} keys={['j0', 'j1', 'j2', 'j3']} x={620} y={555} cell={CELL} gap={GAP} indices={false} highlight={{ 0: 'success', 1: 'success', 2: 'success', 3: 'success' }} show={c.at(5) && !scale} />
      <Label x={735} y={640} size="md" weight={620} tone="success" show={c.during(5, 5)}>
        total copied: 4
      </Label>

      <Label x={500} y={230} size="md" weight={620} show={scale}>
        Building from 1,000 pieces
      </Label>
      <Label x={280} y={330} size="md" mono show={scale}>
        s += p
      </Label>
      <Label x={720} y={330} size="md" mono show={scale}>
        "".join(parts)
      </Label>
      <Label x={280} y={420} size="lg" weight={620} tone="danger" show={scale}>
        ~500,000 copies
      </Label>
      <Label x={720} y={420} size="lg" weight={620} tone="success" show={scale}>
        ~1,000 copies
      </Label>
      <Label x={280} y={490} size="sm" tone="muted" wrap={380} show={scale}>
        double the pieces → about 4× the work
      </Label>
      <Label x={720} y={490} size="sm" tone="muted" wrap={380} show={scale}>
        double the pieces → about 2× the work
      </Label>
      <Label x={500} y={620} size="md" weight={620} tone="success" wrap={860} show={c.at(7)}>
        Loop? Collect pieces in a list, then join once.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Copy everything, or copy once',
  steps: [
    { caption: 'Two ways to build `"abcd"` from four pieces: add them one by one with `+=` in a loop, or hand them all to `"".join(parts)`. Both give the same string. Watch the **work** each one does.' },
    { caption: 'First lap: `s += "a"`. Python makes a string holding `a`: one character copied.' },
    { caption: 'Strings are **immutable**: they can never change. So `s += "b"` cannot add to the old string. Python builds a **new** string, copies the old `a` into it, then adds `b`. The old string is thrown away.', duration: 7500 },
    { caption: 'Third lap: a new string again. Copy `a`, `b`, then add `c`: three characters.' },
    {
      caption: 'Last lap: copy `a`, `b`, `c` again and add `d`. In total 1 + 2 + 3 + 4 = **10** characters copied for a 4-letter result. The old characters are recopied every lap.',
      notes: 'Python sometimes performs += on a string in place when nothing else refers to it, but the language does not guarantee this, so the lesson teaches the guaranteed behaviour.',
    },
    {
      caption: '`join` does it differently. It first looks at **all** the pieces, works out the total length, makes one string of that size, and copies each piece into it **once**: 4 copies.',
      duration: 7000,
      checkpoint: {
        prompt: 'Now build from 1,000 pieces. Which grows faster as you add more pieces?',
        options: ['The += loop', 'join', 'They grow the same way'],
        answer: 0,
        explanation: 'The += loop recopies everything built so far on every lap: 1 + 2 + … + 1,000 is about half a million copies. join copies each piece once.',
      },
    },
    { caption: 'With 1,000 pieces the `+=` loop copies roughly **half a million** characters, `join` about a thousand. The loop is **quadratic**: double the pieces and its work roughly quadruples. `join` is **linear**: double the pieces, double the work.', duration: 8500 },
    { caption: 'Rule of thumb: a few `+` on short strings is fine. Building inside a loop? Append the pieces to a list and `join` once at the end.' },
  ],
  Scene,
});

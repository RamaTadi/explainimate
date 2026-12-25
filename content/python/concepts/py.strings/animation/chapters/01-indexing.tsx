'use client';
import { Arrow, Box, Cells, Label, Pointer, SceneTitle, cellX, defineChapter, useLessonClock } from '@/lesson';

const WORD = ['p', 'y', 't', 'h', 'o', 'n'];
const NEW = ['P', 'y', 't', 'h', 'o', 'n'];
const X = 230;
const CELL = 80;
const GAP = 10;
const cx = (i: number) => cellX(X, i, CELL, GAP);

function Scene() {
  const c = useLessonClock();
  const ptr = c.pick<number | null>({ 0: null, 2: 0, 3: 5, 4: null, 5: 5, 6: null });
  const rebuilt = c.at(9);
  return (
    <>
      <SceneTitle sub="a row of characters, counted from 0">Strings and indexing</SceneTitle>
      <Label x={500} y={170} size="md" mono show={c.at(1)}>
        {rebuilt ? 'word = "Python"' : 'word = "python"'}
      </Label>

      <Cells values={WORD} x={X} y={300} cell={CELL} gap={GAP} highlight={ptr !== null ? { [ptr]: 'accent' } : c.during(7, 8) ? { 0: 'danger' } : {}} show={c.at(1) && !rebuilt} />
      <Cells values={NEW} keys={['P0', 'y', 't', 'h', 'o', 'n']} x={X} y={300} cell={CELL} gap={GAP} highlight={{ 0: 'success' }} show={rebuilt} />

      {WORD.map((_, i) => (
        <Label key={i} x={cx(i)} y={236} size="xs" mono tone="info" show={c.at(5) && !rebuilt}>
          {String(i - WORD.length)}
        </Label>
      ))}
      <Label x={X - 20} y={355} size="xs" tone="faint" anchor="end" show={c.at(2) && !rebuilt}>
        index
      </Label>
      <Label x={X - 20} y={236} size="xs" tone="info" anchor="end" show={c.at(5) && !rebuilt}>
        negative
      </Label>

      <Pointer x={cx(ptr ?? 0)} y={380} label={c.pick({ 0: '', 2: 'word[0] → "p"', 3: 'word[5] → "n"', 5: 'word[-1] → "n"' })} show={ptr !== null} />
      <Label x={500} y={490} size="sm" tone="muted" wrap={820} show={c.during(3, 3)}>
        len(word) is 6, so the last index is 5
      </Label>
      <Box x={500} y={560} w={720} h={74} label="word[6] → IndexError: string index out of range" mono labelSize="sm" tone="danger" fill="soft" show={c.during(4, 4)} />
      <Label x={500} y={490} size="sm" tone="info" wrap={820} show={c.during(6, 6)}>
        word[0] and word[-6] are the same character
      </Label>

      <Arrow from={[cx(0), 540]} to={[cx(0), 345]} tone="danger" label='word[0] = "P"' labelOffset={-90} show={c.during(7, 8)} trim={[0, 6]} />
      <Box x={500} y={620} w={820} h={74} label="TypeError: 'str' object does not support item assignment" mono labelSize="sm" tone="danger" fill="soft" glow show={c.during(8, 8)} />
      <Label x={500} y={480} size="sm" tone="success" wrap={820} show={rebuilt}>
        word = "P" + word[1:] builds a NEW string; the name now points at it
      </Label>
      <Label x={500} y={690} size="md" tone="success" weight={620} wrap={860} show={c.at(10)}>
        Index from 0; -1 is the last. Strings never change: build a new one.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Characters in numbered slots',
  steps: [
    { caption: 'A **string** (`str`) is text: a sequence of characters in order, written inside quotes.' },
    { caption: 'Picture `"python"` as a row of six slots, one character in each.' },
    { caption: 'Every slot has a position number, its **index**. Counting starts at **0**, so `word[0]` is the first character, `"p"`.' },
    { caption: '`len(word)` is 6, so the last index is **5**: always one less than the length. `word[5]` is `"n"`.' },
    { caption: 'Ask for `word[6]` and there is no slot there. Python stops with an **IndexError**: "no character at that position".' },
    { caption: '**Negative indexes** count from the end: `-1` is the last character, `-2` the one before. `word[-1]` is `"n"` without needing the length.' },
    { caption: 'So every character has two addresses. `word[0]` and `word[-6]` both name the `"p"`.' },
    { caption: 'Now try to change the first letter in place: `word[0] = "P"`.' },
    { caption: 'It fails with a **TypeError**. Strings are **immutable**: once made, a string can never be changed. That makes them safe to share between parts of a program.',
      checkpoint: {
        prompt: 'What does `word[0] = "P"` do?',
        options: ['word becomes "Python"', 'It raises a TypeError', 'It adds "P" in front: "Ppython"'],
        answer: 1,
        explanation: 'Strings are immutable: once made, they never change. Assigning to one character is not allowed, so Python raises a TypeError.',
      },
    },
    { caption: 'To get `"Python"` you build a **new** string, `"P" + word[1:]` (`word[1:]` means "from index 1 to the end"), and point the name at it.', duration: 6500 },
    { caption: 'Remember: index from 0, the last index is `len - 1`, `-1` counts from the end, and strings cannot be changed in place.' },
  ],
  Scene,
});

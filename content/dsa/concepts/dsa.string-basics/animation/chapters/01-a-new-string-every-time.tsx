'use client';
import { Arrow, Box, Cells, Label, Pointer, SceneTitle, cellX, defineChapter, useLessonClock } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   names (s, t) ink · string objects muted outline · the character being read info
 *   a failed in-place change danger · the newly built string accent · copy cost warning
 */

const SX = 330; // left edge of the string cells
const OLD_Y = 300;
const NEW_Y = 500;
const CELL = 80;
const GAP = 6;
const NAME_X = 150;

const OPS: Record<number, string> = {
  0: 's = "cat"',
  1: 's[0]   s[-1]   len(s)',
  2: 's[0] = "b"',
  3: 't = s',
  4: 's = "b" + s[1:]',
  5: 's = "b" + s[1:]',
  6: 's += "!"   s.upper()   s.replace(...)',
  7: '',
};

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const op = c.pick(OPS);
  const newObj = s >= 4 && s <= 6;
  const sOnNew = s >= 5 && s <= 6;
  const summary = s >= 7;

  const oldHl: Record<number, 'info' | 'danger'> = {};
  if (s === 1) {
    oldHl[0] = 'info';
    oldHl[2] = 'info';
  }
  if (s === 2) oldHl[0] = 'danger';

  return (
    <>
      <SceneTitle sub="read any character in O(1); never change one in place">Strings are immutable</SceneTitle>

      {!summary && (
        <>
          <Label x={60} y={175} anchor="start" size="md" mono weight={650} tone="accent" show={op !== ''}>
            {op}
          </Label>

          {/* names */}
          <Box x={NAME_X} y={OLD_Y} w={80} h={64} label="s" mono tag="name" tone="ink" show={!sOnNew} />
          <Box x={NAME_X} y={NEW_Y} w={80} h={64} label="s" mono tag="name" tone="accent" show={sOnNew} />
          <Box x={NAME_X} y={OLD_Y + 100} w={80} h={64} label="t" mono tag="name" tone="ink" show={s >= 3 && s <= 6} />

          <Arrow from={[NAME_X + 40, OLD_Y]} to={[SX - 8, OLD_Y]} show={!sOnNew} />
          <Arrow from={[NAME_X + 40, NEW_Y]} to={[SX - 8, NEW_Y]} tone="accent" show={sOnNew} delay={0.3} />
          <Arrow from={[NAME_X + 40, OLD_Y + 100]} to={[SX - 8, OLD_Y + 20]} show={s >= 3 && s <= 6} />

          {/* the original string object */}
          <Cells values={['c', 'a', 't']} keys={['c', 'a', 't']} x={SX} y={OLD_Y} cell={CELL} gap={GAP} highlight={oldHl} label='string object "cat"' />
          <Pointer x={cellX(SX, 0, CELL, GAP)} y={OLD_Y + 62} dir="up" label="s[0] = 'c'" tone="info" length={34} show={s === 1} />
          <Pointer x={cellX(SX, 2, CELL, GAP)} y={OLD_Y + 62} dir="up" label="s[-1] = 't'" tone="info" length={34} show={s === 1} />
          <Label x={640} y={OLD_Y} anchor="start" size="sm" tone="info" show={s === 1} delay={0.6}>
            len(s) = 3, each read O(1)
          </Label>

          <Label x={600} y={OLD_Y} anchor="start" size="sm" mono tone="danger" wrap={380} show={s === 2} delay={0.4}>
            {"TypeError: 'str' object does not support item assignment"}
          </Label>

          {/* the new string, built by copying */}
          <Cells values={['b', 'a', 't']} keys={['nb', 'na', 'nt']} x={SX} y={NEW_Y} cell={CELL} gap={GAP} label='NEW string object "bat"' highlight={{ 0: 'accent', 1: 'warning', 2: 'warning' }} show={newObj} delay={0.2} stagger={0.35} />
          <Label x={620} y={NEW_Y} anchor="start" size="sm" tone="warning" wrap={360} show={s === 4} delay={1.4}>
            characters copied into a fresh string: O(n)
          </Label>
          <Label x={620} y={OLD_Y} anchor="start" size="sm" tone="muted" wrap={360} show={s === 5} delay={0.8}>
            "cat" is untouched: print(t) still shows cat
          </Label>
          <Label x={60} y={660} anchor="start" size="sm" tone="warning" wrap={880} show={s === 6}>
            each of these returns a new string and copies characters: O(n)
          </Label>
        </>
      )}

      {summary && (
        <>
          <Label x={500} y={220} size="lg" weight={650}>
            Why immutable?
          </Label>
          <Box x={270} y={360} w={400} h={130} tone="success" fill="soft" label="safe to share" labelSize="md" sub="no name can change it under another" />
          <Box x={730} y={360} w={400} h={130} tone="success" fill="soft" label="safe as a key" labelSize="md" sub="its hash never changes" />
          <Box x={500} y={545} w={860} h={110} tone="warning" fill="soft" label="the price: every change copies, O(n)" labelSize="md" sub="s += c in a loop adds up to O(n²): see building strings" />
        </>
      )}
    </>
  );
}

export default defineChapter({
  title: 'A new string every time',
  steps: [
    { caption: 'A **string** is a sequence of characters stored side by side, like an array. The name `s` refers to a string object holding `c`, `a`, `t` at indices 0, 1, 2.', duration: 8500 },
    { caption: 'Reading is cheap. `s[0]` jumps straight to index 0, `s[-1]` reads the last character and `len(s)` is known. Each is **O(1)**, exactly like an array.', duration: 8500 },
    { caption: 'Now try to change the first letter: `s[0] = "b"`. Python refuses with a `TypeError`. Strings are **immutable**: once created, they can never change.', duration: 8500 },
    { caption: 'Let a second name `t` refer to the same string. Both names point at one object.', duration: 6000 },
    {
      caption: 'To get "bat" we write `s = "b" + s[1:]`. This builds a **new** string and copies the characters into it: O(n) work.',
      checkpoint: {
        prompt: 'After s = "b" + s[1:], what does print(t) show?',
        options: ['bat: the string was edited in place', 'cat: a new string was built, the old one is untouched'],
        answer: 1,
        explanation: 'Strings never change. The + builds a fresh string "bat" and only the name s moves to it; t still refers to the original "cat".',
      },
      duration: 8000,
    },
    { caption: 'Only the name `s` moves to the new string. The old "cat" is untouched, so `t` still prints `cat`. Nothing was modified; something new was made.', duration: 8500 },
    { caption: 'Every string "change" works this way: `+`, `upper()`, `replace()` each return a new string and copy characters, costing **O(n)**.', duration: 8000 },
    { caption: 'Why design strings like this? Nobody can change one under you, so they are safe to share and safe as hash-map keys. The price: repeated `s += c` in a loop copies again and again, O(n²).', duration: 10000 },
    { caption: 'Interview answer: a string is an array of characters, so indexing is O(1). Strings are immutable in Python and Java: every change builds a new string in O(n) and rebinds the name, which makes them safe to share and to use as keys.', duration: 11000 },
  ],
  Scene,
});

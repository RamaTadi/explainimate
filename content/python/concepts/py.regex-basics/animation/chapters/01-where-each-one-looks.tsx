'use client';
import { Box, Cells, Label, Pointer, SceneTitle, Table, cellX, defineChapter, useLessonClock } from '@/lesson';
import type { Tone } from '@/lesson';

const TEXT = 'order 66 shipped to 221B'.split('');
const X = 56;
const CELL = 34;
const GAP = 3;
const cx = (i: number) => cellX(X, i, CELL, GAP);
const range = (a: number, b: number) => Array.from({ length: b - a }, (_, i) => a + i);

function Scene() {
  const c = useLessonClock();
  const hl: Record<number, Tone> = c.pick<Record<number, Tone>>({
    0: {},
    2: { 0: 'danger' },
    3: Object.fromEntries(range(6, 8).map((i) => [i, 'accent'])),
    4: Object.fromEntries([...range(6, 8), ...range(20, 23)].map((i) => [i, 'accent'])),
    5: {},
  });
  const ptr = c.pick<number | null>({ 0: null, 2: 0, 3: 6, 4: 20, 5: null });
  const fn = c.pick({ 0: '', 2: 're.match(r"\\d+", text)', 3: 're.search(r"\\d+", text)', 4: 're.findall(r"\\d+", text)', 5: '' });
  const out = c.pick({ 0: '', 2: '→ None', 3: "→ match '66'", 4: "→ ['66', '221']", 5: '' });
  const outTone = c.during(2, 2) ? 'danger' : 'success';
  return (
    <>
      <SceneTitle sub="a pattern that describes text">Regular expressions</SceneTitle>
      <Label x={500} y={175} size="sm" mono tone="muted" show={c.during(0, 4)}>
        text = "order 66 shipped to 221B"
      </Label>
      <Cells values={TEXT} x={X} y={255} cell={CELL} gap={GAP} indices={false} highlight={hl} show={c.during(0, 4)} />
      {ptr !== null && <Pointer x={cx(ptr)} y={300} dir="up" label={`pos ${ptr}`} tone={c.during(2, 2) ? 'danger' : 'accent'} />}

      {/* the pattern, broken into parts */}
      <Box x={380} y={460} w={130} h={80} mono labelSize="lg" label="\d" tone="accent" fill="soft" show={c.during(1, 1)} />
      <Box x={560} y={460} w={130} h={80} mono labelSize="lg" label="+" tone="info" fill="soft" show={c.during(1, 1)} />
      <Label x={380} y={545} size="sm" tone="accent" show={c.during(1, 1)}>
        any digit
      </Label>
      <Label x={560} y={545} size="sm" tone="info" wrap={240} show={c.during(1, 1)}>
        one or more of it
      </Label>
      <Label x={500} y={630} size="sm" tone="muted" wrap={820} show={c.during(1, 1)}>
        r"..." is a raw string: the backslash reaches re unchanged
      </Label>

      <Label x={500} y={440} size="md" mono weight={620} show={c.during(2, 4)}>
        {fn}
      </Label>
      <Label x={500} y={510} size="md" mono weight={620} tone={outTone} show={c.during(2, 4)}>
        {out}
      </Label>
      <Label x={500} y={600} size="sm" tone="muted" wrap={820} show={c.during(2, 2)}>
        match only tries position 0: "o" is not a digit
      </Label>
      <Label x={500} y={600} size="sm" tone="muted" wrap={820} show={c.during(3, 3)}>
        search slides along and stops at the FIRST fit
      </Label>
      <Label x={500} y={600} size="sm" tone="muted" wrap={820} show={c.during(4, 4)}>
        findall keeps going to the end; "B" is not a digit, so 221 stops there
      </Label>

      <Table
        columns={['function', 'looks', 'returns here']}
        rows={[
          ['re.match', 'start only', 'None'],
          ['re.search', 'first anywhere', "match '66'"],
          ['re.findall', 'everywhere', "['66', '221']"],
        ]}
        x={110}
        y={230}
        colW={[230, 260, 290]}
        rowH={70}
        show={c.at(5)}
      />
      <Label x={500} y={600} size="md" weight={620} tone="success" wrap={860} show={c.at(6)}>
        match = start only · search = first · findall = all
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Where each one looks',
  steps: [
    { caption: 'You want the numbers out of `"order 66 shipped to 221B"`. `split` or `find` need to know the exact text. A **regular expression** (regex) instead describes the *shape* of what you want.' },
    { caption: 'The pattern `\\d+`: `\\d` means "any digit", and `+` means "one or more of the thing before me". Together: one or more digits in a row. The `r` in `r"\\d+"` makes a **raw string**, so the backslash is kept as typed.', duration: 8000 },
    {
      caption: '`re.match` tries the pattern **only at the start** of the text. Position 0 holds `o`, which is not a digit, so it gives up and returns `None`.',
      checkpoint: {
        prompt: 'What does re.match(r"\\d+", text) return for "order 66 shipped to 221B"?',
        options: ["'66'", 'None', "['66', '221']"],
        answer: 1,
        explanation: 're.match only checks the very start of the string. The text starts with "o", which is not a digit, so there is no match: None.',
      },
    },
    { caption: '`re.search` tries position 0, then 1, then 2 … and stops at the **first** place the pattern fits: position 6, `66`. It returns a **match object**; `.group()` on it gives the text `"66"`.', duration: 7500 },
    { caption: '`re.findall` keeps going to the end and returns a **list of every** match: `[\'66\', \'221\']`. The second match stops at `B` because `B` is not a digit.' },
    { caption: 'So the classic interview question is about **where** each one looks: `match` only at the start, `search` the first match anywhere, `findall` all of them as a list.', duration: 7000 },
    { caption: 'Use plain string methods for fixed text. Use a regex when the shape matters, and always check for `None` before calling `.group()`.' },
  ],
  Scene,
});

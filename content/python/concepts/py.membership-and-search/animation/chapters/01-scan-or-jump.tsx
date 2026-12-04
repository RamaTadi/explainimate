'use client';
import { Cells, Label, Pointer, SceneTitle, Table, cellX, defineChapter, useLessonClock } from '@/lesson';
import type { Tone } from '@/lesson';

const NUMS = [4, 8, 15, 16, 23, 42, 15];
const LX = 120;
const LY = 290;
const CELL = 80;
const GAP = 10;
// illustrative hash spots for the set
const BUCKETS: (number | null)[] = [null, 42, null, 23, 8, null, 4, 15, 16, null];
const BX = 115;
const BY = 540;
const BCELL = 70;
const BGAP = 8;

interface Frame {
  code: string;
  checked: number[];
  hit?: number;
  ptr?: number;
  result?: string;
  tone?: Tone;
  note?: string;
}

const FRAMES: Record<number, Frame> = {
  0: { code: 'nums = [4, 8, 15, 16, 23, 42, 15]', checked: [] },
  1: { code: '23 in nums', checked: [0, 1, 2], ptr: 2, note: 'is 23 == 4? no.  == 8? no.  == 15? no…' },
  2: { code: '23 in nums', checked: [0, 1, 2, 3], hit: 4, ptr: 4, result: 'True', tone: 'success', note: '5 comparisons to find it' },
  3: { code: '99 in nums', checked: [0, 1, 2, 3, 4, 5, 6], ptr: 6, result: 'False', tone: 'danger', note: 'missing: every item had to be checked' },
  4: { code: '99 in s', checked: [] },
  6: { code: 'nums.index(15)', checked: [0, 1], hit: 2, ptr: 2, result: '2', tone: 'success', note: 'first match only; nums.count(15) → 2' },
  7: { code: 'nums.index(99)', checked: [0, 1, 2, 3, 4, 5, 6], result: 'ValueError', tone: 'danger', note: 'missing → error. Check with in first, or catch it' },
};

function Scene() {
  const c = useLessonClock();
  const f = c.pick(FRAMES);
  const main = c.during(0, 7);
  const setView = c.during(4, 5);
  const hl: Record<number, Tone> = {};
  f.checked.forEach((i) => (hl[i] = 'faint'));
  if (f.hit !== undefined) hl[f.hit] = 'success';
  if (c.during(3, 3) || c.during(7, 7)) f.checked.forEach((i) => (hl[i] = 'danger'));
  return (
    <>
      <SceneTitle sub="is it there, where, how many?">in, index and count</SceneTitle>
      <Label x={500} y={170} size="md" mono weight={620} tone="accent" show={main}>
        {f.code}
      </Label>
      <Cells values={NUMS} x={LX} y={LY} cell={CELL} gap={GAP} highlight={setView ? {} : hl} dim={setView ? [0, 1, 2, 3, 4, 5, 6] : []} label="nums (a list)" show={main} />
      <Pointer x={cellX(LX, f.ptr ?? 0, CELL, GAP)} y={LY + CELL / 2 + 36} label="check" tone={f.result ? f.tone : 'accent'} show={main && !setView && f.ptr !== undefined} />
      <Label x={860} y={LY + 4} size="lg" mono weight={680} tone={f.tone ?? 'ink'} anchor="start" show={main && !setView && !!f.result}>
        {f.result ?? ''}
      </Label>
      <Label x={500} y={470} size="sm" tone={c.during(3, 3) || c.during(7, 7) ? 'danger' : 'muted'} wrap={860} show={main && !setView && !!f.note}>
        {f.note ?? ''}
      </Label>

      {/* the set */}
      <Cells values={BUCKETS} x={BX} y={BY} cell={BCELL} gap={BGAP} indices={false} highlight={c.during(5, 5) ? { 8: 'accent' } : {}} label="s = set(nums): items filed by hash (spots illustrative)" show={setView} />
      <Label x={500} y={420} size="md" mono tone="muted" show={c.during(5, 5)}>
        {'hash(99) → one spot'}
      </Label>
      <Pointer x={cellX(BX, 8, BCELL, BGAP)} y={BY + BCELL / 2 + 8} label="1 check: empty → False" tone="success" show={c.during(5, 5)} />

      <Table
        columns={['you ask', 'write', 'if missing']}
        rows={[
          ['is it there?', 'x in c', 'False'],
          ['where (first)?', 'seq.index(x)', 'ValueError'],
          ['how many?', 'seq.count(x)', '0'],
        ]}
        x={90}
        y={200}
        colW={[260, 300, 260]}
        rowH={66}
        show={c.at(8)}
      />
      <Label x={500} y={520} size="sm" tone="muted" wrap={860} show={c.at(8)}>
        {'"ell" in "hello" → True (substring)     "a" in {"a": 1} → True (keys)'}
      </Label>
      <Label x={500} y={600} size="sm" weight={620} tone="accent" wrap={860} show={c.at(8)}>
        many lookups on a big collection? build a set once
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Scan or jump',
  steps: [
    { caption: 'Three questions about a collection: is it there (`in`), where is it (`.index()`), how many times (`.count()`)? Start with a list: `nums = [4, 8, 15, 16, 23, 42, 15]`.' },
    { caption: '`23 in nums`. A list has no idea where 23 might be, so Python compares 23 with each item from the left: 4? no. 8? no. 15? no.' },
    { caption: 'At position 4 it finds an equal item and answers `True`. That took five comparisons.' },
    { caption: '`99 in nums` is the worst case. To prove an item is **missing**, every item must be checked. A list ten times longer takes about ten times longer.', duration: 7500 },
    {
      caption: 'Now put the same numbers in a set. A set files each item at a spot chosen by its **hash**, a number computed from the value.',
      checkpoint: {
        prompt: 'How many items does `99 in s` need to look at?',
        options: ['All 6 items, like the list', 'About one: just the spot for 99\'s hash', 'Half of them'],
        answer: 1,
        explanation: 'The set computes hash(99), jumps to that one spot and checks only what is there. Nothing there means False.',
      },
    },
    { caption: 'The set computes `hash(99)`, jumps to that one spot, finds it empty and answers `False`. The time stays about the same however big the set grows. Dict keys work the same way.', duration: 8500 },
    { caption: '`nums.index(15)` scans the same way and returns the position of the **first** match: 2. The second 15 is never reached. `nums.count(15)` scans everything and returns 2.' },
    { caption: '`nums.index(99)` raises a `ValueError` because there is no position to return. Check with `in` first, or catch the error. `count` simply returns 0.' },
    { caption: '`in` works on strings (substrings) and dicts (keys) too. One check on a short list is fine; for many lookups against a big collection, build a set once.' },
  ],
  Scene,
});

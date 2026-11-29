'use client';
import { Callout, Cells, CodeBlock, Label, SceneTitle, Table, defineChapter, useLessonClock, type Tone } from '@/lesson';

const IX = { x: 300, y: 220, cell: 64, gap: 8 };
const TB = { x: 60, y: 330, rowH: 46, colW: [64, 150, 140, 140] as const };
const FREE = ['—', '—', '—'];
const HOLE = ['NULL', 'NULL', 'NULL'];

function Scene() {
  const c = useLessonClock();
  const indices = c.pick<(string | number | null)[]>({
    0: [null, null, null, null, 0, 2, null, 1],
    1: [null, null, null, null, 0, 2, null, null],
    3: [null, null, null, null, 0, 2, null, 'D'],
    6: [null, null, null, null, 0, 2, null, 3],
  });
  const deleted = c.at(1);
  const rows = [
    ['0', '100', '100', "'a'"],
    ['1', ...(deleted ? HOLE : ['7', '7', "'b'"])],
    ['2', '15', '15', "'c'"],
    ['3', ...(c.at(6) ? ['7', '7', "'z'"] : FREE)],
    ['4', ...FREE],
  ];
  const slotHl = c.pick<Record<number, Tone>>({
    0: { 7: 'accent' },
    1: { 7: 'danger' },
    3: { 7: 'warning' },
    4: { 7: 'warning', 4: 'muted', 5: 'success' },
    5: { 7: 'warning' },
    6: { 7: 'accent' },
    7: {},
  });
  const rowHl = c.pick<Record<number, Tone>>({ 0: { 1: 'accent' }, 1: { 1: 'danger' }, 3: { 1: 'warning' }, 4: { 2: 'success' }, 5: { 1: 'warning' }, 6: { 3: 'accent' }, 7: {} });
  const reveal = c.pick({ 0: 1, 2: 2, 6: 4 });
  const codeHl = c.pick<number[]>({ 0: [1], 2: [2], 6: [3, 4] });
  return (
    <>
      <SceneTitle sub="DKIX_DUMMY = −2: “something was here — keep probing”">Deleting: dummy slots</SceneTitle>

      <Cells x={IX.x} y={IX.y} cell={IX.cell} gap={IX.gap} values={indices} highlight={slotHl} label="indices" />
      <Label x={IX.x - 20} y={IX.y + IX.cell / 2 + 22} size="xs" tone="faint" anchor="end">
        slot
      </Label>
      <Table x={TB.x} y={TB.y} rowH={TB.rowH} colW={TB.colW} columns={['entry', 'hash', 'key', 'value']} rows={rows} dimRows={c.at(6) ? [4] : [3, 4]} highlightRows={rowHl} label="entries" />
      <CodeBlock x={580} y={330} w={380} code={"del d[7]\nd[15]     # 'c' ?\nd[7] = 'z'\nlist(d)  # [100, 15, 7]"} reveal={reveal} highlight={codeHl} />

      <Label x={770} y={590} size="sm" tone="danger" show={c.during(1, 1)} wrap={360}>
        What if delete simply wrote EMPTY?
      </Label>
      <Label x={770} y={590} size="sm" mono tone="danger" show={c.during(2, 2)}>
        15 → slot 7: EMPTY → stop
      </Label>
      <Label x={770} y={640} size="md" mono tone="danger" show={c.during(2, 2)}>
        KeyError: 15
      </Label>
      <Callout at={[770, 590]} width={380} tone="warning" show={c.during(3, 3)} text="D = DUMMY: the slot stays “occupied” for probing, but holds no key." />
      <Label x={770} y={590} size="sm" mono tone="success" show={c.during(4, 4)}>
        15 → 7 D → 4 ✗ → 5 ✓
      </Label>
      <Label x={770} y={640} size="sm" tone="muted" show={c.during(4, 4)}>
        found, entry 2
      </Label>
      <Label x={770} y={580} size="sm" mono anchor="middle" show={c.during(5, 5)}>
        len(d) = 2
      </Label>
      <Label x={770} y={625} size="sm" mono tone="warning" show={c.during(5, 5)}>
        entries consumed: 3 of 5
      </Label>
      <Label x={770} y={670} size="xs" tone="muted" show={c.during(5, 5)}>
        the hole at entry 1 is never refilled
      </Label>
      <Label x={770} y={600} size="sm" tone="accent" show={c.during(6, 6)} wrap={360}>
        slot 7: DUMMY reused · row appended at entry 3
      </Label>
      <Callout
        at={[500, 680]}
        width={880}
        show={c.at(7)}
        text="Insert/delete churn burns the entry budget while len stays small. When it runs out, the next insert rebuilds the table from the live keys only: holes and dummies disappear."
      />
    </>
  );
}

export default defineChapter({
  title: 'Deleting: dummy slots',
  steps: [
    {
      caption: 'Our dict again: `{100: \'a\', 7: \'b\', 15: \'c\'}`, with 15 parked in slot 5 because it collided at 7 and 4. Now `del d[7]`: the lookup finds key 7 via slot 7 → entry 1.',
    },
    {
      caption: 'The obvious move: forget the key, and mark slot 7 **EMPTY** again. The entry’s key and value references are released.',
    },
    {
      caption: 'Now look up `d[15]`. Its probe starts at slot 7… which is EMPTY, and EMPTY means “the key is not here”. **KeyError** — although 15 is sitting in slot 5. Deleting 7 broke 15’s probe chain.',
      checkpoint: {
        prompt: 'Slot 7 was set back to EMPTY after `del d[7]`. Key 15 lives in slot 5 (its path is 7 → 4 → 5). What does `d[15]` do?',
        options: ['Returns \'c\' — it keeps probing until it finds 15', 'Raises KeyError — the search stops at the EMPTY slot 7', 'Scans the entries array instead'],
        answer: 1,
        explanation: 'An EMPTY slot terminates a lookup: if the key existed, it would have been placed there. So any key that once probed past slot 7 becomes unreachable.',
      },
    },
    {
      caption: 'So CPython writes **DUMMY** (−2) instead, a tombstone. For lookups it means “occupied, keep going”. In the entries array, row 1 keeps its place but its key and value become `NULL`: a hole.',
      notes: 'In 3.12 delitem_common: the index is set to DKIX_DUMMY, me_key/me_value are cleared, ma_used is decremented; dk_nentries and dk_usable are left unchanged.',
    },
    {
      caption: 'Now `d[15]` works: slot 7 is DUMMY, keep probing; slot 4 is 100, not it; slot 5 → entry 2 → found.',
    },
    {
      caption: 'The cost: deletion frees nothing in the table. `len(d)` is 2, but 3 of the 5 entry rows are consumed, and the hole is never refilled — entries are append-only.',
      notes: 'Verified with ctypes on 3.12.3: after del, dk_nentries stays 3 and dk_usable stays 2.',
    },
    {
      caption: 'Insert `d[7] = \'z\'` again. The probe may **reuse** the DUMMY slot 7, but the row is **appended** as entry 3. So `list(d)` is now `[100, 15, 7]`: a re-inserted key moves to the end.',
      checkpoint: {
        prompt: 'After `del d[7]`, we run `d[7] = \'z\'`. What is `list(d)`?',
        options: ['[100, 7, 15] — 7 returns to its old place', '[100, 15, 7] — it is appended at the end', '[7, 100, 15]'],
        answer: 1,
        explanation: 'The old entry row is a hole that is never reused; a new row is always appended, so 7 now comes last. (Slot 7 in the indices array is reused — the DUMMY is a valid place to insert.)',
      },
      notes: 'Verified on 3.12.3: indices become [·,·,·,·,0,2,·,3] and list(d) == [100, 15, 7]. find_empty_slot stops at the first slot with index < 0, i.e. EMPTY or DUMMY.',
    },
    {
      caption: 'Heavy insert/delete churn eats the 5-entry budget even though `len` stays tiny. When the budget is gone, the next insert **rebuilds** the table from the live keys only — the next chapter — and every hole and DUMMY disappears.',
      notes: 'Verified on 3.12.3: inserting then deleting 20 different keys one at a time keeps an 8-slot table; each time the budget runs out it is rebuilt (compacted) at size 8 because the live count is ≤ 1.',
    },
  ],
  Scene,
});

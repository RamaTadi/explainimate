'use client';
import { Box, Callout, Cells, CodeBlock, Dim, Label, SceneTitle, Table, defineChapter, useLessonClock, type Tone } from '@/lesson';

const IX = { x: 300, y: 220, cell: 64, gap: 8 };
const TB = { x: 60, y: 330, rowH: 46, colW: [56, 130, 120, 120] as const };

const PROBE = 'perturb = h\ni = h & mask\nwhile slot[i] is taken:\n    perturb >>= 5\n    i = (5*i+perturb+1) & mask';

function Scene() {
  const c = useLessonClock();
  const placed = c.at(5);
  const indices = placed ? [null, null, null, null, 0, 2, null, 1] : [null, null, null, null, 0, null, null, 1];
  const rows = [
    ['0', '100', '100', "'a'"],
    ['1', '7', '7', "'b'"],
    ['2', ...(placed ? ['15', '15', "'c'"] : ['—', '—', '—'])],
  ];
  const slotHl = c.pick<Record<number, Tone>>({ 0: {}, 3: { 7: 'warning' }, 4: { 4: 'warning' }, 5: { 5: 'accent' }, 6: { 4: 'accent', 5: 'accent', 7: 'accent' }, 7: {} });
  const rowHl = c.pick<Record<number, Tone>>({ 0: {}, 3: { 1: 'warning' }, 4: { 0: 'warning' }, 5: { 2: 'accent' }, 6: {} });
  const codeHl = c.pick<number[]>({ 0: [], 1: [5], 2: [4], 3: [2], 4: [4, 5], 5: [5], 6: [] });
  const trail = c.pick({ 3: '15 → slot 7 ✗', 4: '15 → slot 7 ✗ → 4 ✗', 5: '15 → slot 7 ✗ → 4 ✗ → 5 ✓' });
  const why = c.pick({
    3: 'entry 1 has hash 7 ≠ 15 → skip, no __eq__',
    4: 'perturb = 0;  i = (5·7+0+1) & 7 = 4 → key 100',
    5: 'i = (5·4+0+1) & 7 = 5 → EMPTY → entry 2',
  });
  const zoomOut = c.at(7);
  return (
    <>
      <SceneTitle sub="open addressing · no linked lists">Collisions: perturbed probing</SceneTitle>

      <Dim when={zoomOut} to={0.2}>
        <Cells x={IX.x} y={IX.y} cell={IX.cell} gap={IX.gap} values={indices} highlight={slotHl} label="indices (8 slots)" />
        <Label x={IX.x - 20} y={IX.y + IX.cell / 2 + 22} size="xs" tone="faint" anchor="end">
          slot
        </Label>
      </Dim>
      <Table x={TB.x} y={TB.y} rowH={TB.rowH} colW={TB.colW} columns={['entry', 'hash', 'key', 'value']} rows={rows} dimRows={placed ? [] : [2]} highlightRows={rowHl} show={!zoomOut} label="entries" />
      <CodeBlock x={500} y={330} w={460} code={PROBE} highlight={codeHl} focus={codeHl.length > 0} lineNumbers={false} show={!zoomOut} />

      <Label x={500} y={610} size="md" mono tone="accent" show={c.during(1, 1)}>
        7 → 4 → 5 → 2 → 3 → 0 → 1 → 6 → 7
      </Label>
      <Label x={500} y={660} size="sm" tone="muted" show={c.during(1, 1)}>
        5·i + 1 (mod 8) visits every slot once before repeating
      </Label>
      <Label x={500} y={630} size="sm" tone="muted" wrap={860} show={c.during(2, 2)}>
        perturb starts as the whole hash and loses 5 bits per probe. Its high bits steer the early probes; at 0, pure 5·i + 1 takes over.
      </Label>
      <Label x={500} y={600} size="md" mono tone={placed ? 'success' : 'warning'} show={c.during(3, 5)}>
        {trail}
      </Label>
      <Label x={500} y={655} size="sm" mono tone="muted" show={c.during(3, 5)}>
        {why}
      </Label>
      <Callout at={[500, 630]} width={760} show={c.during(6, 6)} tone="success" text="indices = [·, ·, ·, ·, 0, 2, ·, 1] — exactly what CPython 3.12 holds for this dict (read from memory with ctypes)." />

      {/* Perturbation: same first slot, different paths */}
      <Label x={500} y={340} size="sm" tone="muted" show={c.during(7, 7)}>
        three hashes, same low bits (…011) → same first slot 3
      </Label>
      {[
        { h: 'hash 3', seq: '3 → 0 → 1 → 6 → 7 …', tone: 'accent' as Tone },
        { h: 'hash 35', seq: '3 → 1 → 6 → 7 → 4 …', tone: 'info' as Tone },
        { h: 'hash 67', seq: '3 → 2 → 3 → 0 → 1 …', tone: 'warning' as Tone },
      ].map((r, i) => (
        <g key={r.h}>
          <Label x={200} y={420 + i * 70} size="md" mono anchor="start" tone="muted" show={c.during(7, 7)} delay={i * 0.15}>
            {r.h}
          </Label>
          <Label x={420} y={420 + i * 70} size="md" mono anchor="start" tone={r.tone} show={c.during(7, 7)} delay={i * 0.15}>
            {r.seq}
          </Label>
        </g>
      ))}

      {/* What a lookup checks at each probed slot */}
      <Box x={280} y={400} w={400} h={100} label="1. stored key is key" sub="same object → found (no __eq__)" labelSize="sm" tone="success" show={c.at(8)} />
      <Box x={720} y={400} w={400} h={100} label="2. same hash and ==" sub="hash match, then __eq__ → found" labelSize="sm" tone="success" show={c.at(8)} delay={0.15} />
      <Box x={280} y={560} w={400} h={100} label="3. otherwise" sub="other key or DUMMY → next slot" labelSize="sm" tone="warning" show={c.at(8)} delay={0.3} />
      <Box x={720} y={560} w={400} h={100} label="EMPTY slot" sub="absent → KeyError, or insert here" labelSize="sm" tone="danger" show={c.at(8)} delay={0.45} />
      <Callout at={[500, 680]} width={760} show={c.at(9)} text="At most 2/3 of slots are ever in use, so an EMPTY slot is never far away: a handful of probes on average." />
    </>
  );
}

export default defineChapter({
  title: 'Collisions: perturbed probing',
  steps: [
    {
      caption: 'CPython resolves collisions with **open addressing**: every key lives in the same indices array, and when a slot is taken a formula picks the next slot to try. This is the recipe from `dictobject.c`.',
      notes: 'Source: the comment block at the top of Objects/dictobject.c and the lookup loops (e.g. dictkeys_generic_lookup, find_empty_slot) in CPython 3.12. PERTURB_SHIFT is 5. Code shown is Python-flavoured pseudocode of the C loop.',
    },
    {
      caption: 'Why not just try `i + 1`? Linear probing makes occupied slots clump into long runs. The recurrence `i = 5·i + 1 (mod 2^k)` instead jumps around and, on its own, **visits every slot exactly once** before repeating.',
      notes: 'For a power-of-two modulus, x → 5x + 1 is a full-period linear congruential generator (Hull–Dobell: 1 is odd, 5 − 1 is divisible by 4). The sequence shown starts at 7 with perturb = 0.',
    },
    {
      caption: 'The `perturb` term starts as the **whole hash** and is shifted right by 5 bits on every probe. So the high bits of the hash steer the early probes; once `perturb` reaches 0, the full-cycle `5·i + 1` guarantees an empty slot is found.',
    },
    {
      caption: 'Back to inserting `15`. First slot: 7. It points at entry 1, whose **stored hash is 7**. Different hash, so it can’t be our key — skip it without calling `__eq__`.',
    },
    {
      caption: '`perturb = 15 >> 5 = 0` (15 is small, it has no high bits). Next `i = (5·7 + 0 + 1) & 7 = 4`. Slot 4 holds key 100: taken again.',
    },
    {
      caption: 'Next: `(5·4 + 0 + 1) & 7 = 21 & 7 = 5`. Slot 5 is **EMPTY**. The row for 15 is appended as entry 2 and slot 5 records 2.',
      checkpoint: {
        prompt: 'The probe is at slot 4 (taken) and perturb is 0. Which slot does it try next? (i = (5·i + perturb + 1) & 7)',
        options: ['5', '6', '0'],
        answer: 0,
        explanation: '5·4 + 0 + 1 = 21, and 21 & 7 = 5. Slot 5 is empty, so key 15 lands there.',
      },
    },
    {
      caption: 'The final indices array is `[·, ·, ·, ·, 0, 2, ·, 1]`. That is not a cartoon: it is the real layout CPython 3.12 builds for `{100: \'a\', 7: \'b\', 15: \'c\'}`.',
      duration: 8000,
      notes: 'Verified on CPython 3.12.3 (x86-64) by reading PyDictKeysObject.dk_indices through ctypes (offsets of the 3.12 struct layout; these are private and change between versions).',
    },
    {
      caption: 'Here is what perturbation buys. Hashes 3, 35 and 67 share their low bits, so all start at slot 3 — but their high bits differ, so their **second** probes already diverge. Collisions don’t pile onto one path.',
      notes: 'Computed with the 3.12 recurrence for mask 7: hash 3 → 3, 0, 1, 6, 7…; hash 35 → 3, 1, 6, 7, 4…; hash 67 → 3, 2, 3, 0, 1…. A sequence may revisit a slot while perturb is non-zero; that is harmless.',
    },
    {
      caption: 'A lookup walks the **same** path. At each occupied slot it asks: is the stored key the **same object**? Otherwise: same stored hash **and** `==`? Only then is it a match. Anything else: next slot. An **EMPTY** slot means the key is absent.',
      notes: 'The identity check comes first, so a key is found even if its __eq__ is unusual (e.g. float("nan") — see chapter 8). If __eq__ mutates the dict, CPython restarts the lookup.',
    },
    {
      caption: 'Because the table is never more than **2/3 full**, an EMPTY slot is always near: the expected number of probes stays small. That is where the average O(1) comes from — and why a bad hash function destroys it.',
    },
  ],
  Scene,
});

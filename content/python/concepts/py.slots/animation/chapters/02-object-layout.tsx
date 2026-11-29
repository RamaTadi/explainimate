'use client';
import { Arrow, Box, Brace, Dim, Label, SceneTitle, defineChapter, useLessonClock } from '@/lesson';
import { Words, rowY } from '../words';

const TOP = 190;
const PX = 210;
const SX = 770;

function Scene() {
  const c = useLessonClock();
  const showS = c.at(4);
  return (
    <>
      <SceneTitle sub="CPython 3.12, 64-bit · one box = one 8-byte word, low address on top">Inside the object</SceneTitle>
      <Label x={PX} y={150} size="sm" tone="muted" mono>
        P(1, 2)
      </Label>
      <Dim when={c.during(4, 5)}>
        <Words
          x={PX}
          top={TOP}
          words={[
            { id: 'wr', row: 0, label: '__weakref__', sub: 'pre-header', show: c.at(2), tone: c.during(2, 2) ? 'accent' : 'muted' },
            { id: 'dict', row: 1, label: '__dict__ / values', sub: 'pre-header', show: c.at(2), tone: c.during(2, 3) || c.at(7) ? 'accent' : 'muted', glow: c.during(3, 3) },
            { id: 'gc1', row: 2, label: 'GC link', sub: 'GC header', show: c.at(1), tone: c.during(1, 1) ? 'accent' : 'muted' },
            { id: 'gc2', row: 3, label: 'GC link', sub: 'GC header', show: c.at(1), tone: c.during(1, 1) ? 'accent' : 'muted' },
            { id: 'rc', row: 4, label: 'ob_refcnt', sub: 'PyObject header', tone: c.during(0, 0) ? 'accent' : 'muted' },
            { id: 'ty', row: 5, label: 'ob_type → P', sub: 'PyObject header', tone: c.during(0, 0) ? 'accent' : 'muted' },
          ]}
        />
        <Arrow from={[PX + 140, rowY(TOP, 1)]} to={[395, 285]} tone="accent" show={c.at(3)} trim={[2, 4]} />
        <Box x={480} y={300} w={180} h={100} label="values" sub="x → 1 · y → 2" mono labelSize="sm" tone="accent" fill="soft" show={c.at(3)} glow={c.at(7)} />
        <Arrow from={[480, 350]} to={[480, 395]} tone="faint" dashed show={c.at(3)} trim={[0, 4]} />
        <Box x={480} y={440} w={170} h={90} label="shared keys" sub="('x', 'y')" labelSize="sm" mono dashed tone="faint" show={c.at(3)} />
        <Brace x1={PX - 140} x2={PX + 140} y={rowY(TOP, 5) + 36} label="48 B + values array" show={c.at(6)} tone="accent" />
      </Dim>

      <Label x={SX} y={150} size="sm" tone="muted" mono show={showS}>
        S(1, 2)
      </Label>
      <Words
        x={SX}
        top={TOP}
        words={[
          { id: 'sgc1', row: 2, label: 'GC link', sub: 'GC header', show: showS },
          { id: 'sgc2', row: 3, label: 'GC link', sub: 'GC header', show: showS },
          { id: 'src', row: 4, label: 'ob_refcnt', sub: 'PyObject header', show: showS },
          { id: 'sty', row: 5, label: 'ob_type → S', sub: 'PyObject header', show: showS },
          { id: 'sx', row: 6, label: 'x → 1', sub: 'slot · offset 16', show: showS, tone: 'accent', glow: c.during(5, 5) || c.at(7) },
          { id: 'sy', row: 7, label: 'y → 2', sub: 'slot · offset 24', show: showS, tone: 'accent', glow: c.during(5, 5) || c.at(7) },
        ]}
      />
      {['-16', '-8', '+0', '+8', '+16', '+24'].map((off, i) => (
        <Label key={off} x={SX - 152} y={rowY(TOP, i + 2)} size="xs" tone="faint" mono anchor="end" show={showS}>
          {off}
        </Label>
      ))}
      <Brace x1={SX - 140} x2={SX + 140} y={rowY(TOP, 7) + 36} label="basicsize 32 · getsizeof 48" show={c.at(5)} tone="accent" />
      <Label x={500} y={718} size="sm" tone="muted" show={c.at(7)}>
        slots = fixed offsets · __dict__ = a lookup table per instance
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Inside the object: dict pointer vs fixed slots',
  steps: [
    {
      caption: 'Zoom into memory for `P(1, 2)`. Every CPython object starts with the same 16-byte **PyObject header**: `ob_refcnt` (the reference count) and `ob_type` (a pointer to its class).',
    },
    {
      caption: 'Instances that can hold references are tracked by the cycle garbage collector, so 16 more bytes of **GC header** sit just *before* the header.',
      notes: 'PyGC_Head is two pointer-sized words in 3.12. sys.getsizeof() adds it to the object size for GC-tracked objects.',
    },
    {
      caption: 'A regular class adds a **pre-header** in front of that: one word for the `__weakref__` list and one for the `__dict__` (or its values). Neither is visible in `P.__basicsize__`, which is just 16.',
      notes: 'CPython 3.12 uses Py_TPFLAGS_MANAGED_DICT and Py_TPFLAGS_MANAGED_WEAKREF for ordinary classes: the dict/values pointer lives at offset -24 and the weakref list at -32 (P.__dictoffset__ == -1, P.__weakrefoffset__ == -32 on 3.12.3). Older versions (≤3.10) stored a __dict__ pointer and a __weakref__ pointer after the header instead; the cost is the same two words.',
    },
    {
      caption: 'The attribute values are **not in the object**. That word points to a separate **values** array; the key names live once, in a table **shared by every P instance**. A real dict object is only built if you ask for `p.__dict__`.',
      duration: 9000,
      notes: 'Key-sharing dictionaries: PEP 412 (3.3). Since 3.11 CPython stores "inline values" and materializes the dict lazily; 3.12 keeps the values array in a separate allocation, 3.13 moves it into the object itself. Exact layout is an implementation detail and changes between versions.',
    },
    { caption: 'Now `S(1, 2)` with `__slots__ = (\'x\', \'y\')`. Same GC header, same PyObject header — then `x` and `y` stored **directly in the object**, at fixed byte offsets 16 and 24. No pre-header at all.' },
    {
      caption: 'Each slot is one pointer-sized word. `S.__basicsize__` is **32**: 16 for the header plus 2 × 8 for the slots. `sys.getsizeof` adds the 16-byte GC header: **48**.',
      checkpoint: {
        prompt: 'On 64-bit CPython 3.12, what is `S.__basicsize__` for a class with two slots?',
        options: ['16', '32', '48', '296'],
        answer: 1,
        explanation: 'PyObject header (ob_refcnt + ob_type) = 16 bytes, plus one 8-byte pointer per slot = 32. The GC header is not part of basicsize; getsizeof reports 48.',
      },
      notes: 'Verified on CPython 3.12.3: S.__basicsize__ == 32, sys.getsizeof(S(1, 2)) == 48, S.__dictoffset__ == 0, S.__weakrefoffset__ == 0.',
    },
    {
      caption: 'Surprise: `sys.getsizeof(P(1, 2))` is **also 48** on 3.12 — header, GC header and the two pre-header words. But P still needs the separate values array, which getsizeof does not count.',
      duration: 8000,
    },
    {
      caption: 'So the difference is structural. Slots are **fixed offsets decided when the class is created**; a regular instance points to storage that can grow. Next: how Python finds `s.x` at that offset.',
    },
  ],
  Scene,
});

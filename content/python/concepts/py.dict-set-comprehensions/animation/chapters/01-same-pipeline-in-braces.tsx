'use client';
import { Arrow, Box, Label, SceneTitle, Table, defineChapter, useLessonClock } from '@/lesson';
import type { Tone } from '@/lesson';

const WORDS = ['apple', 'kiwi', 'fig', 'kiwi'];
const wordX = (i: number) => 500 + (i - 1.5) * 200;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const dictPhase = s <= 4;
  const setPhase = s >= 5 && s <= 6;
  // index of the word travelling through the pipeline in this step
  const cur = c.pick<number | null>({ 0: null, 1: 0, 2: 2, 3: 3, 5: null });
  const rows = c.pick<(string | number)[][]>({
    0: [],
    1: [['"apple"', 5]],
    2: [['"apple"', 5], ['"kiwi"', 4], ['"fig"', 3]],
  });
  const rowHi: Record<number, Tone> = s === 1 ? { 0: 'accent' } : s === 2 ? { 2: 'accent' } : s === 4 ? { 1: 'success' } : {};
  const setItems = s === 6 ? ['a', 'k', 'f'] : [];
  return (
    <>
      <SceneTitle sub="the comprehension pipeline, collected into a dict or a set">Dict and set comprehensions</SceneTitle>

      <Label x={500} y={185} size="md" mono weight={620} tone={setPhase ? 'info' : 'accent'} show={s <= 6}>
        {setPhase ? 'firsts = {w[0] for w in words}' : 'lengths = {w: len(w) for w in words}'}
      </Label>

      {WORDS.map((w, i) => (
        <Box
          key={i}
          x={wordX(i)}
          y={290}
          w={170}
          h={64}
          mono
          labelSize="sm"
          label={`"${w}"`}
          tone={cur === i ? (s === 3 ? 'warning' : 'accent') : 'ink'}
          fill={cur === i ? 'soft' : 'surface'}
          show={s <= 6}
        />
      ))}
      <Label x={500} y={345} size="xs" tone="faint" show={s <= 6}>
        {'words  (note: "kiwi" appears twice)'}
      </Label>
      <Arrow from={[500, 365]} to={[500, 405]} tone="muted" show={s <= 6} />
      <Box x={500} y={440} w={300} h={62} mono labelSize="sm" label={setPhase ? 'w[0]' : 'w: len(w)'} tone={setPhase ? 'info' : 'accent'} fill="soft" show={s <= 6} />
      <Label x={680} y={440} size="sm" tone="muted" anchor="start" wrap={300} show={s === 0}>
        key: value before for → a dict
      </Label>
      <Label x={680} y={440} size="sm" tone="muted" anchor="start" wrap={300} show={s === 5}>
        one expression, no colon → a set
      </Label>
      <Arrow from={[500, 473]} to={[500, 515]} tone="muted" show={s <= 6} />

      {/* dict result */}
      <Table x={330} y={530} columns={['key', 'value']} colW={170} rowH={46} rows={rows} rowKeys={rows.map((r) => String(r[0]))} highlightRows={rowHi} show={dictPhase} />
      <Label x={720} y={600} size="sm" mono weight={620} tone="warning" anchor="start" show={s === 3}>
        {'"kiwi" again → ?'}
      </Label>
      <Label x={720} y={600} size="sm" weight={620} tone="success" anchor="start" wrap={270} show={s === 4}>
        same key: overwritten, still 3 entries
      </Label>

      {/* set result */}
      <Box x={500} y={600} w={420} h={100} dashed tone="info" fill="none" show={setPhase} />
      <Label x={300} y={528} size="xs" tone="info" anchor="start" show={setPhase}>
        set
      </Label>
      {setItems.map((ch, i) => (
        <Box key={ch} x={380 + i * 120} y={600} w={90} h={60} mono labelSize="sm" label={`'${ch}'`} tone="info" fill="soft" />
      ))}
      <Label x={500} y={690} size="sm" tone="muted" show={s === 6}>
        four words, three first letters: the second k is dropped
      </Label>

      <Label x={500} y={260} size="lg" mono weight={650} tone="accent" show={s >= 7}>
        {'{k: v for ...}   →  dict'}
      </Label>
      <Label x={500} y={340} size="lg" mono weight={650} tone="info" show={s >= 7}>
        {'{x for ...}      →  set'}
      </Label>
      <Label x={500} y={450} size="md" mono tone="warning" show={s >= 7}>
        {'{}  is an empty dict  ·  set()  is an empty set'}
      </Label>
      <Label x={500} y={560} size="sm" tone="muted" wrap={860} show={s >= 7}>
        only want unique items? set(words) is simpler; use a set comprehension when you also transform or filter
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'The same pipeline, in braces',
  steps: [
    { caption: 'Put a comprehension in **curly braces** with a `key: value` pair before `for`, and it builds a **dict**. Here each word becomes a key, and its length the value.' },
    { caption: '`"apple"` goes through: the pair `"apple": 5` is added to the new dict.' },
    { caption: '`"kiwi"` and `"fig"` follow the same way: `"kiwi": 4` and `"fig": 3`. Same loop and same optional filter as a list comprehension; only the collecting changes.' },
    {
      caption: 'The last word is `"kiwi"` again. A dict can hold each key only once.',
      checkpoint: {
        prompt: 'How many entries does the finished dict have?',
        options: ['3', '4', 'It raises an error for the duplicate'],
        answer: 0,
        explanation: 'The second "kiwi" writes to the existing "kiwi" key instead of adding an entry, so the dict keeps three entries.',
      },
    },
    { caption: 'The second `"kiwi"` writes to the **existing** key. The dict still has 3 entries. If the values differed, the **last** one would win.', duration: 8000 },
    { caption: 'Drop the colon and keep one expression, and the braces build a **set** instead: `{w[0] for w in words}` collects first letters.' },
    { caption: 'A set keeps one copy of each value. Four words give only three first letters, because the second `\'k\'` disappears. The order of a set is not guaranteed.' },
    { caption: 'The colon decides: `key: value` makes a dict, a single expression makes a set. Careful with empty braces: `{}` is an empty **dict**; write `set()` for an empty set.', duration: 9000 },
  ],
  Scene,
});

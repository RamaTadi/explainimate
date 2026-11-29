'use client';
import { Arrow, BarChart, Box, CodeBlock, Label, SceneTitle, defineChapter, useLessonClock } from '@/lesson';

const CODE = `import sys
rows = []
for line in open('events.csv'):
    vals = line.rstrip().split(',')
    rows.append([sys.intern(v) for v in vals])`;

type Tone = 'ink' | 'accent' | 'success' | 'danger' | 'faint';

function Scene() {
  const c = useLessonClock();
  const chain = c.during(0, 4);
  const t1: Tone = c.pick<Tone>({ 0: 'ink', 1: 'success', 3: 'danger' });
  const t2: Tone = c.pick<Tone>({ 0: 'ink', 1: 'faint', 3: 'success' });
  const t3: Tone = c.pick<Tone>({ 0: 'ink', 1: 'faint', 3: 'accent' });
  return (
    <>
      <SceneTitle sub="CPython 3.12 — how a dict compares a probed key">sys.intern and the dict fast path</SceneTitle>

      <Box x={190} y={250} w={270} h={110} label="1. same object?" sub="stored_key is key" mono labelSize="sm" tone={t1} fill={t1 === 'ink' ? 'surface' : 'soft'} glow={c.during(1, 1)} show={chain} />
      <Box x={500} y={250} w={270} h={110} label="2. same hash?" sub="cached in each str" mono labelSize="sm" tone={t2} fill={t2 === 'success' ? 'soft' : 'surface'} show={chain} delay={0.1} />
      <Box x={810} y={250} w={270} h={110} label="3. compare chars" sub="length + memcmp, O(n)" mono labelSize="sm" tone={t3} fill={t3 === 'accent' ? 'soft' : 'surface'} show={chain} delay={0.2} />
      <Arrow from={[325, 250]} to={[365, 250]} trim={[0, 2]} label="no" show={chain} />
      <Arrow from={[635, 250]} to={[675, 250]} trim={[0, 2]} label="yes" show={chain} />
      <Label x={190} y={350} size="sm" tone="success" show={c.during(1, 1)}>
        yes → found
      </Label>
      <Label x={500} y={420} size="sm" tone="muted" wrap={820} show={c.during(0, 0)}>
        Hash picks the slot; at the slot, the key is checked in this order.
      </Label>
      <Label x={500} y={420} size="sm" tone="success" wrap={820} show={c.during(1, 1)}>
        Interned key looked up with the interned string: one pointer compare, done.
      </Label>
      <Label x={500} y={420} size="sm" tone="danger" wrap={820} show={c.during(3, 3)}>
        Equal copy built at runtime: pointer differs, hash matches, then every character is compared.
      </Label>

      <BarChart
        x={250}
        y={420}
        w={500}
        h={220}
        max={40}
        bars={[
          { label: 'same object', value: c.at(4) ? 10.3 : 0, tone: 'success' },
          { label: 'equal copy', value: c.at(4) ? 36.4 : 0, tone: 'danger' },
        ]}
        format={(v) => `${v.toFixed(1)} ns`}
        yLabel="d[key], 2000-char key"
        show={c.during(4, 4)}
      />
      <Label x={500} y={700} size="xs" tone="faint" show={c.during(4, 4)}>
        illustrative: python3.12 -m timeit on one machine
      </Label>

      <CodeBlock x={60} y={150} w={780} lineH={42} code={CODE} show={c.at(5)} highlight={c.during(5, 5) ? [5] : []} focus={c.during(5, 5)} />
      <Label x={500} y={440} size="sm" tone="muted" wrap={820} show={c.during(5, 5)}>
        Every repeated value ('OK', 'eu-west', 'login', …) now refers to one shared object.
      </Label>

      <Label x={60} y={430} anchor="start" size="sm" tone="success" weight={650} show={c.during(6, 7)}>
        Helps when
      </Label>
      <Box x={190} y={520} w={270} h={96} label="many duplicates" sub="few distinct values" labelSize="sm" tone="success" fill="soft" show={c.during(6, 7)} />
      <Box x={500} y={520} w={270} h={96} label="long-lived" sub="kept in big structures" labelSize="sm" tone="success" fill="soft" show={c.during(6, 7)} delay={0.1} />
      <Box x={810} y={520} w={270} h={96} label="used as keys" sub="dict / set lookups, compares" labelSize="sm" tone="success" fill="soft" show={c.during(6, 7)} delay={0.2} />

      <Label x={60} y={600} anchor="start" size="sm" tone="danger" weight={650} show={c.during(7, 7)}>
        Wasted or harmful when
      </Label>
      <Box x={190} y={680} w={270} h={86} label="already interned" sub="literals, names" labelSize="sm" tone="danger" fill="soft" show={c.during(7, 7)} />
      <Box x={500} y={680} w={270} h={86} label="unique / short-lived" sub="pay hash + table lookup" labelSize="sm" tone="danger" fill="soft" show={c.during(7, 7)} delay={0.1} />
      <Box x={810} y={680} w={270} h={86} label="unbounded input" sub="3.12: immortal, never freed" labelSize="sm" tone="danger" fill="soft" show={c.during(7, 7)} delay={0.2} />

      <Label x={500} y={480} size="md" mono weight={600} tone="accent" show={c.at(8)}>
        a == b  ⇒  sys.intern(a) is sys.intern(b)
      </Label>
      <Label x={500} y={570} size="sm" tone="muted" wrap={820} show={c.at(8)}>
        Documented guarantee — but your logic still compares with ==.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'sys.intern and the dict fast path',
  steps: [
    {
      caption: 'Why does CPython bother interning names? Look at how a **dict** checks a key. The hash picks a slot; at that slot the stored key is compared in three stages, cheapest first.',
      notes: 'CPython 3.12 Objects/dictobject.c, `unicodekeys_lookup_unicode`: `if (ep->me_key == key || (unicode_get_hash(ep->me_key) == hash && unicode_eq(ep->me_key, key)))`. str objects cache their hash after first use.',
    },
    {
      caption: 'If the stored key and the lookup key are the **same object**, stage 1 succeeds with a single pointer comparison. Interned names hitting interned dict keys — globals, attributes, keyword arguments — take this path almost every time.',
    },
    {
      caption: 'Now the stored key is interned, but the lookup string is an **equal copy** built at runtime (read from a file, say).',
      checkpoint: {
        prompt: 'The key is 2000 characters long. Which lookup is faster: with the very same object, or with an equal copy built at runtime?',
        options: ['Same speed — both hash to the same slot', 'The same object', 'The equal copy, because it is newer'],
        answer: 1,
        explanation: 'Both reach the same slot, but only the same object passes the pointer check. The copy falls through to comparing all 2000 characters.',
      },
    },
    {
      caption: 'The copy fails stage 1, matches the hash in stage 2, and must compare **every character** in stage 3. Correct, but O(length) work on every lookup.',
      duration: 7500,
    },
    {
      caption: 'Measured on one machine (CPython 3.12.3): about **10 ns** with the same object versus **36 ns** with an equal copy, for a 2000-character key. Illustrative — the gap grows with key length and shrinks for short keys.',
      notes: '`python3.12 -m timeit -s "import sys; base=\'k\'*2000; d={sys.intern(base):1}; other=\'\'.join([\'k\']*2000); hash(other)" "d[other]"` → 36.4 ns; same with `d[base]` → 10.3 ns. Numbers vary by machine; only the ratio is meaningful.',
    },
    {
      caption: '`sys.intern(s)` lets you opt in for runtime strings: it returns the canonical copy, adding `s` to the table if it is new. Interning parsed values means one object per distinct value — less memory, and dict/set lookups that hit stage 1.',
      notes: 'Python docs, sys.intern: “Interning strings is useful to gain a little performance on dictionary lookup — if the keys in a dictionary are interned, and the lookup key is interned, the key comparisons (after hashing) can be done by a pointer compare instead of a string compare.”',
    },
    { caption: 'It pays off when you have **many duplicates** of a modest set of values, kept **long-lived** in big structures, and used **as keys** or compared often — parsers, symbol tables, column names, log fields, tags.' },
    {
      caption: 'It is wasted on literals and names (already interned) and on unique or short-lived strings — each call costs a hash and a table lookup. And in 3.12 interned strings are **immortal**: interning unbounded, untrusted input never frees that memory.',
      notes: 'Observed: `sys.getrefcount(sys.intern(runtime_str))` → 4294967295 on 3.12.3 (immortal) vs 2 on 3.13 (mortal interned strings are back). Treat “never freed” as a 3.12-specific detail.',
    },
    {
      caption: 'The one guarantee `sys.intern` gives: equal strings intern to the **same object**. That makes it a performance tool, not a correctness tool — your code should still compare values with `==`.',
    },
  ],
  Scene,
});

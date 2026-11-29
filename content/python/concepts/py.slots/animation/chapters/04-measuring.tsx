'use client';
import { BarChart, Box, Callout, CodeBlock, Counter, Label, SceneTitle, defineChapter, useLessonClock } from '@/lesson';

const SIZEOF = `import sys
p, s = P(1, 2), S(1, 2)
sys.getsizeof(p)              # ?
sys.getsizeof(s)              # ?
sys.getsizeof(p.__dict__)     # ?`;

const SIZEOF_DONE = `import sys
p, s = P(1, 2), S(1, 2)
sys.getsizeof(p)              # 48
sys.getsizeof(s)              # 48
sys.getsizeof(p.__dict__)     # 296 (!)`;

const TRACE = `import tracemalloc
N = 100_000
nums = list(range(N))
objs = [None] * N
tracemalloc.start()
for i in nums:
    objs[i] = P(i, i)     # or S(i, i)
used, _ = tracemalloc.get_traced_memory()
print(used / N)`;

function Scene() {
  const c = useLessonClock();
  const traced = c.at(4);
  return (
    <>
      <SceneTitle sub="sys.getsizeof is shallow; tracemalloc counts every allocation">Measuring the savings honestly</SceneTitle>
      {!traced && (
        <>
          <CodeBlock
            x={60}
            y={140}
            w={880}
            lineH={42}
            code={c.at(1) ? SIZEOF_DONE : SIZEOF}
            reveal={c.at(3) ? 5 : 4}
            highlight={c.pick<number[]>({ 0: [3, 4], 1: [3, 4], 2: [3], 3: [5] })}
            highlightTone={c.at(3) ? 'danger' : 'accent'}
            focus
          />
          <Box x={230} y={480} w={260} h={96} label="P object" sub="counted: 48 B" labelSize="sm" tone="accent" fill="soft" show={c.during(2, 2)} />
          <Box x={510} y={480} w={240} h={96} label="values array" sub="not counted" labelSize="sm" dashed tone="faint" show={c.during(2, 2)} />
          <Box x={780} y={480} w={240} h={96} label="the int objects" sub="not counted" labelSize="sm" dashed tone="faint" show={c.during(2, 2)} />
          <Label x={500} y={590} size="sm" tone="muted" show={c.during(2, 2)} wrap={860}>
            getsizeof reports one object’s own block (plus its GC header) — never what it points to.
          </Label>
          <Callout
            at={[500, 520]}
            width={820}
            tone="danger"
            show={c.at(3)}
            text="Asking for p.__dict__ builds a real dict for this one instance, and its reported size includes the key table shared by all P instances. Shallow numbers mislead in both directions."
          />
        </>
      )}
      {traced && (
        <>
          <CodeBlock x={30} y={140} w={550} size="xs" lineH={36} code={TRACE} highlight={c.pick<number[]>({ 4: [5, 8], 5: [], 6: [] })} focus={c.during(4, 4)} />
          <BarChart
            x={610}
            y={200}
            w={350}
            h={300}
            max={160}
            yLabel="bytes per instance (3.12.3)"
            format={(v) => (v ? `${v} B` : '')}
            bars={[
              { label: 'P', value: c.at(5) ? 80 : 0 },
              { label: 'S (slots)', value: c.at(5) ? 48 : 0, tone: 'accent' },
              { label: 'P + dict', value: c.at(6) ? 144 : 0, tone: 'danger' },
            ]}
          />
          <Counter x={500} y={620} value={c.at(7) ? 32 : 0} format={(v) => `≈ ${Math.round(v)} MB saved`} size="lg" tone="success" label="PER MILLION INSTANCES, P → S (2 ATTRIBUTES)" show={c.at(7)} />
          <Label x={500} y={720} size="sm" tone="warning" show={c.at(8)}>
            Pre-3.11 savings were larger. Measure on your version.
          </Label>
        </>
      )}
    </>
  );
}

export default defineChapter({
  title: 'Measuring the savings honestly',
  steps: [
    { caption: 'Time to measure. The obvious tool is `sys.getsizeof`. Compare a regular `P(1, 2)` with a slotted `S(1, 2)`.' },
    {
      caption: 'Both report **48 bytes**. Did slots save nothing?',
      checkpoint: {
        prompt: 'On CPython 3.12, `sys.getsizeof(P(1, 2))` vs `sys.getsizeof(S(1, 2))` — which is true?',
        options: ['P is much bigger (it has a dict)', 'They are equal: 48 and 48', 'S is bigger (slots add descriptors)'],
        answer: 1,
        explanation: 'getsizeof is shallow. Both objects are 48 bytes themselves; P’s attribute values live in a separate array that getsizeof does not count.',
      },
      notes: 'Measured on CPython 3.12.3 and 3.13: 48 and 48. On 3.11 getsizeof(P(1, 2)) is 56. Older versions report other numbers; the shallowness is the point.',
    },
    { caption: 'No — `getsizeof` is **shallow**. It counts the object\'s own memory block plus its GC header, but not the values array P points to, nor the attribute objects themselves.' },
    {
      caption: 'Worse, `sys.getsizeof(p.__dict__)` reports **296** — because asking for `__dict__` *builds* a real dict for that instance, and the figure includes the shared key table. Shallow numbers mislead both ways.',
      duration: 9000,
      notes: 'Measured on CPython 3.11–3.13: 296 for the first instance (288 for later ones). The exact number depends on how the shared keys object has grown; treat it as an example of why getsizeof is the wrong tool for per-instance cost.',
    },
    { caption: 'The honest tool is `tracemalloc`: start tracing, create **100,000** instances, and divide the traced bytes by N. Allocate the list and the ints *before* starting, so only the instances are counted.' },
    {
      caption: 'Result on CPython 3.12: about **80 bytes** per regular instance (object + values array) versus **48 bytes** with slots — 40% less for a two-attribute class.',
      duration: 8000,
      notes: 'Measured with exactly this script on CPython 3.12.3, x86-64: P ≈ 80.03 B, S = 48.0 B. With five attributes: 104 B vs 72 B. CPython 3.11 and 3.13 measured 88 B vs 48 B. Numbers are per-instance only, excluding the attribute values themselves (shared here).',
    },
    {
      caption: 'Touch `p.__dict__` on every instance — as `vars()`, some serializers or debuggers do — and a real dict is materialized: about **144 bytes** each. Slots never pay that.',
      notes: 'Measured on 3.12.3: 144 B per instance after accessing __dict__ (152 B on 3.11 and 3.13).',
    },
    { caption: 'Scale it: a million two-field records saves roughly **32 MB** — around 96 MB if their dicts had been materialized. That is why slots matter for many small objects, and not for ten config objects.' },
    { caption: 'Caveat: since 3.11, regular instances already avoid a full dict until you ask for one, so the win is smaller than old blog posts claim. **Measure on your version**, with tracemalloc, not getsizeof.' },
  ],
  Scene,
});

'use client';
import { Arrow, Box, CodeBlock, Label, SceneTitle, defineChapter, useLessonClock } from '@/lesson';
import type { Tone } from '@/lesson';

const CODE = `class Base:
    kind = 'base'

class Dog(Base):
    sound = 'woof'
    def __getattr__(self, name):
        return 'default'

d = Dog()
d.name = 'Rex'`;

const CX = 750;
// 0 instance, 1 Dog, 2 Base, 3 object, 4 fallback
const STOPS = [
  { y: 185, h: 88, label: 'd.__dict__' },
  { y: 300, h: 88, label: 'class Dog' },
  { y: 415, h: 88, label: 'class Base' },
  { y: 530, h: 88, label: 'class object' },
  { y: 650, h: 80, label: '__getattr__(name)' },
];

// for each step: [query, result, index found, searched count]
const QUERIES: Record<number, { q: string; r: string; found: number; tone: Tone }> = {
  1: { q: 'd.name', r: "'Rex'", found: 0, tone: 'success' },
  2: { q: 'd.sound', r: "'woof'", found: 1, tone: 'success' },
  3: { q: 'd.kind', r: "'base'", found: 2, tone: 'success' },
  4: { q: 'd.color', r: "'default'", found: 4, tone: 'warning' },
  5: { q: 'd.sound', r: "'yap'", found: 0, tone: 'success' },
};

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const summary = c.at(8);
  const chain = c.during(0, 5);
  const q = QUERIES[s];

  const subs = [s === 5 ? "name='Rex', sound='yap'" : "name='Rex'", "sound='woof', __getattr__", "kind='base'", 'basics every object has', 'fallback: only if all failed'];
  const stopTone = (i: number): Tone => {
    if (!q) return i === 4 ? 'faint' : 'ink';
    if (i === q.found) return q.tone;
    if (i < q.found) return 'faint';
    return i === 4 ? 'faint' : 'ink';
  };

  return (
    <>
      <SceneTitle sub="first match wins">Attribute lookup</SceneTitle>

      <CodeBlock x={30} y={140} w={470} lineH={36} code={CODE} lineNumbers={false} show={chain} />

      {STOPS.map((st, i) => (
        <Box key={st.label} x={CX} y={st.y} w={400} h={st.h} label={st.label} sub={subs[i]} mono tone={stopTone(i)} dashed={i === 4 || (!!q && i < q.found)} fill={q && i === q.found ? 'soft' : 'surface'} glow={!!q && i === q.found} show={chain} delay={i * 0.06} />
      ))}
      {[0, 1, 2, 3].map((i) => (
        <Arrow key={i} from={[CX, (STOPS[i]?.y ?? 0) + 44]} to={[CX, (STOPS[i + 1]?.y ?? 0) - 40]} tone={q && i < q.found ? 'accent' : 'faint'} show={chain} />
      ))}
      <Label x={265} y={600} size="md" mono weight={650} tone="accent" show={chain && !!q}>
        {q ? `${q.q}  →  ${q.r}` : ''}
      </Label>
      <Label x={265} y={650} size="xs" tone="faint" wrap={440} show={s === 5}>
        Dog.sound is still 'woof': the instance value shadows it
      </Label>
      <Label x={265} y={650} size="xs" tone="faint" wrap={440} show={s === 4}>
        without __getattr__ this would raise AttributeError
      </Label>

      {/* property exception */}
      <Box x={300} y={330} w={400} h={120} label="class P" sub="x = a property" mono tone="success" fill="soft" glow show={s === 6} />
      <Box x={720} y={330} w={400} h={120} label="p.__dict__" sub="x = 'stored'  (skipped)" mono tone="faint" dashed show={s === 6} />
      <Label x={300} y={430} size="sm" weight={620} tone="success" show={s === 6}>
        checked first
      </Label>
      <Label x={500} y={540} size="md" mono weight={650} tone="accent" show={s === 6}>
        p.x  →  the property runs
      </Label>

      {/* getattribute vs getattr */}
      <Box x={280} y={360} w={420} h={200} tone="accent" show={s === 7}>
        <Label y={-60} size="md" mono weight={650}>
          __getattribute__
        </Label>
        <Label y={-5} size="sm" tone="muted">
          IS the whole search
        </Label>
        <Label y={40} size="sm" tone="muted">
          runs on every access
        </Label>
      </Box>
      <Box x={720} y={360} w={420} h={200} tone="success" show={s === 7}>
        <Label y={-60} size="md" mono weight={650}>
          __getattr__
        </Label>
        <Label y={-5} size="sm" tone="muted">
          the fallback
        </Label>
        <Label y={40} size="sm" tone="muted">
          runs only if the search fails
        </Label>
      </Box>

      {/* summary */}
      <Label x={500} y={250} size="lg" weight={650} show={summary}>
        Instance, class, parents, fallback
      </Label>
      <Label x={500} y={350} size="md" tone="accent" wrap={820} show={summary} delay={0.2}>
        the first match wins, so nearer values shadow farther ones
      </Label>
      <Label x={500} y={450} size="md" tone="success" wrap={820} show={summary} delay={0.4}>
        __getattr__ runs only when nothing was found
      </Label>
      <Label x={500} y={550} size="sm" tone="muted" wrap={780} show={summary} delay={0.6}>
        a property on the class wins even over the instance
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Where Python looks for obj.attr',
  steps: [
    { caption: 'For `d.attr`, Python searches a fixed list of places, top to bottom: the object\'s own `__dict__`, its class, the parent classes in **MRO** (method resolution order) order, and finally a fallback hook.', duration: 10500 },
    { caption: '`d.name`: the first stop is `d.__dict__`, the dictionary of values set on this object. `name` is there, so the search stops: `\'Rex\'`.' },
    { caption: '`d.sound`: not in `d.__dict__`, so Python moves on to the class `Dog`, and finds `\'woof\'`.' },
    { caption: '`d.kind`: not on the object, not in `Dog`. Next in the MRO is the parent `Base`, which has it: `\'base\'`. This is how inheritance finds things.', duration: 8500 },
    {
      caption: '`d.color` is nowhere, not even on `object`. Because `Dog` defines `__getattr__`, Python calls it with `\'color\'` and uses its return value.',
      duration: 9000,
      checkpoint: {
        prompt: 'd.color is not on d, Dog, Base or object, but Dog defines __getattr__. What happens?',
        options: ['AttributeError is raised', "__getattr__(d, 'color') runs and its result is used", 'It returns None'],
        answer: 1,
        explanation: '__getattr__ is the fallback: it runs only when the normal search finds nothing. Without it, Python would raise AttributeError.',
      },
    },
    { caption: 'Now `d.sound = \'yap\'` stores `sound` in `d.__dict__`. The first stop now matches, so `d.sound` is `\'yap\'`. `Dog.sound` is unchanged; the instance value **shadows** it.', duration: 9500 },
    { caption: 'One exception: a **property** on the class is checked **before** the instance\'s `__dict__`. That is how a property keeps control of an attribute.', duration: 8000 },
    { caption: '`__getattribute__` is the method that performs this whole search, on **every** access. `__getattr__` is only the fallback. Override `__getattr__`; overriding `__getattribute__` is rare and risky.', duration: 10000 },
    { caption: 'Remember: instance `__dict__`, then class, then parents in MRO order, first match wins; `__getattr__` only when nothing was found.', duration: 8000 },
  ],
  Scene,
});

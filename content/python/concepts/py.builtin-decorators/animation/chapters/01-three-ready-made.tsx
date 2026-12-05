'use client';
import { Arrow, Box, Label, SceneTitle, Table, defineChapter, useLessonClock } from '@/lesson';
import type { Tone } from '@/lesson';

const COLS = [
  { id: 'static', x: 170, deco: '@staticmethod', fn: 'c_to_f(c)', effect: 'no self', call: 'Temperature.c_to_f(0)', result: '→ 32.0', at: 1 },
  { id: 'prop', x: 500, deco: '@property', fn: 'fahrenheit(self)', effect: 'read like an attribute', call: 't.fahrenheit', result: '→ 212.0', at: 2 },
  { id: 'cache', x: 830, deco: '@lru_cache', fn: 'slow_square(n)', effect: 'remembers results', call: '', result: '', at: 3 },
] as const;

const NOTES: Record<number, { text: string; tone: Tone }> = {
  0: { text: '@d above def f  means  f = d(f)', tone: 'accent' },
  1: { text: 'a plain helper inside the class: it gets no self', tone: 'muted' },
  2: { text: 'runs the method on every read, no brackets needed', tone: 'muted' },
  3: { text: 'slow_square(4): runs the body, prints "computing 4", stores 4 → 16', tone: 'warning' },
  4: { text: 'slow_square(4) again…', tone: 'accent' },
  5: { text: 'found in the cache: returns 16, the body never runs', tone: 'success' },
  6: { text: 'arguments must work as dict keys; same arguments must give the same result', tone: 'warning' },
};

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const active = (at: number) => s === at || (at === 3 && s >= 3 && s <= 5);
  const rows = c.at(3) ? [[4, 16]] : [];
  return (
    <>
      <SceneTitle sub="ordinary decorators with ready-made effects">Built-in decorators</SceneTitle>

      {COLS.map((col) => {
        const on = active(col.at);
        const wrapped = c.at(col.at);
        return (
          <g key={col.id}>
            <Label x={col.x} y={195} size="md" mono weight={650} tone={on ? 'accent' : wrapped ? 'ink' : 'faint'}>
              {col.deco}
            </Label>
            <Box x={col.x} y={310} w={290} h={130} radius={18} fill="none" dashed tone={on ? 'accent' : 'muted'} glow={on && s !== 4} show={wrapped} />
            <Box x={col.x} y={310} w={262} h={64} label={col.fn} mono labelSize="sm" tone="ink" />
            <Arrow from={[col.x, 380]} to={[col.x, 438]} tone={on ? 'accent' : 'muted'} show={wrapped} />
            <Label x={col.x} y={470} size="sm" weight={650} tone={on ? 'accent' : 'ink'} show={wrapped}>
              {col.effect}
            </Label>
            {col.call !== '' && (
              <>
                <Label x={col.x} y={520} size="xs" mono tone="muted" show={wrapped}>
                  {col.call}
                </Label>
                <Label x={col.x} y={552} size="xs" mono tone="success" show={wrapped}>
                  {col.result}
                </Label>
              </>
            )}
          </g>
        );
      })}

      <Table columns={['n', 'result']} colW={[110, 130]} rowH={44} rows={rows} x={710} y={540} highlightRows={s === 5 ? { 0: 'success' } : s === 3 ? { 0: 'warning' } : {}} label="cache" show={c.at(3)} />

      {Object.entries(NOTES).map(([k, n]) => (
        <Label key={k} x={500} y={670} size="sm" weight={620} tone={n.tone} wrap={900} show={s === Number(k)}>
          {n.text}
        </Label>
      ))}
    </>
  );
}

export default defineChapter({
  title: 'Three ready-made decorators',
  steps: [
    { caption: 'Python ships with ready-made decorators. Each is an ordinary decorator: `@d` above `def f` means `f = d(f)`, and it hands back a changed version of your function.' },
    { caption: '`@staticmethod` wraps `c_to_f`. The method now receives **no `self`**: it is a plain helper kept inside the class. Call it on the class: `Temperature.c_to_f(0)` gives `32.0`.', duration: 8000 },
    { caption: '`@property` wraps `fahrenheit`. Now `t.fahrenheit`, with no brackets, runs the method and gives back `212.0`, worked out fresh from `celsius` each time.', duration: 8000 },
    { caption: '`@lru_cache` wraps `slow_square` in a function with a **cache**: a dictionary from arguments to results. The first `slow_square(4)` runs the body and stores `4 → 16`.', duration: 8000 },
    {
      caption: 'Now call `slow_square(4)` a second time.',
      checkpoint: {
        prompt: 'Does the second slow_square(4) print "computing 4"?',
        options: ['Yes, it runs the body again', 'No, it returns the stored 16'],
        answer: 1,
        explanation: 'The argument 4 is already in the cache, so the stored result comes back and the body never runs.',
      },
    },
    { caption: 'The argument `4` is already in the cache, so `16` comes straight back and the body **never runs**. **LRU** means *least recently used*: when the cache is full, it forgets the result used longest ago.', duration: 9000 },
    { caption: 'Two rules for `@lru_cache`: arguments must work as dictionary keys (no lists), and the same arguments must always give the same result. Then caching is safe.', duration: 7500 },
  ],
  Scene,
});

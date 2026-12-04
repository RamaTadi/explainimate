'use client';
import { Box, Label, SceneTitle, defineChapter, useLessonClock } from '@/lesson';

type Status = 'hit' | 'miss' | undefined;

function Scene() {
  const c = useLessonClock();
  const name = c.pick({ 0: '', 2: 'z', 3: 'y', 4: 'x', 5: 'len' });
  const searching = c.during(2, 5);
  const hitRing = c.pick({ 0: '', 2: 'L', 3: 'E', 4: 'G', 5: 'B' });
  const order = ['L', 'E', 'G', 'B'];
  const status = (r: string): Status => {
    if (!searching) return undefined;
    const i = order.indexOf(r);
    const h = order.indexOf(hitRing);
    return i < h ? 'miss' : i === h ? 'hit' : undefined;
  };
  const shadow = c.at(6);
  const rings = [
    { k: 'B', title: 'Built-in', body: 'len  print  range', left: 40, top: 150, w: 920, h: 560 },
    { k: 'G', title: 'Global', body: shadow ? 'x = "g"   (unchanged)' : 'x = "g"', left: 75, top: 215, w: 850, h: 485 },
    { k: 'E', title: 'Enclosing', body: c.at(8) ? 'y = "new"' : 'y = "e"', left: 110, top: 280, w: 780, h: 410 },
    { k: 'L', title: 'Local', body: shadow ? 'z = "l"   x = "local"' : 'z = "l"', left: 145, top: 345, w: 710, h: 335 },
  ];
  const chip = c.at(8) ? 'nonlocal y' : shadow ? 'x = "local"' : name ? `look up: ${name}` : '';
  return (
    <>
      <SceneTitle sub="Python searches four scopes, inside out">Where does a name live?</SceneTitle>
      {rings.map((r, i) => {
        const st = status(r.k);
        const accent = st === 'hit' || (r.k === 'L' && shadow && !c.at(8)) || (r.k === 'E' && c.at(8));
        return (
          <g key={r.k}>
            <Box x={r.left + r.w / 2} y={r.top + r.h / 2} w={r.w} h={r.h} radius={18} fill="none" tone={accent ? 'accent' : 'muted'} strokeWidth={accent ? 'bold' : 'hair'} show={c.at(1)} delay={(3 - i) * 0.12} />
            <Label x={r.left + 22} y={r.top + 28} size="sm" mono anchor="start" tone={accent ? 'accent' : 'muted'} show={c.at(1)} delay={(3 - i) * 0.12}>
              {`${r.k}  ${r.title}:  ${r.body}`}
            </Label>
            {st && (
              <Label x={r.left + r.w - 22} y={r.top + 28} size="sm" anchor="end" tone={st === 'hit' ? 'success' : 'danger'} delay={order.indexOf(r.k) * 0.5}>
                {st === 'hit' ? '✓ found' : '✗ not here'}
              </Label>
            )}
          </g>
        );
      })}
      <Box key={chip} x={500} y={540} w={380} h={74} label={chip} mono tone="accent" fill="soft" glow show={chip !== '' && !c.at(9)} />
      <Label x={500} y={620} size="sm" tone="muted" wrap={620} show={c.during(6, 7)}>
        assigning creates a NEW local x; it never touches the global x
      </Label>
      <Label x={500} y={620} size="sm" tone="info" wrap={620} show={c.at(8) && !c.at(9)}>
        nonlocal tells Python: use the enclosing y instead of making a local one
      </Label>
      <Label x={500} y={540} size="md" weight={620} tone="success" wrap={600} show={c.at(9)}>
        L → E → G → B: first match wins
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'How Python looks up a name',
  steps: [
    { caption: 'Inside a function, when Python meets a name such as `z`, where does it look? A **scope** is a region of code where a name can be seen.' },
    { caption: 'Python searches four scopes from the inside out: **L**ocal (this function), **E**nclosing (a function around it), **G**lobal (the file) and **B**uilt-in (names Python provides). This order is called **LEGB**.', duration: 8500 },
    { caption: 'Looking up `z`: it is in the Local scope, so the search stops at once.' },
    { caption: 'Looking up `y`: not in Local, so Python tries Enclosing and finds it there.' },
    { caption: 'Looking up `x`: not in Local, not in Enclosing, found in Global.' },
    { caption: 'Looking up `len`: Local, Enclosing and Global all miss, so the search ends in Built-in. The **first** match wins.', duration: 7000 },
    {
      caption: 'Now assignment. Inside the function we write `x = "local"`. Assigning to a name makes it **local** to this function.',
      checkpoint: {
        prompt: 'After the function assigns `x = "local"`, what is the global `x`?',
        options: ['`"local"`, it was overwritten', '`"g"`, it is unchanged'],
        answer: 1,
        explanation: 'The assignment created a new local x. The global x is a different name in a different scope and was never touched.',
      },
    },
    { caption: 'The global `x` is still `"g"`. The local `x` only **shadows** it (hides it) while the function runs.', duration: 7000 },
    { caption: 'To assign to the enclosing function\'s variable instead, declare `nonlocal y`. Now `y = "new"` changes the Enclosing scope. (`global x` does the same for the Global scope.)', duration: 9000 },
    { caption: 'Remember: reads search **L → E → G → B**. An assignment makes a name local unless you declare it `global` or `nonlocal`.', duration: 8000 },
  ],
  Scene,
});

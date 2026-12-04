'use client';
import { Arrow, Box, CodeBlock, Label, SceneTitle, defineChapter, useLessonClock } from '@/lesson';
import type { Tone } from '@/lesson';

// File tree rows: [key, text, indent level]
const ROWS: [string, string, number][] = [
  ['project', 'project/', 0],
  ['main', 'main.py', 1],
  ['shop', 'shop/', 1],
  ['shopInit', '__init__.py', 2],
  ['cart', 'cart/', 2],
  ['cartInit', '__init__.py', 3],
  ['totals', 'totals.py', 3],
];
const rowY = (i: number) => 200 + i * 62;
const SEGS = [
  { key: 'shop', text: 'shop', x: 600, w: 120 },
  { key: 'cart', text: '.cart', x: 740, w: 130 },
  { key: 'totals', text: '.totals', x: 890, w: 150 },
];

function Scene() {
  const c = useLessonClock();
  // which segment / file is being resolved: steps 2, 3, 4
  const active = c.pick<string | null>({ 0: null, 2: 'shop', 3: 'cart', 4: 'totals', 5: null });
  const runFile = c.pick<string | null>({ 0: null, 2: 'shopInit', 3: 'cartInit', 4: 'totals', 5: null });
  const resolving = c.during(2, 5);
  const out = c.pick<string[]>({ 0: [], 2: ['init shop'], 3: ['init shop', 'init cart'], 4: ['init shop', 'init cart', 'load totals'] });
  const toneFor = (key: string): Tone => {
    if (key === runFile) return 'accent';
    if (c.during(1, 1) && (key === 'shopInit' || key === 'cartInit')) return 'accent';
    if (c.at(6) && (key === 'shopInit' || key === 'totals')) return 'success';
    if (key === 'shop' || key === 'cart') return 'info';
    return 'ink';
  };
  return (
    <>
      <SceneTitle sub="a folder of modules, marked by __init__.py">Packages</SceneTitle>

      {/* file tree */}
      {ROWS.map(([key, text, lvl], i) => (
        <Box
          key={key}
          x={90 + lvl * 50 + 110}
          y={rowY(i)}
          w={220}
          h={48}
          mono
          labelSize="sm"
          label={text}
          tone={toneFor(key)}
          fill={key === runFile || (c.during(1, 1) && key.endsWith('Init')) ? 'soft' : 'surface'}
          glow={key === runFile}
        />
      ))}
      <Label x={470} y={rowY(2)} anchor="start" size="xs" tone="info" show={c.during(1, 1)}>
        package
      </Label>
      <Label x={520} y={rowY(4)} anchor="start" size="xs" tone="info" show={c.during(1, 1)}>
        subpackage
      </Label>

      {/* the dotted import */}
      <Label x={740} y={200} size="sm" mono tone="muted" show={resolving}>
        import shop.cart.totals
      </Label>
      {SEGS.map((s) => (
        <Box key={s.key} x={s.x} y={270} w={s.w} h={56} mono labelSize="sm" label={s.text} tone={s.key === active ? 'accent' : 'muted'} fill={s.key === active ? 'soft' : 'none'} show={resolving} />
      ))}
      <Label x={740} y={330} size="sm" tone="muted" show={c.during(2, 4)}>
        one folder level at a time
      </Label>

      <Label x={560} y={400} anchor="start" size="sm" tone="faint" show={c.during(2, 5)}>
        output:
      </Label>
      {out.map((line, i) => (
        <Label key={line} x={660} y={400 + i * 44} anchor="start" size="sm" mono tone={i === out.length - 1 && !c.at(5) ? 'accent' : 'ink'} show={c.during(2, 5)}>
          {line}
        </Label>
      ))}

      <Label x={700} y={650} size="sm" mono tone="success" show={c.during(5, 5)}>
        {'shop.cart.totals.total([2, 3])  →  5'}
      </Label>
      <Label x={700} y={700} size="sm" mono tone="success" show={c.during(5, 5)}>
        {'from shop.cart.totals import total'}
      </Label>

      {/* __init__ lifts a name up */}
      <CodeBlock x={440} y={190} w={540} title="shop/__init__.py" code={'from shop.cart.totals import total'} lineNumbers={false} show={c.at(6)} highlightTone="success" highlight={[1]} />
      <Label x={735} y={380} size="md" mono tone="success" show={c.at(6)}>
        from shop import total
      </Label>
      <Label x={735} y={440} size="sm" tone="muted" wrap={440} show={c.at(6)}>
        users get a short path; the folders inside can change freely
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Folders become dotted paths',
  steps: [
    { caption: 'A module is one `.py` file. A **package** is a folder that groups modules: here `shop`, with a folder `cart` inside it that holds `totals.py`.' },
    { caption: 'An `__init__.py` file marks a folder as a package. `shop` is a package; `cart`, a package inside a package, is a **subpackage**.' },
    {
      caption: '`import shop.cart.totals`: **the dots are folders**, resolved from left to right. First `shop`: Python finds the folder and runs `shop/__init__.py`.',
      duration: 8500,
      checkpoint: {
        prompt: 'Each file prints a line when it runs. What prints first?',
        options: ['load totals (the module you asked for)', 'init shop (the outer package)', 'Nothing: __init__.py never runs'],
        answer: 1,
        explanation: 'Importing a dotted path imports every level on the way, outermost first, and each package runs its __init__.py.',
      },
    },
    { caption: 'Then `shop.cart`: Python looks inside `shop` for `cart` and runs `cart/__init__.py`.' },
    { caption: 'Finally `shop.cart.totals`: it runs `totals.py`, which defines `total`. Each level ran once; importing any of them again reuses it.' },
    { caption: 'Now use the full dotted name, `shop.cart.totals.total([2, 3])`, or bind just the function with `from shop.cart.totals import total`.' },
    { caption: '`__init__.py` is the package\'s own module. It is often empty, but it can **lift names up**: with this one line, users simply write `from shop import total`.', duration: 9000 },
  ],
  Scene,
});

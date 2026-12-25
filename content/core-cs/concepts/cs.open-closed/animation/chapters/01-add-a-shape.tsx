'use client';
import { Arrow, Box, CodeBlock, Label, SceneTitle, Table, Travel, defineChapter, useLessonClock } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   existing, working code ink · the new shape success · editing working code danger
 *   the base class (the extension point) info
 */

const IFCHAIN = `def area(shape):
    if shape.kind == "circle":
        return math.pi * shape.r ** 2
    elif shape.kind == "square":
        return shape.side ** 2
    elif shape.kind == "triangle":
        return shape.b * shape.h / 2`;

const LOOP = 'def total_area(shapes):\n    return sum(s.area() for s in shapes)';

const BASE: [number, number] = [500, 230];
const KIDS = [
  { k: 'circle', label: 'Circle', x: 230 },
  { k: 'square', label: 'Square', x: 500 },
  { k: 'tri', label: 'Triangle', x: 770 },
];
const KID_Y = 390;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const chain = s <= 2;
  const tree = s >= 3 && s <= 5;

  return (
    <>
      <SceneTitle sub="open for extension, closed for modification">Open/closed</SceneTitle>

      {/* ---- if-chain ---- */}
      <CodeBlock x={90} y={160} w={820} code={IFCHAIN} reveal={s >= 1 ? 7 : 5} highlight={c.pick({ 0: [] as number[], 1: [6, 7], 2: [2, 4, 6] })} highlightTone="danger" show={chain} />
      <Label x={500} y={540} size="sm" tone="danger" wrap={860} show={s === 1} delay={0.8}>
        A new shape means opening a function that already works and is tested.
      </Label>
      <Label x={500} y={540} size="sm" tone="danger" wrap={860} show={s === 2} delay={0.3}>
        And every other if-chain on kind (drawing, saving, pricing) needs the same edit.
      </Label>
      <Label x={500} y={630} size="md" tone="info" show={s === 2} delay={1.4}>
        Goal: add new cases without touching old code.
      </Label>

      {/* ---- class per shape ---- */}
      <Box x={BASE[0]} y={BASE[1]} w={240} h={76} label="Shape" sub="area()" labelSize="sm" tone="info" fill="soft" show={tree} />
      {KIDS.map((k, i) => {
        const fresh = k.k === 'tri';
        const on = tree && (!fresh || s >= 4);
        return (
          <g key={k.k}>
            <Arrow from={[k.x, KID_Y - 40]} to={[BASE[0] + (i - 1) * 80, BASE[1] + 38]} trim={4} tone="muted" show={on} delay={fresh ? 1.4 : 0.4} />
            <Box x={k.x} y={KID_Y} w={220} h={80} label={k.label} sub="its own area()" labelSize="sm" tone={fresh ? 'success' : 'ink'} fill={fresh ? 'soft' : 'surface'} glow={fresh && s === 4} glowTone="success" show={on} delay={fresh ? 1.2 : 0.3} />
            <Label x={k.x} y={KID_Y + 66} size="xs" tone="faint" show={s === 4 && !fresh} delay={2}>untouched</Label>
          </g>
        );
      })}
      {s === 4 && <Travel key="newcls" path={[[950, 690], [950, KID_Y], [880, KID_Y]]} label="new class" tone="success" absorb duration={1.1} delay={0.1} />}
      <CodeBlock x={140} y={520} w={720} code={LOOP} highlight={s === 5 ? [2] : []} highlightTone="info" show={tree} delay={0.6} />
      <Label x={500} y={690} size="sm" tone="success" wrap={860} show={s === 4} delay={2}>
        total_area, Circle and Square: zero lines changed.
      </Label>
      {s === 5 && KIDS.map((k, i) => <Travel key={`call${k.k}`} path={[[500, 590], [k.x, KID_Y + 40]]} label="s.area()" size="xs" tone="info" absorb duration={1} delay={0.4 + i * 0.4} />)}

      <Table
        x={60}
        y={180}
        columns={['', 'if/elif on type', 'class per shape']}
        colW={[240, 320, 320]}
        rowH={66}
        rows={[
          ['new shape', 'edit old code', 'add one class'],
          ['risk to old', 'yes', 'none'],
          ['open?', 'no', 'yes'],
        ]}
        highlightCols={{ 2: 'success' }}
        show={s === 6}
      />
      <Label x={500} y={520} size="sm" tone="muted" wrap={860} show={s === 6} delay={0.6}>
        You cannot be closed to every change. Use it where new cases keep arriving, not just in case.
      </Label>

      <Label x={500} y={380} size="md" wrap={840} show={s === 7} delay={0.2}>
        Open for extension, closed for modification: a new case is a new class, and working code is never reopened.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Add a shape',
  steps: [
    { caption: 'An `area` function handles each shape with an `if`/`elif` chain on `shape.kind`. It works and it is tested.', duration: 8500 },
    { caption: 'Now we need triangles. The only way is to **open the function** and add another branch. Working, tested code gets edited, and a slip can break circles and squares.', duration: 11500 },
    { caption: 'Worse, drawing, saving and pricing have their own chains on `kind`, and each needs the same edit. The **open/closed principle**: code should be **open for extension** but **closed for modification**.', duration: 12500 },
    { caption: 'Redesign with **polymorphism**: one call that runs a different method for each class. `Shape` declares `area()`; `Circle` and `Square` each implement their own. `total_area` just calls `s.area()`.', duration: 12500 },
    {
      caption: 'Adding a `Triangle` is one **new class** with its own `area()`. `total_area`, `Circle` and `Square` are not touched at all.',
      duration: 11000,
      checkpoint: {
        prompt: 'In the class-per-shape design, we add a Triangle. Which existing lines must change?',
        options: ['The total_area function', 'Circle and Square', 'The Shape base class', 'None of them'],
        answer: 3,
        explanation: 'The new class plugs into the extension point. total_area calls s.area() and never needs to know which shapes exist.',
      },
    },
    { caption: 'Why it works: `s.area()` is the same call each time, but each object runs **its own** method. `total_area` never names a shape type, so new types can arrive freely.', duration: 11000 },
    { caption: 'Side by side: the `if` chain is edited for every new shape; the class design just grows. You cannot be closed to every change, so apply it where new cases really keep coming.', duration: 11000 },
    { caption: 'The interview answer: open for extension, closed for modification. Replace type-checking `if` chains with polymorphism, so a new case is a new class and working code stays untouched.', duration: 10500 },
  ],
  Scene,
});

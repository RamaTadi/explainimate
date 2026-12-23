'use client';
import { Arrow, Box, CodeBlock, Label, SceneTitle, Table, Travel, defineChapter, useLessonClock } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   the one call site accent · shape objects ink (the one being called info)
 *   a call in flight warning · results success · compile-time choice muted
 */

interface Shape {
  key: string;
  cls: string;
  formula: string;
  out: string;
  x: number;
  step: number;
}

const SHAPES: Shape[] = [
  { key: 'sq', cls: 'Square(2)', formula: 'side × side', out: '4', x: 200, step: 1 },
  { key: 'ci', cls: 'Circle(1)', formula: '3.14 × r × r', out: '3.14', x: 500, step: 2 },
  { key: 'tr', cls: 'Triangle(4, 3)', formula: 'base × height / 2', out: '6.0', x: 800, step: 3 },
];

const CALL = { x: 500, y: 210 };
const ROW_Y = 400;

const JAVA = `int add(int a, int b)          { return a + b; }
double add(double a, double b) { return a + b; }

add(2, 3);       // int version
add(2.5, 1.5);   // double version`;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const runtime = s <= 4;

  return (
    <>
      <SceneTitle sub="one call, the right code for each object">Polymorphism</SceneTitle>

      {/* the single call site */}
      <Box x={CALL.x} y={CALL.y} w={520} h={70} label="for sh in shapes: sh.area()" mono labelSize="sm" tone="accent" fill="soft" show={runtime} glow={s === 0 || s === 4} />

      {SHAPES.map((sh) => {
        const visible = sh.key !== 'tr' || s >= 3;
        const active = s === sh.step;
        return (
          <Box key={sh.key} x={sh.x} y={ROW_Y} w={250} h={120} tag={sh.cls} label="area()" sub={sh.formula} mono labelSize="sm" tone={active ? 'info' : 'ink'} fill={active ? 'soft' : 'surface'} show={runtime && visible} glow={active} glowTone="info" delay={sh.key === 'tr' && s === 3 ? 0.2 : 0} />
        );
      })}
      <Label x={800} y={ROW_Y + 95} size="xs" tone="faint" show={s === 3} delay={0.4}>
        new class, added later
      </Label>

      {/* each call travels to the object and its own method runs */}
      {SHAPES.map((sh) =>
        s === sh.step ? <Travel key={`call-${sh.key}`} path={[[CALL.x, CALL.y + 38], [sh.x, ROW_Y - 62]]} label="area()" size="xs" tone="warning" absorb duration={0.9} delay={sh.key === 'tr' ? 0.8 : 0.3} /> : null,
      )}
      {SHAPES.map((sh) => (
        <Label key={`out-${sh.key}`} x={sh.x} y={ROW_Y + 140} size="md" mono tone="success" show={runtime && s >= sh.step} delay={s === sh.step ? (sh.key === 'tr' ? 1.8 : 1.3) : 0}>
          {`→ ${sh.out}`}
        </Label>
      ))}

      {/* step 4: how the choice is made */}
      {SHAPES.map((sh) => (
        <Arrow key={`d-${sh.key}`} from={[CALL.x, CALL.y + 38]} to={[sh.x, ROW_Y - 92]} tone="accent" dashed show={s === 4} draw />
      ))}
      <Label x={500} y={640} size="sm" tone="accent" wrap={880} show={s === 4} delay={0.6}>
        at run time: look at the object&apos;s actual class, run its override
      </Label>

      {/* step 5: compile-time polymorphism */}
      <CodeBlock x={60} y={180} w={880} lineH={44} lang="ts" code={JAVA} highlight={[4, 5]} highlightTone="accent" show={s === 5} />
      <Label x={500} y={480} size="sm" tone="muted" wrap={860} show={s === 5} delay={1.4}>
        same name, different parameters: the compiler picks by argument types, before the program runs
      </Label>
      <Label x={500} y={560} size="xs" tone="faint" show={s === 5} delay={1.8}>
        Python has no overloading: a second def with the same name replaces the first
      </Label>

      <Table
        x={60}
        y={190}
        columns={['', 'compile-time', 'runtime']}
        colW={[200, 340, 340]}
        rowH={64}
        rows={[
          ['also called', 'static', 'dynamic'],
          ['comes from', 'overloading', 'overriding'],
          ['chosen by', 'argument types', 'object’s actual class'],
          ['chosen when', 'before it runs', 'while it runs'],
        ]}
        highlightCols={{ 2: 'accent' }}
        show={s === 6}
      />

      <Label x={500} y={380} size="md" wrap={820} show={s === 7} delay={0.2}>
        Polymorphism: one interface, many forms. Overloading is chosen at compile time by argument types; overriding at run time by the object&apos;s class.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'One call, many forms',
  steps: [
    { caption: '**Polymorphism** means "many forms". One line, `sh.area()`, is written once inside a loop over a list of shapes. It never asks what kind of shape it holds.', duration: 10000 },
    { caption: 'For a `Square`, the call runs `Square`\'s own `area`: side × side, so 4. The child class has **overridden** the parent\'s `area`, replacing it with its own version.', duration: 10500 },
    { caption: 'The same line, called on a `Circle`, runs `Circle`\'s `area` instead: 3.14 × 1 × 1 = 3.14. Same call, different code.', duration: 9000 },
    {
      caption: 'Months later someone adds a `Triangle` class with its own `area`. The loop is untouched, yet it prints 6.0 for a triangle with base 4 and height 3.',
      duration: 11000,
      checkpoint: {
        prompt: 'A new Triangle class with its own area() is added to the list. What must change in the loop that calls sh.area()?',
        options: ['Add an if-branch for triangles', 'Nothing: the triangle\'s own area() runs', 'Rename area() to triangle_area()'],
        answer: 1,
        explanation: 'The call is resolved from the object\'s actual class while the program runs, so any shape that brings its own `area()` just works.',
      },
    },
    { caption: 'How it works: each time the line runs, the language looks at the object\'s **actual class** and runs that class\'s method. This is **runtime** (dynamic) polymorphism, and it comes from overriding.', duration: 11500 },
    { caption: 'The other kind is **compile-time** (static) polymorphism: **overloading**. Two methods share the name `add` but take different parameter types. The compiler, which checks code before it runs, picks one from the argument types.', duration: 13000 },
    { caption: 'Side by side: compile-time polymorphism is overloading, chosen by argument types before the program runs. Runtime polymorphism is overriding, chosen by the object\'s class while it runs.', duration: 10000 },
    { caption: 'The interview answer: polymorphism lets one interface take many forms. Overloading is resolved at compile time from argument types; overriding is resolved at run time from the object\'s actual class.', duration: 10000 },
  ],
  Scene,
});

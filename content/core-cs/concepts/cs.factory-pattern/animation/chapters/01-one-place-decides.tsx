'use client';
import { Arrow, Box, CodeBlock, Label, SceneTitle, Travel, defineChapter, useLessonClock, type Point } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   caller ink · factory accent · request in flight warning
 *   concrete classes info · the object handed back success · duplicated choice code danger
 */

const BEFORE = `# in checkout.py, and again in
# preview.py, and again in ...
if kind == "circle":
    shape = Circle(size)
elif kind == "square":
    shape = Square(size)`;

const AFTER = `SHAPES = {
    "circle": Circle,
    "square": Square,
}

def make_shape(kind, size):
    return SHAPES[kind](size)

# caller: never names a class
shape = make_shape("square", 3)
print(shape.area())    # 9`;

const AFTER3 = AFTER.replace('    "square": Square,\n', '    "square": Square,\n    "triangle": Triangle,\n');

const CALLER: Point = [770, 200];
const FACTORY: Point = [770, 390];
const PRODUCTS: { id: string; x: number; sub: string; from: number }[] = [
  { id: 'Circle', x: 615, sub: 'area: πr²', from: 1 },
  { id: 'Square', x: 770, sub: 'area: s²', from: 1 },
  { id: 'Triangle', x: 925, sub: 'area: new', from: 4 },
];

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const abstract = s === 5;
  const code = s === 0 ? BEFORE : s >= 4 ? AFTER3 : AFTER;

  return (
    <>
      <SceneTitle sub="one place decides which class to build">Factory</SceneTitle>

      <CodeBlock
        x={30}
        y={140}
        w={440}
        lineH={36}
        size="xs"
        code={code}
        highlight={c.pick<number[]>({ 0: [3, 4, 5, 6], 1: [1, 2, 3, 6, 7], 2: [10], 3: [11], 4: [4], 5: [], 6: [7, 8] })}
        highlightTone={s === 0 ? 'danger' : 'accent'}
      />

      <Box show={s >= 1} x={CALLER[0]} y={CALLER[1]} w={300} h={80} label="caller" sub={c.pick({ 1: 'wants a shape', 3: 'shape.area() → 9', 4: 'unchanged' })} tone="ink" fill="surface" opacity={abstract ? 0.35 : 1} glow={s === 3} glowTone="success" />
      <Box show={s >= 1} x={FACTORY[0]} y={FACTORY[1]} w={300} h={90} label="make_shape()" mono labelSize="sm" sub="name → class table" opacity={abstract ? 0.35 : 1} tone="accent" fill="soft" glow={s === 2 || s === 4} />
      <Label show={s === 0} x={770} y={330} size="sm" tone="danger" wrap={380}>
        every caller repeats the choice: a new shape means editing them all
      </Label>

      {PRODUCTS.map((p) => (
        <Box key={p.id} show={s >= p.from && !abstract} x={s >= 4 ? p.x : p.x + (p.id === 'Circle' ? 75 : 80)} y={580} w={140} h={80} label={p.id} sub={p.sub} labelSize="sm" tone={p.id === 'Triangle' ? 'warning' : 'info'} fill="soft" opacity={s === 2 && p.id !== 'Square' ? 0.35 : 1} glow={(s === 2 && p.id === 'Square') || (s === 4 && p.id === 'Triangle')} glowTone="info" delay={s === 4 && p.id === 'Triangle' ? 0.8 : 0} />
      ))}
      <Arrow show={s >= 1 && !abstract} from={[FACTORY[0], FACTORY[1] + 46]} to={[s >= 4 ? 770 : 850, 538]} tone="accent" dashed />

      {s === 2 && <Travel key="req" path={[[CALLER[0], CALLER[1] + 42], [FACTORY[0], FACTORY[1] - 46]]} label={'"square", 3'} size="xs" tone="warning" absorb duration={1} />}
      {s === 3 && <Travel key="obj" path={[[920, 580], [985, 580], [985, CALLER[1]], [CALLER[0] + 152, CALLER[1]]]} label="a shape" size="xs" tone="success" absorb duration={1.2} />}

      <Label show={s === 3} x={750} y={690} size="sm" tone="muted" wrap={400}>
        the caller only knows it has something with area()
      </Label>
      <Label show={s === 4} x={750} y={690} size="sm" tone="success" wrap={400}>
        one new line in the factory; callers untouched
      </Label>

      {/* abstract factory: a factory object that builds a whole matching family */}
      <Label show={abstract} x={760} y={505} size="xs" tone="faint">
        abstract factory: makes a matching family
      </Label>
      <Box show={abstract} x={645} y={600} w={200} h={100} label="LightTheme" sub="button(), menu()" labelSize="sm" tone="info" fill="soft" />
      <Box show={abstract} x={870} y={600} w={200} h={100} label="DarkTheme" sub="button(), menu()" labelSize="sm" tone="info" fill="soft" glow delay={0.6} glowTone="info" />
      <Label show={abstract} x={755} y={690} size="xs" tone="muted">
        swap factories: all widgets change together
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'One place decides',
  steps: [
    { caption: 'Without a pattern, every caller picks the class itself with an `if`/`elif`. The same choice is copied into many files, so adding a shape means finding and editing every copy.', duration: 11000 },
    { caption: 'A **factory** is one function (or object) whose job is to create objects. `make_shape` holds the only table from a name to a class. Circle and Square both have an `area()` method.', duration: 11000 },
    { caption: 'The caller asks for `make_shape("square", 3)`. The request travels to the factory, which looks up "square", finds the Square class and builds `Square(3)`.', duration: 10000 },
    { caption: 'The new object goes back to the caller, which calls `shape.area()` and gets 9. It never wrote the word `Square`: it relies only on the shared method, which is **polymorphism** at work.', duration: 11500 },
    {
      caption: 'Now add a Triangle class. The only other change is **one line in the factory table**. Every caller keeps working and can ask for "triangle" right away.',
      duration: 11000,
      checkpoint: {
        prompt: 'You add a new Triangle class. Besides writing the class, what else must change?',
        options: ['Every caller that makes shapes', 'Only the factory\'s name-to-class table', 'Nothing at all'],
        answer: 1,
        explanation: 'The choice of class lives in one place. Callers ask by name, so only the factory learns about Triangle.',
      },
    },
    { caption: 'A common follow-up: an **abstract factory** is a factory object that makes a whole family of related objects. A LightTheme makes a light button and a light menu; swap in a DarkTheme and every widget changes together.', duration: 13000 },
    { caption: 'Interview answer: a factory puts object creation in one place, so callers ask for "a shape" and get the right class without knowing it. Adding a type changes only the factory. An abstract factory does the same for a family of matching objects.', duration: 13000 },
  ],
  Scene,
});

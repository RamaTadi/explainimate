'use client';
import { Arrow, Box, Graph, Label, SceneTitle, Travel, defineChapter, useLessonClock, type GraphEdge, type GraphNode } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   parent class info · child class accent · inherited (not written in the child) faint
 *   a call in flight warning · found / result success · ambiguity danger
 */

const ANIMAL = { x: 300, y: 270 };
const DOG = { x: 300, y: 540 };
const CALLS_X = 760;

const TYPES: { title: string; hint: string; cx: number; nodes: GraphNode[]; edges: GraphEdge[] }[] = [
  { title: 'single', hint: 'Dog → Animal', cx: 140, nodes: [{ id: 's1', label: 'A', x: 140, y: 300, tone: 'info' }, { id: 's2', label: 'B', x: 140, y: 460, tone: 'accent' }], edges: [{ from: 's2', to: 's1' }] },
  { title: 'multilevel', hint: 'Puppy → Dog → Animal', cx: 380, nodes: [{ id: 'm1', label: 'A', x: 380, y: 280, tone: 'info' }, { id: 'm2', label: 'B', x: 380, y: 390, tone: 'accent' }, { id: 'm3', label: 'C', x: 380, y: 500, tone: 'accent' }], edges: [{ from: 'm2', to: 'm1' }, { from: 'm3', to: 'm2' }] },
  { title: 'hierarchical', hint: 'Dog, Cat → Animal', cx: 620, nodes: [{ id: 'h1', label: 'A', x: 620, y: 300, tone: 'info' }, { id: 'h2', label: 'B', x: 560, y: 460, tone: 'accent' }, { id: 'h3', label: 'C', x: 680, y: 460, tone: 'accent' }], edges: [{ from: 'h2', to: 'h1' }, { from: 'h3', to: 'h1' }] },
  { title: 'multiple', hint: 'FlyingCar → Car, Plane', cx: 860, nodes: [{ id: 'x1', label: 'A', x: 800, y: 300, tone: 'info' }, { id: 'x2', label: 'B', x: 920, y: 300, tone: 'info' }, { id: 'x3', label: 'C', x: 860, y: 460, tone: 'accent' }], edges: [{ from: 'x3', to: 'x1' }, { from: 'x3', to: 'x2' }] },
];

const DIA = { A: [500, 205], B: [330, 355], C: [670, 355], D: [500, 505] } as const;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const classes = s <= 2;
  const diamond = s === 4 || s === 5;
  const pyOrder = s === 5;

  const diaNodes: GraphNode[] = [
    { id: 'A', x: DIA.A[0], y: DIA.A[1], tone: pyOrder ? 'faint' : 'info', r: 40 },
    { id: 'B', x: DIA.B[0], y: DIA.B[1], tone: pyOrder ? 'success' : 'danger', r: 40 },
    { id: 'C', x: DIA.C[0], y: DIA.C[1], tone: pyOrder ? 'faint' : 'danger', r: 40 },
    { id: 'D', x: DIA.D[0], y: DIA.D[1], tone: 'accent', r: 40 },
  ];
  const diaEdges: GraphEdge[] = [
    { from: 'B', to: 'A', directed: true },
    { from: 'C', to: 'A', directed: true },
    { from: 'D', to: 'B', directed: true, tone: pyOrder ? 'success' : 'danger' },
    { from: 'D', to: 'C', directed: true, tone: pyOrder ? 'muted' : 'danger' },
  ];

  return (
    <>
      <SceneTitle sub="a child class reuses a parent, then adds or changes">Inheritance</SceneTitle>

      {/* parent and child */}
      <Box x={ANIMAL.x} y={ANIMAL.y} w={400} h={130} tag="parent class" label="Animal" sub="field: name · method: eat()" tone="info" fill="soft" show={classes} glow={s === 2} glowTone="success" />
      <Box x={DOG.x} y={DOG.y} w={400} h={130} tag="child class" label="Dog(Animal)" sub="adds: bark()" tone="accent" fill="soft" show={classes && s >= 1} />
      <Arrow from={[DOG.x, DOG.y - 70]} to={[ANIMAL.x, ANIMAL.y + 70]} tone="muted" label="inherits: a Dog is an Animal" labelSize="xs" labelOffset={150} show={classes && s >= 1} draw />
      <Label x={DOG.x} y={DOG.y + 95} size="xs" tone="faint" show={classes && s >= 1} delay={s === 1 ? 0.6 : 0}>
        also has, for free: name, eat()
      </Label>

      {/* calls on a Dog object */}
      <Label x={CALLS_X} y={260} size="sm" mono tone="muted" show={classes && s >= 1}>
        d = Dog(&quot;Rex&quot;)
      </Label>
      <Label x={CALLS_X} y={340} size="sm" mono tone={s === 2 ? 'ink' : 'muted'} show={s === 2}>
        d.eat()
      </Label>
      {s === 2 && <Travel key="look" path={[[CALLS_X - 70, 360], [CALLS_X - 70, DOG.y], [DOG.x + 202, DOG.y]]} label="eat?" size="xs" tone="warning" duration={1} delay={0.3} />}
      <Label x={CALLS_X} y={DOG.y + 50} size="xs" tone="danger" show={s === 2} delay={1.3}>
        not in Dog: look in the parent
      </Label>
      {s === 2 && <Travel key="up" path={[[DOG.x + 160, DOG.y - 66], [ANIMAL.x + 160, ANIMAL.y + 66]]} label="eat?" size="xs" tone="warning" absorb duration={0.9} delay={1.9} />}
      <Label x={CALLS_X} y={400} size="sm" mono tone="success" show={s === 2} delay={2.9}>
        → &quot;Rex eats&quot;
      </Label>

      {/* step 3: the shapes of inheritance */}
      {TYPES.map((t, i) => (
        <Graph key={t.title} nodes={t.nodes} edges={t.edges} r={30} directed show={s === 3} delay={i * 0.3} />
      ))}
      {TYPES.map((t, i) => (
        <Label key={`${t.title}-l`} x={t.cx} y={580} size="sm" weight={620} show={s === 3} delay={i * 0.3}>
          {t.title}
        </Label>
      ))}
      {TYPES.map((t, i) => (
        <Label key={`${t.title}-h`} x={t.cx} y={620} size="xs" tone="muted" show={s === 3} delay={i * 0.3 + 0.2}>
          {t.hint}
        </Label>
      ))}
      <Label x={500} y={690} size="xs" tone="faint" show={s === 3} delay={1.4}>
        arrows point from child to parent · hybrid = a mix of these
      </Label>

      {/* steps 4-5: the diamond */}
      <Graph nodes={diaNodes} edges={diaEdges} r={40} show={diamond} />
      <Label x={DIA.B[0] - 70} y={DIA.B[1]} anchor="end" size="sm" mono tone={pyOrder ? 'success' : 'danger'} show={diamond}>
        greet() → &quot;B&quot;
      </Label>
      <Label x={DIA.C[0] + 70} y={DIA.C[1]} anchor="start" size="sm" mono tone={pyOrder ? 'faint' : 'danger'} show={diamond}>
        greet() → &quot;C&quot;
      </Label>
      <Label x={DIA.A[0] + 70} y={DIA.A[1]} anchor="start" size="sm" mono tone="faint" show={diamond}>
        greet()
      </Label>
      <Label x={DIA.D[0]} y={DIA.D[1] + 75} size="sm" mono tone={pyOrder ? 'success' : 'danger'} show={diamond}>
        {pyOrder ? 'D().greet() → "B"' : 'D().greet() → ???'}
      </Label>
      {['Python: search D, B, C, A, first match wins', 'Java / C#: two parent classes not allowed', 'C++: you must name which parent'].map((t, i) => (
        <Label key={t} x={DIA.D[0]} y={DIA.D[1] + 130 + i * 36} size="sm" tone={i === 0 ? 'success' : 'muted'} show={pyOrder} delay={0.4 + i * 0.3}>
          {t}
        </Label>
      ))}

      <Label x={500} y={380} size="md" wrap={820} show={s === 6} delay={0.2}>
        Inheritance lets a child class reuse and extend a parent (is-a). Multiple inheritance risks the diamond problem: banned in Java, ordered in Python.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Parent, child and the diamond',
  steps: [
    { caption: 'Start with a **parent class**, `Animal`: every animal has a `name` and can `eat()`.', duration: 7500 },
    { caption: '`class Dog(Animal)` makes a **child class**. It writes only what is new, `bark()`, and gets `name` and `eat()` for free. This is an **is-a** relationship: a dog is an animal.', duration: 11500 },
    {
      caption: 'Call `d.eat()` on a dog. The language looks in `Dog` first, finds no `eat`, and moves up to `Animal`, where it finds one. Result: `"Rex eats"`.',
      duration: 12000,
    },
    { caption: 'Inheritance comes in shapes. **Single**: one child, one parent. **Multilevel**: a chain. **Hierarchical**: several children share a parent. **Multiple**: one child with two parents. A mix is called **hybrid**.', duration: 13000 },
    { caption: 'Multiple inheritance has a trap. `B` and `C` both inherit from `A` and both replace `greet()`. `D` inherits from both. Which `greet` should `D().greet()` run? This shape is the **diamond problem**.', duration: 12500 },
    {
      caption: 'Languages answer differently. **Java and C#** forbid two parent classes. **C++** makes you name the parent. **Python** searches in a fixed order, child first, then parents left to right: `D, B, C, A`, so it runs `B`\'s version.',
      duration: 14000,
      checkpoint: {
        prompt: 'In Python, class D(B, C) and both B and C define greet(). What does D().greet() return?',
        options: ['"B": parents are searched left to right', '"C": the last parent wins', 'An error: it is ambiguous'],
        answer: 0,
        explanation: 'Python looks in `D`, then `B`, then `C`, then `A`, and stops at the first match: `B`. Java would refuse the class entirely; C++ would ask you to say which parent you mean.',
      },
    },
    { caption: 'The interview answer: inheritance lets a child class reuse and extend a parent\'s fields and methods (is-a). Multiple inheritance risks the diamond problem, which Java avoids by banning it for classes and Python solves with a fixed search order.', duration: 11500 },
  ],
  Scene,
});

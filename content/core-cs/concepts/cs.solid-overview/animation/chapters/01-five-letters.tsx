'use client';
import { Arrow, Box, Label, SceneTitle, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   letter tiles ink (current letter accent) · "before" sketch: the problem danger
 *   "after" sketch: the fix success · ordinary classes ink · new or swapped-in class success
 */

type Pt = [number, number];
type B = { k: string; x: number; y: number; w: number; h: number; label: string; sub?: string; tone: Tone; glow?: boolean };
type Sketch = { name: string; rule: string; boxes: B[]; arrows: [Pt, Pt][]; notes: { x: number; y: number; text: string; tone: Tone }[] };

const LETTERS = ['S', 'O', 'L', 'I', 'D'];
const NAMES = ['Single responsibility', 'Open/closed', 'Liskov substitution', 'Interface segregation', 'Dependency inversion'];
const TILE_X = 100;
const tileY = (i: number) => 210 + i * 100;

const SK: Sketch[] = [
  {
    name: 'Single responsibility', rule: 'one reason to change',
    boxes: [
      { k: 'inv', x: 420, y: 420, w: 270, h: 150, label: 'Invoice', sub: 'total · email · save', tone: 'danger' },
      { k: 'calc', x: 790, y: 300, w: 250, h: 80, label: 'Calculator', tone: 'success' },
      { k: 'mail', x: 790, y: 420, w: 250, h: 80, label: 'Mailer', tone: 'success' },
      { k: 'repo', x: 790, y: 540, w: 250, h: 80, label: 'Repository', tone: 'success' },
    ],
    arrows: [], notes: [{ x: 420, y: 560, text: 'three jobs in one class', tone: 'danger' }],
  },
  {
    name: 'Open/closed', rule: 'extend by adding code, not editing it',
    boxes: [
      { k: 'area', x: 420, y: 410, w: 340, h: 190, label: '', tone: 'danger' },
      { k: 'shape', x: 795, y: 290, w: 200, h: 70, label: 'Shape', sub: 'area()', tone: 'ink' },
      { k: 'c', x: 685, y: 450, w: 105, h: 64, label: 'Circle', tone: 'ink' },
      { k: 'sq', x: 795, y: 450, w: 105, h: 64, label: 'Square', tone: 'ink' },
      { k: 'tri', x: 905, y: 450, w: 110, h: 64, label: 'Triangle', tone: 'success', glow: true },
    ],
    arrows: [[[685, 418], [760, 325]], [[795, 418], [795, 325]], [[905, 418], [830, 325]]],
    notes: [
      { x: 420, y: 360, text: 'if circle: …', tone: 'muted' }, { x: 420, y: 405, text: 'elif square: …', tone: 'muted' },
      { x: 420, y: 450, text: 'elif triangle: ← edit', tone: 'danger' }, { x: 795, y: 560, text: 'new shape = new class', tone: 'success' },
    ],
  },
  {
    name: 'Liskov substitution', rule: 'a subclass works wherever its parent does',
    boxes: [
      { k: 'rect', x: 420, y: 280, w: 220, h: 70, label: 'Rectangle', tone: 'ink' },
      { k: 'sqr', x: 420, y: 440, w: 220, h: 70, label: 'Square', tone: 'danger' },
      { k: 'shp', x: 790, y: 280, w: 200, h: 70, label: 'Shape', tone: 'ink' },
      { k: 'r2', x: 705, y: 440, w: 160, h: 70, label: 'Rectangle', tone: 'success' },
      { k: 's2', x: 880, y: 440, w: 150, h: 70, label: 'Square', tone: 'success' },
    ],
    arrows: [[[420, 405], [420, 315]], [[705, 405], [765, 315]], [[880, 405], [815, 315]]],
    notes: [{ x: 420, y: 560, text: 'width 5, height 4 → area 16 ✗', tone: 'danger' }, { x: 790, y: 560, text: 'siblings: no broken promise ✓', tone: 'success' }],
  },
  {
    name: 'Interface segregation', rule: 'many small interfaces, not one fat one',
    boxes: [
      { k: 'mach', x: 420, y: 280, w: 260, h: 80, label: 'Machine', sub: 'print · scan · fax', tone: 'ink' },
      { k: 'sp', x: 420, y: 450, w: 260, h: 80, label: 'SimplePrinter', sub: 'scan, fax: fake', tone: 'danger' },
      { k: 'pr', x: 685, y: 280, w: 105, h: 64, label: 'Printer', tone: 'ink' },
      { k: 'sc', x: 795, y: 280, w: 105, h: 64, label: 'Scanner', tone: 'ink' },
      { k: 'fx', x: 905, y: 280, w: 105, h: 64, label: 'Fax', tone: 'ink' },
      { k: 'sp2', x: 740, y: 450, w: 220, h: 80, label: 'SimplePrinter', sub: 'print only', tone: 'success' },
    ],
    arrows: [[[420, 410], [420, 320]], [[700, 410], [685, 312]]],
    notes: [{ x: 420, y: 560, text: 'forced to fake two methods', tone: 'danger' }, { x: 790, y: 560, text: 'implements only what it uses', tone: 'success' }],
  },
  {
    name: 'Dependency inversion', rule: 'depend on an abstraction',
    boxes: [
      { k: 'rep', x: 420, y: 280, w: 230, h: 70, label: 'ReportService', tone: 'ink' },
      { k: 'my', x: 420, y: 440, w: 230, h: 70, label: 'MySQLDatabase', tone: 'danger' },
      { k: 'rep2', x: 790, y: 280, w: 230, h: 64, label: 'ReportService', tone: 'ink' },
      { k: 'db', x: 790, y: 400, w: 230, h: 64, label: 'Database', sub: 'abstraction', tone: 'success' },
      { k: 'my2', x: 705, y: 530, w: 150, h: 64, label: 'MySQL', tone: 'ink' },
      { k: 'fake', x: 880, y: 530, w: 150, h: 64, label: 'Fake', tone: 'ink' },
    ],
    arrows: [[[420, 315], [420, 405]], [[790, 312], [790, 368]], [[705, 498], [760, 432]], [[880, 498], [820, 432]]],
    notes: [{ x: 420, y: 560, text: 'hard-wired to one database', tone: 'danger' }, { x: 790, y: 610, text: 'real or fake is passed in', tone: 'success' }],
  },
];

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const li = s >= 1 && s <= 5 ? s - 1 : -1;
  const sk = li >= 0 ? SK[li]! : null;

  return (
    <>
      <SceneTitle sub="five design principles, one goal: changes stay local">SOLID at a glance</SceneTitle>

      {LETTERS.map((L, i) => {
        const on = li === i || (s === 6 && i === 1);
        return (
          <g key={L}>
            <Box x={TILE_X} y={tileY(i)} w={84} h={80} label={L} labelSize="lg" tone={on ? (s === 6 ? 'success' : 'accent') : li >= 0 && li < i ? 'faint' : 'ink'} fill={on ? 'soft' : 'surface'} glow={on} glowTone={s === 6 ? 'success' : 'accent'} show={s <= 6} delay={s === 0 ? i * 0.3 : 0} />
            <Label x={170} y={tileY(i)} anchor="start" size="md" show={s === 0} delay={0.2 + i * 0.3}>{NAMES[i]}</Label>
          </g>
        );
      })}

      {sk && (
        <g key={sk.name}>
          <Label x={600} y={170} size="md" weight={650} tone="accent">{sk.name}</Label>
          <Label x={600} y={208} size="sm" tone="muted">{sk.rule}</Label>
          <Label x={420} y={248} size="xs" tone="danger">BEFORE</Label>
          <Label x={790} y={248} size="xs" tone="success" delay={1.6}>AFTER</Label>
          <g transform="translate(0, 30)">
          {sk.boxes.map((b) => {
            const after = b.x > 600;
            return <Box key={b.k} x={b.x} y={b.y} w={b.w} h={b.h} label={b.label} sub={b.sub} labelSize="sm" tone={b.tone} fill={b.tone === 'ink' ? 'surface' : 'soft'} glow={b.glow} glowTone="success" delay={after ? 1.8 : 0.3} />;
          })}
          {sk.arrows.map(([a, b], i) => (
            <Arrow key={i} from={a} to={b} tone="muted" trim={2} delay={a[0] > 600 ? 2.2 : 0.6} />
          ))}
          {sk.notes.map((n) => (
            <Label key={n.text} x={n.x} y={n.y} size="sm" mono={n.text.startsWith('if') || n.text.startsWith('elif')} tone={n.tone} delay={n.x > 600 ? 2.6 : 0.8}>{n.text}</Label>
          ))}
          </g>
        </g>
      )}

      <Box x={590} y={330} w={680} h={130} tone="ink" show={s === 6} />
      <Label x={590} y={330} size="sm" wrap={620} show={s === 6}>
        Adding PayPal means editing the long if/elif chain inside checkout().
      </Label>
      <Label x={590} y={480} size="sm" tone="success" wrap={660} show={s === 6} delay={0.8}>
        Open/closed: add a PayPal class with its own pay() method; checkout() just calls pay().
      </Label>

      <Label x={500} y={400} size="md" lineHeight={1.6} show={s === 7} delay={0.2}>
        {'S: one reason to change\nO: extend without editing\nL: subclasses keep the parent\'s promises\nI: small, focused interfaces\nD: depend on abstractions'}
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Five letters',
  steps: [
    { caption: '**SOLID** is an acronym for five design principles for object-oriented code. They all serve one goal: **low coupling and high cohesion**, so a change stays in one small place.', duration: 11000 },
    { caption: '**S, single responsibility**: a class should have one **reason to change**. An `Invoice` that totals, emails and saves has three. Split it into three focused classes.', duration: 11000 },
    { caption: '**O, open/closed**: open for extension, closed for modification. A new shape should not mean editing a working `if`/`elif` chain; each shape gets its own `area()`, so a `Triangle` is just a **new class**.', duration: 12500 },
    { caption: '**L, Liskov substitution**: a subclass must work **anywhere its parent is expected**. A `Square` that changes its width when you set its height breaks code written for `Rectangle`. Make them siblings instead.', duration: 12500 },
    { caption: '**I, interface segregation**: an **interface** is a list of methods a class promises to provide. A fat one forces a simple printer to fake `scan` and `fax`. Split it into small interfaces.', duration: 12000 },
    { caption: '**D, dependency inversion**: high-level code should depend on an **abstraction**, not on a concrete class. `ReportService` asks for any `Database`; the real one or a test fake is **passed in**.', duration: 12500 },
    {
      caption: 'Spot it: the payment `if`/`elif` chain is reopened for every new method. That breaks **open/closed**. Give each payment method its own class, and `checkout()` stays untouched.',
      duration: 11000,
      checkpoint: {
        prompt: 'Adding PayPal means editing the long if/elif chain inside `checkout()`. Which SOLID letter does this design break?',
        options: ['S, single responsibility', 'O, open/closed', 'L, Liskov substitution', 'D, dependency inversion'],
        answer: 1,
        explanation: 'Working code is modified for every new payment type. Open/closed says new behaviour should arrive as new code, such as a new PayPal class.',
      },
    },
    { caption: 'The interview answer: Single responsibility, Open/closed, Liskov substitution, Interface segregation, Dependency inversion. Together they keep changes local. They guide judgment; they are not laws.', duration: 11000 },
  ],
  Scene,
});

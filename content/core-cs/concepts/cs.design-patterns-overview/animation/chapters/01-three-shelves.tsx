'use client';
import { Box, Label, SceneTitle, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   creational shelf + cards info · structural shelf + cards warning · behavioural shelf + cards accent
 *   unsorted cards muted · the five most-asked patterns success (glow)
 */

type Fam = 'cre' | 'str' | 'beh';
const SHELF: Record<Fam, { x: number; title: string; sub: string; tone: Tone; step: number }> = {
  cre: { x: 180, title: 'Creational', sub: 'how objects are created', tone: 'info', step: 1 },
  str: { x: 500, title: 'Structural', sub: 'how objects are combined', tone: 'warning', step: 2 },
  beh: { x: 820, title: 'Behavioural', sub: 'how objects communicate', tone: 'accent', step: 3 },
};
// unsorted pile order (mixed on purpose)
const CARDS: { k: string; fam: Fam; slot: number; asked?: boolean }[] = [
  { k: 'Observer', fam: 'beh', slot: 0, asked: true },
  { k: 'Factory', fam: 'cre', slot: 1, asked: true },
  { k: 'Adapter', fam: 'str', slot: 0 },
  { k: 'Strategy', fam: 'beh', slot: 1, asked: true },
  { k: 'Singleton', fam: 'cre', slot: 0, asked: true },
  { k: 'Facade', fam: 'str', slot: 2 },
  { k: 'Command', fam: 'beh', slot: 2 },
  { k: 'Builder', fam: 'cre', slot: 2 },
  { k: 'Decorator', fam: 'str', slot: 1, asked: true },
];
const pileXY = (i: number): [number, number] => (i < 5 ? [110 + i * 195, 620] : [205 + (i - 5) * 195, 695]);
const slotXY = (fam: Fam, slot: number): [number, number] => [SHELF[fam].x, 340 + slot * 76];

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const shelves = s >= 1 && s <= 5;

  return (
    <>
      <SceneTitle sub="named, reusable solutions to recurring design problems">Design patterns</SceneTitle>

      <Box x={500} y={330} w={760} h={150} tone="ink" show={s === 0} />
      <Label x={500} y={305} size="md" weight={650} show={s === 0}>A design pattern</Label>
      <Label x={500} y={355} size="sm" tone="muted" wrap={700} show={s === 0} delay={0.4}>
        a named solution to a problem that keeps coming up: an idea, not code to paste
      </Label>

      {(Object.keys(SHELF) as Fam[]).map((f) => {
        const sh = SHELF[f];
        const on = shelves && s >= sh.step;
        return (
          <g key={f}>
            <Box x={sh.x} y={385} w={290} h={330} tone={sh.tone} glow={s === sh.step} glowTone={sh.tone} show={on} />
            <Label x={sh.x} y={248} size="sm" weight={650} tone={sh.tone} show={on}>{sh.title}</Label>
            <Label x={sh.x} y={278} size="xs" tone="muted" show={on}>{sh.sub}</Label>
          </g>
        );
      })}

      {CARDS.map((card, i) => {
        const sh = SHELF[card.fam];
        const sorted = s >= sh.step && s <= 5;
        const [x, y] = sorted ? slotXY(card.fam, card.slot) : pileXY(i);
        const asked = (s === 4 && card.asked) || (s === 5 && ['Decorator', 'Strategy', 'Factory', 'Observer'].includes(card.k));
        return (
          <Box
            key={card.k}
            x={x}
            y={y}
            w={sorted ? 240 : 180}
            h={58}
            label={card.k}
            labelSize="sm"
            tone={sorted ? (asked ? 'success' : sh.tone) : 'muted'}
            fill={sorted ? 'soft' : 'surface'}
            glow={asked}
            glowTone="success"
            show={s <= 5}
            delay={s === sh.step ? 0.4 + card.slot * 0.35 : 0}
          />
        );
      })}

      <Label x={500} y={150} size="sm" tone="success" wrap={880} show={s === 4} delay={0.4}>
        The five asked most in interviews; each has its own lesson.
      </Label>

      <Label x={500} y={620} size="sm" tone="success" wrap={880} show={s === 5} delay={0.4}>
        Decorator, Strategy: built on composition (has-a).
      </Label>
      <Label x={500} y={675} size="sm" tone="success" wrap={880} show={s === 5} delay={1}>
        Factory, Observer: callers depend on an abstraction, not a concrete class.
      </Label>

      <Label x={500} y={300} size="md" wrap={840} show={s === 6} delay={0.2}>
        Use a pattern when its problem actually appears.
      </Label>
      <Label x={500} y={390} size="sm" tone="muted" wrap={840} show={s === 6} delay={0.8}>
        Forcing patterns into simple code breaks KISS and YAGNI. In Python a strategy can simply be a function you pass in.
      </Label>

      <Label x={500} y={380} size="md" wrap={840} show={s === 7} delay={0.2}>
        A design pattern is a named, reusable solution to a recurring problem. Creational: creating objects. Structural: combining them. Behavioural: how they communicate.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Three shelves',
  steps: [
    { caption: 'A **design pattern** is a named, reusable solution to a design problem that keeps coming up. It is an idea with roles and trade-offs, not code to paste. Its name becomes **shared vocabulary**: "use an observer here" says a whole design.', duration: 12500 },
    { caption: 'Patterns sort into three families. **Creational** patterns control how objects get **created**: Singleton (exactly one instance), Factory (pick which class to build), Builder (assemble step by step).', duration: 12000 },
    { caption: '**Structural** patterns control how objects are **combined**: Adapter (make one interface fit another), Decorator (wrap an object to add behaviour), Facade (one simple front for a complex subsystem).', duration: 12000 },
    {
      caption: '**Behavioural** patterns organise how objects **communicate** and share work: Observer (a subject notifies its subscribers), Strategy (swap an algorithm at runtime), Command (a request wrapped as an object).',
      duration: 12500,
      checkpoint: {
        prompt: 'Observer: when a subject changes, it notifies every subscribed object. Which shelf does it belong on?',
        options: ['Creational', 'Structural', 'Behavioural'],
        answer: 2,
        explanation: 'Observer is about how objects talk to each other, not how they are created or put together, so it is behavioural.',
      },
    },
    { caption: 'Five patterns come up most in interviews: **Singleton**, **Factory**, **Decorator**, **Observer** and **Strategy**. Each has its own lesson.', duration: 9000 },
    { caption: 'Patterns are SOLID ideas put to work: Decorator and Strategy use composition; Factory and Observer let code depend on abstractions.', duration: 9000 },
    { caption: 'A caution: use a pattern when its problem actually appears. Forcing patterns into simple code breaks KISS and YAGNI, and in Python some shrink to a plain function.', duration: 10000 },
    { caption: 'The interview answer: a design pattern is a named, reusable solution to a recurring design problem. Creational patterns create objects, structural patterns combine them, behavioural patterns organise how they communicate.', duration: 11000 },
  ],
  Scene,
});

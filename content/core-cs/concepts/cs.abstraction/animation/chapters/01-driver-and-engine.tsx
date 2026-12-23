'use client';
import { Box, CodeBlock, Label, SceneTitle, Swimlane, Table, Travel, defineChapter, useLessonClock } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   driver (the caller) muted · the interface the driver sees accent
 *   hidden internals faint, dashed · a call in flight warning · works / unchanged success
 */

const DRIVER = { x: 150, y: 420 };
const IFACE = { x: 520, y: 420 };
const HOOD = { x: 805, y: 445 };
const PARTS_Y = [345, 445, 545];

const CODE = `class Car:
    def drive(self, speed):
        self._inject_fuel(speed)
        self._fire_spark_plugs()
        self._shift_gear(speed)`;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const diagram = s <= 3;
  const electric = s >= 3;
  const parts = electric ? ['battery', 'electric motor', 'one fixed gear'] : ['inject fuel', 'fire spark plugs', 'shift gear'];
  const peek = s === 1 || s === 2 || s === 3;

  return (
    <>
      <SceneTitle sub="show what it does, hide how it does it">Abstraction</SceneTitle>

      <Box x={DRIVER.x} y={DRIVER.y} w={210} h={110} label="driver" sub="the caller" tone="muted" show={diagram} />
      <Swimlane x={340} y={170} w={620} h={500} title="Car" sub={electric ? 'new insides, same controls' : 'one object'} tone="ink" show={diagram} />

      {/* the interface: the only thing the driver touches */}
      <Box x={IFACE.x} y={IFACE.y} w={250} h={150} tag="what the driver sees" label="drive(speed)" sub="wheel + pedals" mono labelSize="sm" tone="accent" fill="soft" show={diagram} glow={s === 0 || s === 3} glowTone={s === 3 ? 'success' : 'accent'} />

      {/* the hidden internals */}
      <Box x={HOOD.x} y={HOOD.y} w={270} h={370} tag="under the hood (hidden)" tone="faint" fill="none" dashed show={diagram} opacity={peek ? 1 : 0.45} />
      {parts.map((p, i) => (
        <Box key={`${electric ? 'e' : 'p'}-${i}`} x={HOOD.x} y={PARTS_Y[i]!} w={220} h={70} label={p} labelSize="sm" tone="faint" fill="surface" show={diagram} opacity={peek ? 1 : 0.35} delay={s === 3 ? 0.3 + i * 0.15 : 0} />
      ))}

      {/* step 1: one call fans out into many hidden steps */}
      {(s === 1 || s === 3) && <Travel key={`call-${s}`} path={[[DRIVER.x + 105, DRIVER.y], [IFACE.x - 125, IFACE.y]]} label="drive(60)" size="xs" tone="warning" absorb duration={0.9} delay={s === 3 ? 1 : 0.2} />}
      {(s === 1 || s === 3) &&
        PARTS_Y.map((py, i) => <Travel key={`fan-${s}-${i}`} path={[[IFACE.x + 125, IFACE.y], [HOOD.x - 110, py]]} size="xs" tone="warning" w={18} h={18} absorb duration={0.6} delay={(s === 3 ? 2 : 1.2) + i * 0.25} />)}
      <Label x={IFACE.x} y={IFACE.y + 125} size="xs" tone="muted" show={s === 1} delay={2.2}>
        1 call → 3 hidden steps
      </Label>

      <Label x={DRIVER.x} y={DRIVER.y + 95} size="xs" tone="faint" show={s === 2}>
        knows only drive()
      </Label>
      <Label x={DRIVER.x} y={DRIVER.y + 95} size="xs" tone="success" show={s === 3} delay={2.6}>
        same call, still works
      </Label>

      {/* step 4: the same idea in code */}
      <CodeBlock x={110} y={170} w={780} lineH={40} code={CODE} highlight={[2]} highlightTone="accent" show={s === 4} />
      <Label x={500} y={440} size="sm" tone="accent" show={s === 4} delay={0.4}>
        interface: drive(speed), what callers rely on
      </Label>
      <Label x={500} y={490} size="sm" tone="muted" show={s === 4} delay={0.8}>
        _helpers: the how, free to change
      </Label>

      <Table
        x={50}
        y={180}
        columns={['', 'abstraction', 'encapsulation']}
        colW={[170, 330, 400]}
        rowH={64}
        rows={[
          ['hides', 'complexity', 'data'],
          ['question', 'what to show?', 'who may touch it?'],
          ['tool', 'a small interface', 'private fields + methods'],
          ['example', 'car.drive()', 'private balance'],
        ]}
        highlightCols={{ 1: 'accent' }}
        show={s === 5}
      />

      <Label x={500} y={380} size="md" wrap={820} show={s === 6} delay={0.2}>
        Abstraction exposes what an object does through a small interface and hides how. It hides complexity; encapsulation hides data.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'What the driver sees',
  steps: [
    { caption: '**Abstraction** means showing only *what* something does and hiding *how*. A driver sees a wheel and pedals, here one method: `drive(speed)`. That small surface is the car\'s **interface**.', duration: 11000 },
    { caption: 'One call, `drive(60)`, fans out into many hidden steps: inject fuel, fire the spark plugs, shift gear. The driver never calls any of them directly.', duration: 10500 },
    { caption: 'The driver\'s knowledge stops at `drive()`. That keeps the caller simple: it thinks in "drive", not in twenty engine steps.', duration: 8500 },
    {
      caption: 'Now the maker swaps the petrol engine for an electric motor. Everything under the hood changes, yet the driver still calls `drive(60)` and it still works.',
      duration: 12000,
      checkpoint: {
        prompt: 'The car maker replaces the petrol engine with an electric motor inside drive(). What must the driver\'s code change?',
        options: ['Nothing: it still calls drive(60)', 'It must call the battery and motor itself', 'It must be rewritten for the new car'],
        answer: 0,
        explanation: 'The driver depends only on the interface, `drive(speed)`. Everything behind it is free to change; that freedom is the payoff of abstraction.',
      },
    },
    { caption: 'In code: `drive(speed)` is the interface callers rely on. The helpers start with an underscore, Python\'s signal for "internal": they are the *how*, and they can change any time.', duration: 10500 },
    { caption: 'The classic follow-up. **Abstraction** hides complexity: a design choice about what to show. **Encapsulation** hides data: private fields behind methods. Encapsulation is one tool for building a clean abstraction.', duration: 12500 },
    { caption: 'The interview answer: abstraction exposes what an object does through a small interface and hides how it works. It hides complexity, while encapsulation hides data.', duration: 9000 },
  ],
  Scene,
});

'use client';
import { Arrow, Box, Label, SceneTitle, Travel, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   interfaces (promised methods) info · classes that implement them ink
 *   faked method / runtime crash danger · real implementation, contained change success
 *   a change request warning
 */

type Pt = [number, number];
const METHODS = ['print', 'scan', 'fax'];
const FAT: Pt[] = [[370, 275], [500, 275], [630, 275]];
const ROLE: Pt[] = [[220, 275], [500, 275], [780, 275]];
const ROLE_NAMES = ['Printer', 'Scanner', 'Fax'];
const SIMPLE: Pt = [220, 540];
const OFFICE: Pt = [780, 540];

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const split = s >= 4 && s <= 6;
  const diagram = s <= 6;
  const chip = (i: number) => (split ? ROLE[i]! : FAT[i]!);

  const simpleTone: Tone = s === 3 ? 'danger' : s >= 4 ? 'success' : 'ink';

  return (
    <>
      <SceneTitle sub="no class should depend on methods it does not use">Interface segregation</SceneTitle>

      {/* interfaces */}
      <Box x={500} y={260} w={460} h={130} tone="info" show={diagram && !split} />
      <Label x={500} y={218} size="sm" weight={650} tone="info" show={diagram && !split}>Machine (interface)</Label>
      {ROLE_NAMES.map((n, i) => (
        <g key={n}>
          <Box x={ROLE[i]![0]} y={260} w={200} h={130} tone={s === 6 && i === 2 ? 'warning' : 'info'} glow={s === 6 && i === 2} glowTone="warning" show={split} delay={0.2} />
          <Label x={ROLE[i]![0]} y={218} size="sm" weight={650} tone="info" show={split} delay={0.4}>{n}</Label>
        </g>
      ))}
      {METHODS.map((m, i) => (
        <Box key={m} x={chip(i)[0]} y={chip(i)[1]} w={112} h={54} label={`${m}()`} labelSize="sm" mono tone="info" fill="soft" show={diagram} />
      ))}

      {/* implementing classes */}
      <Box x={SIMPLE[0]} y={SIMPLE[1]} w={300} h={110} label="SimplePrinter" sub={s >= 4 ? 'print only' : 'can only print'} labelSize="sm" tone={simpleTone} glow={s === 3} glowTone="danger" show={diagram && s >= 2} />
      <Box x={OFFICE[0]} y={OFFICE[1]} w={300} h={110} label="OfficeMachine" sub="prints, scans, faxes" labelSize="sm" tone={s === 6 ? 'warning' : 'ink'} show={diagram && s >= 1} />

      {/* implements arrows: before split all go to Machine */}
      <Arrow from={[OFFICE[0], OFFICE[1] - 55]} to={[640, 325]} trim={4} tone="success" show={s >= 1 && s <= 3} />
      <Arrow from={[SIMPLE[0], SIMPLE[1] - 55]} to={[360, 325]} trim={4} tone={s >= 2 ? 'danger' : 'muted'} show={s >= 2 && s <= 3} />
      <Label x={SIMPLE[0]} y={640} size="sm" tone="danger" wrap={400} show={s === 2 || s === 3} delay={0.6}>
        scan, fax: raise NotImplementedError
      </Label>
      <Label x={OFFICE[0]} y={640} size="sm" tone="success" show={s >= 1 && s <= 3} delay={0.6}>implements all three ✓</Label>

      {s === 3 && <Travel key="call" path={[[520, 440], [SIMPLE[0] + 150, SIMPLE[1]]]} label="machine.scan(doc)" tone="danger" absorb duration={1.4} delay={0.3} />}
      <Label x={500} y={705} size="sm" tone="danger" wrap={900} show={s === 3} delay={1.8}>
        The type said Machine, so scan() looked safe. It crashed at runtime.
      </Label>

      {/* after split */}
      <Arrow from={[SIMPLE[0], SIMPLE[1] - 55]} to={[SIMPLE[0], 325]} trim={4} tone="success" show={s >= 5 && split} delay={0.3} />
      {ROLE.map((p, i) => (
        <Arrow key={`o${i}`} from={[OFFICE[0] + (i - 1) * 60, OFFICE[1] - 55]} to={[p[0] + (i - 1) * 20, 325]} trim={4} tone="muted" show={s >= 5 && split} delay={0.5 + i * 0.2} />
      ))}
      <Label x={500} y={660} size="sm" tone="success" wrap={880} show={s === 5} delay={1.2}>
        Each class implements only the roles it really has. No faked methods.
      </Label>
      {s === 6 && <Travel key="chg" path={[[960, 160], [ROLE[2]![0] + 60, 200]]} label="fax change" tone="warning" absorb duration={1} delay={0.2} />}
      <Label x={500} y={660} size="sm" tone="success" wrap={880} show={s === 6} delay={1.4}>
        Fax changes: only OfficeMachine is touched. SimplePrinter never notices.
      </Label>

      <Label x={500} y={380} size="md" wrap={840} show={s === 7} delay={0.2}>
        Don't force classes to depend on methods they don't use. Split fat interfaces into small role interfaces.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Split the fat interface',
  steps: [
    { caption: 'An **interface** is a list of methods a class promises to provide. In Python it is an abstract base class. `Machine` promises three: `print`, `scan` and `fax`.', duration: 10000 },
    { caption: 'A big `OfficeMachine` really does all three, so implementing `Machine` is easy.', duration: 7500 },
    { caption: 'A `SimplePrinter` can only print. To be a `Machine` it must still write `scan` and `fax`, so it **fakes** them: they just raise `NotImplementedError`.', duration: 11000 },
    { caption: 'Code that holds a `Machine` trusts the promise and calls `scan()`. Given a `SimplePrinter`, it **crashes at runtime**. The type no longer tells the truth about what the object can do.', duration: 12000 },
    { caption: 'The **interface segregation principle**: no class should be forced to depend on methods it does not use. Split the fat interface by **role**: `Printer`, `Scanner`, `Fax`.', duration: 11000 },
    { caption: '`SimplePrinter` implements `Printer` only. `OfficeMachine` implements all three. A function that scans asks for a `Scanner`, so it can never be handed a printer that cannot scan.', duration: 12000 },
    {
      caption: 'The `fax` method gains a parameter. Only classes that implement `Fax` change: `OfficeMachine`. `SimplePrinter` is never touched, because it never promised to fax.',
      duration: 11500,
      checkpoint: {
        prompt: 'After the split, the `fax` method gains a new parameter. Which classes must be edited?',
        options: ['SimplePrinter and OfficeMachine', 'Only OfficeMachine', 'Only SimplePrinter', 'Every class that prints'],
        answer: 1,
        explanation: 'Only classes that implement Fax depend on it. SimplePrinter implements Printer alone, so the change cannot reach it.',
      },
    },
    { caption: 'The interview answer: ISP says don\'t force classes to depend on methods they don\'t use. Split fat interfaces into small role interfaces, so nothing is faked and changes stay local.', duration: 10000 },
  ],
  Scene,
});

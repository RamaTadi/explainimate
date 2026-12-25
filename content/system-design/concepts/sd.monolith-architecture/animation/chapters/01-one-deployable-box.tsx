'use client';
import { Arrow, Box, Label, NetNode, SceneTitle, Table, Travel, defineChapter, useLessonClock, type Point, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   the monolith (one deployable) accent · modules ink · database success
 *   calls and writes in flight warning · a changed module warning · a crash danger
 */

const APP_X = 420;
const APP_Y = 380;
const MODS: { id: string; x: number; y: number }[] = [
  { id: 'users', x: 300, y: 320 },
  { id: 'catalog', x: 540, y: 320 },
  { id: 'orders', x: 300, y: 450 },
  { id: 'payments', x: 540, y: 450 },
];
const DB: Point = [APP_X, 640];
const NOTE_X = 850;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const single = s <= 3 || s === 5;
  const crashed = s === 5;
  const appTone: Tone = crashed ? 'danger' : 'accent';
  const modTone = (id: string): Tone => {
    if (crashed) return id === 'catalog' ? 'danger' : 'muted';
    if (s === 3 && id === 'payments') return 'warning';
    if ((s === 1 || s === 2) && (id === 'orders' || id === 'payments')) return 'ink';
    return s === 0 ? 'ink' : 'muted';
  };

  return (
    <>
      <SceneTitle sub="one codebase, one process, one database">A monolith</SceneTitle>

      {/* the one deployable */}
      <Box x={APP_X} y={APP_Y} w={520} h={300} tone={appTone} fill="soft" tag={s >= 3 ? 'shop-app v2' : 'shop-app v1'} glow={s === 3} glowTone="accent" delay={s === 3 ? 1.6 : 0} show={single} />
      {MODS.map((m) => (
        <Box key={m.id} x={m.x} y={m.y} w={200} h={84} label={m.id} mono labelSize="sm" tone={modTone(m.id)} fill="surface" glow={(s === 3 && m.id === 'payments') || (crashed && m.id === 'catalog')} glowTone={crashed ? 'danger' : 'warning'} show={single} />
      ))}
      <NetNode kind="db" x={DB[0]} y={DB[1]} size={80} label="one database" tone="success" show={single} />
      <Arrow from={[APP_X, 532]} to={[APP_X, 596]} tone="faint" head="both" show={single} />

      {/* step 1: an in-process call */}
      {s === 1 && <Travel key="call" path={[[400, 450], [440, 450]]} label="charge()" size="xs" duration={0.8} delay={0.6} glow absorb />}
      <Label x={NOTE_X} y={300} size="xs" anchor="middle" mono show={s === 1} delay={0.2}>
        payments.charge(order)
      </Label>
      <Label x={NOTE_X} y={380} size="xs" anchor="middle" tone="muted" wrap={250} show={s === 1} delay={1.4}>
        a function call in the same process: no network, nothing to lose
      </Label>

      {/* step 2: one transaction */}
      {s === 2 && <Travel key="tx-o" path={[[300, 492], [300, 560], [APP_X - 30, 560], [APP_X - 30, 600]]} label="order" size="xs" duration={1.2} delay={0.4} absorb />}
      {s === 2 && <Travel key="tx-p" path={[[540, 492], [540, 560], [APP_X + 30, 560], [APP_X + 30, 600]]} label="charge" size="xs" duration={1.2} delay={0.4} absorb />}
      <Label x={NOTE_X} y={560} size="sm" anchor="middle" tone="success" wrap={250} show={s === 2} delay={1.8}>
        one transaction: both saved, or neither
      </Label>

      {/* step 3: any change redeploys everything */}
      <Label x={NOTE_X} y={450} size="xs" anchor="middle" tone="warning" show={s === 3} delay={0.3}>
        1 line changed in payments
      </Label>
      <Label x={NOTE_X} y={300} size="sm" anchor="middle" tone="accent" wrap={250} show={s === 3} delay={1.8}>
        the whole app is rebuilt and restarted
      </Label>

      {/* step 4: it scales as a whole */}
      <NetNode kind="lb" x={110} y={400} size={80} label="load balancer" show={s === 4} />
      {[0, 1, 2].map((i) => (
        <Box key={`copy-${i}`} x={480} y={240 + i * 130} w={360} h={96} label="shop-app" sub="users · catalog · orders · payments" labelSize="sm" tone="accent" fill="soft" show={s === 4} delay={0.3 + i * 0.3} />
      ))}
      {[0, 1, 2].map((i) => (
        <Arrow key={`lb-${i}`} from={[155, 400]} to={[296, 240 + i * 130]} tone="faint" show={s === 4} delay={0.4 + i * 0.3} />
      ))}
      {[0, 1, 2].map((i) => (
        <Arrow key={`db-${i}`} from={[664, 240 + i * 130]} to={[812, 370]} tone="faint" show={s === 4} delay={0.9} />
      ))}
      <NetNode kind="db" x={860} y={370} size={80} label="one database" tone="success" show={s === 4} delay={0.6} />
      <Label x={480} y={660} size="xs" tone="muted" show={s === 4} delay={1.5}>
        only the catalog is busy, but every copy carries all four modules
      </Label>

      {/* step 5: one crash stops everything */}
      <Label x={NOTE_X} y={320} size="sm" anchor="middle" tone="danger" wrap={250} show={crashed} delay={0.3}>
        catalog leaks memory
      </Label>
      <Label x={NOTE_X} y={420} size="xs" anchor="middle" tone="danger" wrap={250} show={crashed} delay={1.4}>
        the process dies: checkout is down too
      </Label>

      <Table
        x={70}
        y={190}
        columns={['strengths', 'costs as it grows']}
        colW={[430, 430]}
        rowH={62}
        rows={[
          ['one build, one deploy', 'any change redeploys all'],
          ['fast in-process calls', 'scales only as a whole'],
          ['single transactions', 'one crash stops all'],
          ['one log, easy debugging', 'boundaries blur'],
        ]}
        highlightCols={{ 0: 'success' }}
        show={s === 6}
      />
      <Label x={500} y={560} size="sm" tone="muted" wrap={820} show={s === 6} delay={0.6}>
        Keep clear module boundaries: a modular monolith.
      </Label>

      <Label x={500} y={380} size="md" wrap={820} show={s === 7} delay={0.2}>
        A monolith is one deployable unit with every module inside: simple to build, deploy and debug, but it changes, scales and fails as a whole.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'One deployable box',
  steps: [
    { caption: 'An online shop built as a **monolith**: its modules (users, catalog, orders, payments) live in one codebase, are built into **one deployable** and run as one program against one database.', duration: 10500 },
    { caption: 'When orders needs payments, it simply calls a function in the **same process**. No network is involved, so the call is fast and cannot time out or get lost.', duration: 10000 },
    { caption: 'Saving the order and recording the charge go to the same database in **one transaction**: both are saved, or neither is. No half-finished orders.', duration: 10000 },
    {
      caption: 'A developer changes one line in payments. The deployable is the whole app, so the **whole app** is rebuilt and restarted as version 2.',
      duration: 10500,
      checkpoint: {
        prompt: 'One line changes in the payments module. What has to be deployed?',
        options: ['Only the payments module', 'The whole application'],
        answer: 1,
        explanation: 'A monolith is one deployable unit, so any change ships as a new version of the entire app.',
      },
    },
    { caption: 'To handle more traffic you run more copies behind a load balancer. That works well, but each copy carries **every** module, even if only the catalog is busy.', duration: 10500 },
    { caption: 'The shared process is also a shared fate: a memory leak in the catalog kills the process, and checkout goes down with it.', duration: 9500 },
    { caption: 'Strengths: simple to build, deploy, test and debug, fast calls, single transactions. Costs as it grows: whole-app redeploys, scaling as one unit, shared failure, blurring boundaries. Clear module boundaries keep it healthy.', duration: 12000 },
    { caption: 'The interview answer: a monolith is one deployable unit with every module and usually one database. It is the simple default; its costs are that it deploys, scales and fails as a whole.', duration: 10000 },
  ],
  Scene,
});

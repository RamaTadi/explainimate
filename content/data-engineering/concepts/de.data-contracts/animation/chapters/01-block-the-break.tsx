'use client';
import { Box, CodeBlock, Label, NetNode, SceneTitle, Table, Travel, defineChapter, useLessonClock, type Point, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   producer ink · contract and its check accent · consumers info
 *   proposed change in flight warning · passes success · breaks or blocked danger
 */

const PROD: Point = [110, 270];
const GATE: Point = [500, 270];
const CONS = [
  { key: 'rev', y: 180, label: 'revenue pipeline' },
  { key: 'fin', y: 325, label: 'finance dashboard' },
];
const CX = 880;

const BASE = `dataset: orders
owner: orders-team
columns:
  order_id: {type: integer, required: true, unique: true}
  amount:   {type: decimal, required: true}
  currency: {type: text,    required: true}`;
const WITH_COUPON = `${BASE}
  coupon:   {type: text,    required: false}`;

type Gate = { sub: string; tone: Tone } | null;
const GATE_STATE: Record<number, Gate> = {
  1: { sub: 'not running yet', tone: 'muted' },
  2: { sub: 'compatible: passes', tone: 'success' },
  3: { sub: 'breaking: blocked', tone: 'danger' },
  4: null,
};

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const scene = s <= 4;
  const gate = s >= 2 && s <= 3 ? c.pick(GATE_STATE) : null;
  const consTone: Tone = s === 0 ? 'danger' : 'info';
  const consSub = s === 0 ? 'amount not found' : s === 2 ? 'still works' : s === 3 ? 'never saw it' : s === 4 ? 'moving to v2' : 'reads orders';

  return (
    <>
      <SceneTitle sub="producer and consumers agree, a check enforces it">Data contracts</SceneTitle>

      <NetNode kind="server" x={PROD[0]} y={PROD[1]} size={90} label="orders team" sub="producer" show={scene} />
      {CONS.map((cn, i) => (
        <NetNode key={cn.key} kind={i === 0 ? 'function' : 'client'} x={CX} y={cn.y} size={78} label={cn.label} sub={consSub} tone={consTone} glow={s === 0} show={scene} />
      ))}

      {/* no contract: the rename goes straight through */}
      {s === 0 && CONS.map((cn, i) => <Travel key={`raw${cn.key}`} path={[[PROD[0] + 50, PROD[1]], [GATE[0], PROD[1]], [CX - 50, cn.y]]} label="amount → total" tone="warning" absorb delay={0.6 + i * 0.3} duration={1.6} />)}
      <Label x={500} y={510} size="sm" tone="danger" wrap={820} show={s === 0} delay={2.2}>
        the producer's app works; the consumers find out at night, from a broken job
      </Label>

      {/* the gate */}
      <Box x={GATE[0]} y={GATE[1]} w={250} h={84} label="contract check" sub={gate?.sub ?? 'in the producer\'s CI'} tone={gate?.tone ?? 'accent'} fill="soft" glow={!!gate} glowTone={gate?.tone} show={s >= 1 && s <= 3} delay={s === 2 || s === 3 ? 1.4 : 0} />

      {/* the contract file */}
      <CodeBlock
        x={40}
        y={450}
        w={920}
        lineH={36}
        lang="bash"
        code={s === 2 ? WITH_COUPON : BASE}
        highlight={c.pick({ 1: [], 2: [7], 3: [5], 4: [] })}
        highlightTone={s === 3 ? 'danger' : 'success'}
        show={s >= 1 && s <= 3}
        delay={s === 1 ? 0.5 : 0}
      />

      {/* proposal 1: add an optional column */}
      {s === 2 && <Travel key="p1" path={[[PROD[0] + 50, PROD[1]], [GATE[0] - 125, GATE[1]]]} label="+ coupon, optional" tone="warning" absorb duration={1.2} />}
      {s === 2 && CONS.map((cn, i) => <Travel key={`ok${cn.key}`} path={[[GATE[0] + 125, GATE[1]], [CX - 45, cn.y]]} label="ships" tone="success" absorb delay={2 + i * 0.3} duration={1} />)}

      {/* proposal 2: rename */}
      {s === 3 && <Travel key="p2" path={[[PROD[0] + 50, PROD[1]], [GATE[0] - 125, GATE[1]]]} label="rename amount" tone="warning" absorb duration={1.2} />}
      <Label x={GATE[0]} y={GATE[1] - 70} size="sm" tone="danger" show={s === 3} delay={1.8}>
        merge refused
      </Label>

      {/* the safe way to break */}
      <Table
        x={100}
        y={490}
        label="breaking change, done safely"
        columns={['version', 'columns', 'status']}
        colW={[170, 400, 230]}
        rowH={56}
        rows={[
          ['orders v1', 'order_id, amount, currency', 'retire later'],
          ['orders v2', 'order_id, total, currency', 'new, alongside'],
        ]}
        highlightRows={{ 1: 'accent' }}
        show={s === 4}
        delay={0.3}
      />
      {s === 4 && CONS.map((cn, i) => <Travel key={`v2${cn.key}`} path={[[PROD[0] + 50, PROD[1]], [CX - 45, cn.y]]} label="v2" tone="success" absorb delay={1 + i * 0.4} duration={1.4} />)}

      {/* summary */}
      <Box x={500} y={400} w={880} h={300} tone="accent" fill="soft" show={s === 5}>
        <Label y={-100} size="md">a data contract: schema, rules and owner, in a file</Label>
        <Label y={-45} size="sm" tone="muted">checked in the producer's CI on every change</Label>
        <Label y={5} size="sm" tone="success">compatible (add optional column): passes</Label>
        <Label y={50} size="sm" tone="danger">breaking (rename, drop, retype): blocked</Label>
        <Label y={100} size="sm" tone="muted">really needed? publish v2 alongside, then retire v1</Label>
      </Box>
    </>
  );
}

export default defineChapter({
  title: 'Block the breaking change',
  steps: [
    { caption: 'Without a contract: the orders team renames `amount` to `total` and deploys. Their app works. That night both consumers fail with "column amount not found".', duration: 10000 },
    { caption: 'A **data contract** is a file both sides agree on: the dataset, its owner, each column\'s type, and which are required. It lives next to the producer\'s code and is versioned with it.', duration: 11000 },
    { caption: 'A **contract check** runs in the producer\'s **CI**, the automatic checks on every change before it is merged. Adding an optional `coupon` column is **compatible**: old consumers keep working, so it passes and ships.', duration: 12000 },
    {
      caption: 'Renaming `amount` is **breaking**: consumers reading `amount` would fail. The check fails, the merge is refused, and no consumer ever sees the change.',
      duration: 11000,
      checkpoint: {
        prompt: 'Now the producer proposes renaming amount to total. What does the contract check do?',
        options: ['Lets it through and warns consumers', 'Blocks the change before it is merged', 'Renames the column in every consumer'],
        answer: 1,
        explanation: 'A rename breaks every consumer that reads amount, so the check fails in CI and the change cannot ship.',
      },
    },
    { caption: 'If the rename is really needed, the producer publishes **orders v2** alongside v1. Consumers move over at their own pace, and v1 is retired once nobody reads it.', duration: 11000 },
    { caption: 'The interview answer: a data contract is a versioned agreement on schema, rules and owner. A check in the producer\'s CI passes compatible changes and blocks breaking ones, so breaks are caught at the source.', duration: 11000 },
  ],
  Scene,
});

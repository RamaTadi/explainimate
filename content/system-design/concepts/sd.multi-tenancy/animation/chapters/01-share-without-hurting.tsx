'use client';
import { Arrow, Box, Label, Meter, NetNode, SceneTitle, Table, Travel, defineChapter, useLessonClock, type Point, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   tenants A and B info · tenant C (the noisy one) warning · the shared system accent
 *   per-tenant limit success · slow responses and rejected requests danger
 * Latency and CPU levels and the limit are illustrative.
 */

const TEN = [
  { id: 'A', y: 250 },
  { id: 'B', y: 430 },
  { id: 'C', y: 610 },
];
const T_X = 110;
const POOL: Point = [500, 430];
const GATE_X = 300;
const M_X = 700;
const pathFrom = (y: number): Point[] => [[T_X + 44, y], [GATE_X - 20, y], [POOL[0] - 62, POOL[1]]];

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const diagram = s === 0 || s === 2 || s === 3 || s === 5;
  const noisy = s === 2 || s === 3;
  const limited = s === 3;
  const silo = s === 5;
  const tTone = (id: string): Tone => (id === 'C' && (noisy || silo) ? 'warning' : 'info');
  const latency = (id: string) => (s === 2 ? (id === 'C' ? 0.75 : 0.85) : limited && id === 'C' ? 0.3 : 0.15);
  const latTone: Tone = s === 2 ? 'danger' : 'success';

  return (
    <>
      <SceneTitle sub="many customers, one system">Multi-tenancy</SceneTitle>

      {TEN.map((t) => (
        <NetNode key={t.id} kind="user" x={T_X} y={t.y} size={80} label={`tenant ${t.id}`} tone={tTone(t.id)} glow={t.id === 'C' && s === 2} show={diagram} />
      ))}
      {TEN.map((t) => (
        <Arrow key={`a-${t.id}`} from={[T_X + 44, t.y]} to={[POOL[0] - 64, POOL[1] + (t.y - 430) / 6]} tone="faint" show={diagram && !(silo && t.id === 'C')} />
      ))}

      {/* the shared system */}
      <NetNode kind="server" x={POOL[0]} y={POOL[1]} size={120} label="shared app + database" tone="accent" glow={s === 2} show={diagram} />
      <Meter x={400} y={570} w={200} value={s === 2 ? 0.96 : 0.4} tone={s === 2 ? 'danger' : 'accent'} label="shared CPU" valueLabel={s === 2 ? 'full' : 'ok'} duration={1.6} delay={s === 2 ? 1 : 0} show={diagram && !silo} />

      {/* steady traffic */}
      {(s === 0 || s === 3) && TEN.map((t, i) => <Travel key={`r-${s}-${t.id}`} path={pathFrom(t.y)} label={t.id} size="xs" tone={tTone(t.id)} duration={1.4} delay={0.3 + i * 0.25} absorb />)}

      {/* step 1: tenant_id on every row */}
      <Table x={295} y={200} columns={['tenant_id', 'invoice', 'amount']} colW={[150, 130, 130]} rowH={44} rows={[['A', 'inv-1', '120'], ['B', 'inv-2', '75'], ['A', 'inv-3', '40']]} highlightRows={{ 0: 'info', 2: 'info' }} label="invoices (shared table)" show={s === 1} />
      <Label x={505} y={430} size="xs" mono show={s === 1} delay={0.6}>
        … WHERE tenant_id = &apos;A&apos;
      </Label>
      <Label x={505} y={490} size="xs" tone="danger" wrap={420} show={s === 1} delay={1.4}>
        forget the filter once, and B sees A&apos;s invoices
      </Label>
      <Label x={505} y={555} size="xs" tone="muted" wrap={420} show={s === 1} delay={2}>
        so add it centrally, from the logged-in user
      </Label>

      {/* step 2: the noisy neighbour */}
      {s === 2 && [0, 1, 2, 3, 4].map((i) => <Travel key={`n-${i}`} path={pathFrom(610)} label="export" size="xs" tone="warning" duration={1.3} delay={0.2 + i * 0.3} absorb />)}

      {/* step 3: a per-tenant limit */}
      <Box x={GATE_X} y={430} w={70} h={460} tone="success" fill="soft" dashed tag="per-tenant limit" show={limited} />
      {limited && [0, 1, 2].map((i) => <Travel key={`x-${i}`} path={[[T_X + 44, 610], [GATE_X - 40, 610]]} label="export" size="xs" tone="warning" duration={0.9} delay={1.4 + i * 0.35} absorb />)}
      {limited && <Travel key="429" path={[[GATE_X - 40, 650], [T_X + 44, 650]]} label="429" size="xs" tone="danger" duration={0.9} delay={2.6} absorb />}

      {/* latency per tenant */}
      {TEN.map((t) => (
        <Meter key={`lat-${t.id}`} x={M_X} y={t.y} w={240} value={latency(t.id)} tone={latTone} label={`${t.id} latency`} valueLabel={s === 2 ? 'slow' : 'fast'} duration={1.4} delay={s === 2 ? 1.4 : s === 3 ? 2 : 0} show={diagram && !silo} />
      ))}

      {/* step 5: the giant gets its own stack */}
      <NetNode kind="server" x={500} y={640} size={80} label="C's own stack (silo)" tone="warning" show={silo} delay={0.4} />
      <Arrow from={[T_X + 44, 610]} to={[456, 640]} tone="warning" show={silo} delay={0.8} />
      <Label x={800} y={430} size="xs" tone="muted" wrap={300} show={silo} delay={1.2}>
        A and B stay in the shared pool
      </Label>

      <Table
        x={60}
        y={190}
        columns={['model', 'what is shared', 'isolation', 'cost']}
        colW={[150, 420, 160, 150]}
        rowH={62}
        rows={[
          ['pool', 'all; rows tagged tenant_id', 'low', 'low'],
          ['bridge', 'app; own schema or DB', 'medium', 'medium'],
          ['silo', 'nothing: own stack', 'high', 'high'],
        ]}
        show={s === 4}
      />

      <Label x={500} y={380} size="md" wrap={840} show={s === 6} delay={0.2}>
        Share to save cost; filter every query by tenant, and give each tenant its own limits so one can&apos;t slow the rest.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Share without hurting',
  steps: [
    { caption: 'Three **tenants**, customer organisations, share one running system: the same app servers and database. This is **multi-tenancy**, and every tenant gets fast responses.', duration: 10000 },
    { caption: 'In a shared table every row carries a `tenant_id`, and every query must filter on it. Forget the filter once and one customer sees another\'s data, so add it centrally from the logged-in user.', duration: 12000 },
    { caption: 'Tenant C starts a huge export. Its requests eat the **shared** CPU, and A and B slow down even though they changed nothing. C is a **noisy neighbour**.', duration: 11000 },
    {
      caption: 'Add a **per-tenant limit**: each tenant gets its own budget. C\'s extra requests are rejected with `429` or queued, and A and B are fast again, with no new servers.',
      duration: 12000,
      checkpoint: {
        prompt: 'Tenant C\'s export is slowing everyone. What protects A and B without buying more servers?',
        options: ['A global limit for all traffic', 'A limit per tenant', 'Make the database faster'],
        answer: 1,
        explanation: 'A global limit would reject A and B too. A per-tenant budget throttles only the tenant over its share.',
      },
    },
    { caption: 'How much to share is a dial: **pool** shares everything, **bridge** shares the app but gives each tenant its own schema or database, **silo** gives each tenant a dedicated stack. More isolation costs more.', duration: 12500 },
    { caption: 'Many products mix them: a consistently huge tenant like C moves to its own stack, a silo, while small tenants stay pooled.', duration: 9500 },
    { caption: 'The interview answer: in a multi-tenant system, enforce a tenant filter on every query, contain noisy neighbours with per-tenant limits, quotas and fair queues, and pick pool, bridge or silo by trading cost for isolation.', duration: 11500 },
  ],
  Scene,
});

'use client';
import { Arrow, Box, Label, SceneTitle, Table, Travel, defineChapter, useLessonClock, type Point } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   services info · sidecars accent · control plane success
 *   requests in flight warning · errors and costs danger
 * Metric counts and the timeout/retry settings are illustrative.
 */

const PODS = [
  { id: 'orders', x: 180, lang: 'Python' },
  { id: 'payments', x: 500, lang: 'Go' },
  { id: 'users', x: 820, lang: 'Java' },
];
const SIDE_Y = 420;
const APP_Y = 530;
const CP: Point = [500, 215];
const A = PODS[0]!.x;
const B = PODS[1]!.x;
// orders code -> orders sidecar -> payments sidecar -> payments code
const upA: Point[] = [[A, APP_Y - 30], [A, SIDE_Y + 30]];
const across: Point[] = [[A + 78, SIDE_Y], [B - 78, SIDE_Y]];
const downB: Point[] = [[B, SIDE_Y + 30], [B, APP_Y - 30]];
const call: Point[] = [upA[0]!, upA[1]!, [A + 78, SIDE_Y], [B - 78, SIDE_Y], downB[0]!, downB[1]!];

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const diagram = s <= 6;
  const mesh = s >= 1 && diagram;
  const cp = s >= 5 && diagram;

  return (
    <>
      <SceneTitle sub="sidecars carry the calls, a control plane configures them">Service mesh</SceneTitle>

      {/* one machine per instance: the service and, from step 1, its sidecar */}
      {PODS.map((p) => (
        <Box key={`pod-${p.id}`} x={p.x} y={475} w={240} h={230} tone="faint" fill="none" dashed show={diagram} />
      ))}
      {PODS.map((p) => (
        <Box key={`app-${p.id}`} x={p.x} y={APP_Y} w={170} h={60} label={p.id} labelSize="sm" mono tone="info" fill="soft" show={diagram} />
      ))}
      {PODS.map((p, i) => (
        <Box key={`side-${p.id}`} x={p.x} y={SIDE_Y} w={150} h={56} label="sidecar" labelSize="sm" tone="accent" fill="surface" glow={(s === 2 && p.x === A) || s === 5} glowTone="accent" show={mesh} delay={s === 1 ? 0.3 + i * 0.25 : s === 5 ? 1.4 : 0} />
      ))}
      {PODS.map((p) => (
        <Arrow key={`in-${p.id}`} from={[p.x, APP_Y - 31]} to={[p.x, SIDE_Y + 29]} tone="faint" head="both" show={mesh} />
      ))}
      <Arrow from={across[0]!} to={across[1]!} tone={s === 3 ? 'success' : 'faint'} head="both" show={mesh} />
      <Arrow from={[B + 78, SIDE_Y]} to={[PODS[2]!.x - 78, SIDE_Y]} tone="faint" head="both" show={mesh} />
      {PODS.map((p) => (
        <Label key={`own-${p.id}`} x={p.x} y={425} size="xs" tone="danger" wrap={200} show={s === 0} delay={0.5}>
          {`own retries, TLS, metrics (${p.lang})`}
        </Label>
      ))}
      <Label x={500} y={650} size="xs" tone="muted" show={s === 1} delay={0.6}>
        dashed box: one instance, service and sidecar on the same machine
      </Label>
      <Label x={500} y={650} size="xs" tone="danger" show={s === 0} delay={0.8}>
        three languages, three slightly different copies
      </Label>

      {/* step 1: every call passes through two sidecars */}
      {s === 1 && <Travel key="c1" path={call} label="charge" size="xs" duration={2.4} delay={1.2} absorb />}

      {/* step 2: the sidecar retries */}
      {s === 2 && <Travel key="try1" path={call} label="try 1" size="xs" duration={2} delay={0.3} absorb />}
      {s === 2 && <Travel key="err" path={[downB[1]!, downB[0]!, [B - 78, SIDE_Y], [A + 78, SIDE_Y]]} label="503" size="xs" tone="danger" duration={1.4} delay={2.4} absorb />}
      {s === 2 && <Travel key="try2" path={[[A + 78, SIDE_Y], [B - 78, SIDE_Y], downB[0]!, downB[1]!]} label="try 2" size="xs" duration={1.4} delay={4} glow absorb />}
      <Label x={A} y={330} size="xs" tone="accent" show={s === 2} delay={3.9}>
        sidecar retries
      </Label>
      <Label x={B} y={650} size="xs" tone="success" show={s === 2} delay={5.4}>
        200 OK
      </Label>
      <Label x={A} y={650} size="xs" tone="muted" show={s === 2} delay={5.4}>
        code never saw the error
      </Label>

      {/* step 3: mutual TLS between sidecars */}
      {s === 3 && <Travel key="tls" path={across} label="encrypted" size="xs" tone="success" duration={1.6} delay={0.6} absorb />}
      <Label x={(A + B) / 2} y={335} size="xs" tone="success" show={s === 3} delay={0.3}>
        mutual TLS
      </Label>
      <Label x={(A + B) / 2} y={650} size="xs" tone="muted" wrap={420} show={s === 3} delay={1.6}>
        both sides prove who they are; nobody else can read the call
      </Label>

      {/* step 4: uniform metrics */}
      {PODS.map((p, i) => (
        <Label key={`m-${p.id}`} x={p.x} y={340} size="xs" mono tone="accent" show={s === 4} delay={0.4 + i * 0.3}>
          {['120 req · 2 err', '118 req · 1 err', '40 req · 0 err'][i]}
        </Label>
      ))}
      <Label x={500} y={650} size="xs" tone="muted" show={s === 4} delay={1.6}>
        same numbers, same format, for every service
      </Label>

      {/* step 5: the control plane */}
      <Box x={CP[0]} y={CP[1]} w={420} h={64} label="control plane" sub="retries: 2 · timeout: 1s" labelSize="sm" tone="success" fill="soft" show={cp} />
      {PODS.map((p, i) =>
        s === 5 ? <Travel key={`cfg-${p.id}`} path={[[CP[0] + (i - 1) * 120, CP[1] + 32], [p.x, SIDE_Y - 30]]} label="rules" size="xs" tone="success" duration={1.1} delay={0.4 + i * 0.15} absorb /> : null,
      )}
      {PODS.map((p, i) => (
        <Arrow key={`cp-${p.id}`} from={[CP[0] + (i - 1) * 120, CP[1] + 34]} to={[p.x, SIDE_Y - 30]} tone="success" dashed show={cp} />
      ))}
      <Label x={500} y={650} size="xs" tone="success" show={s === 5} delay={1.8}>
        set once, pushed to every sidecar, no redeploys
      </Label>

      {/* step 6: costs */}
      <Label x={500} y={620} size="xs" tone="danger" show={s === 6} delay={0.3}>
        2 extra hops per call
      </Label>
      <Label x={500} y={660} size="xs" tone="danger" show={s === 6} delay={1}>
        one more process per instance, one more system to run
      </Label>

      <Table
        x={60}
        y={190}
        columns={['the mesh gives', 'the mesh costs']}
        colW={[440, 440]}
        rowH={62}
        rows={[
          ['retries and timeouts', 'extra hops, more delay'],
          ['mutual TLS everywhere', 'CPU and memory per sidecar'],
          ['uniform metrics', 'another system to run'],
          ['no code changes', 'harder debugging'],
        ]}
        highlightCols={{ 0: 'accent', 1: 'danger' }}
        show={s === 7}
      />

      <Label x={500} y={380} size="md" wrap={840} show={s === 8} delay={0.2}>
        Sidecars handle every service&apos;s network traffic; a control plane configures them all. Uniform retries, mTLS and metrics, paid for with hops and complexity.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'A proxy beside each service',
  steps: [
    { caption: 'Three services in three languages. Each call between them needs **timeouts**, **retries**, **encryption** and **metrics**, so each service carries its own copy of that code, each slightly different.', duration: 11000 },
    { caption: 'A **sidecar** is a small proxy placed right beside each service instance. All traffic in and out passes through it: orders calls payments, and the call goes orders → its sidecar → payments\' sidecar → payments.', duration: 12000 },
    {
      caption: 'Payments answers the first try with a temporary error, `503`. The **orders sidecar** retries on its own and the second try succeeds. The orders code never saw the failure.',
      duration: 12500,
      checkpoint: {
        prompt: 'Payments fails once with a temporary error. In a mesh, which component retries the call?',
        options: ['The orders code', 'The orders sidecar', 'The payments service'],
        answer: 1,
        explanation: 'Retries live in the sidecar, configured centrally, so the service code stays plain.',
      },
    },
    { caption: 'Between sidecars the call travels with **mutual TLS (mTLS)**: TLS is the encryption behind HTTPS, and "mutual" means both sides prove their identity with certificates.', duration: 11000 },
    { caption: 'Because every call passes a sidecar, every service reports the same **metrics**: requests, errors and latency, in one format, without any code.', duration: 10000 },
    { caption: 'The sidecars together are the **data plane**. A **control plane** configures them all: an operator sets "2 retries, 1-second timeout" once, and it is pushed to every sidecar with no redeploys.', duration: 12000 },
    { caption: 'The costs: each call passes **two extra proxies**, adding delay; every instance runs one more process using CPU and memory; and the mesh is another complex system to run and debug.', duration: 11500 },
    { caption: 'Worth it for dozens of services in several languages with strict security needs. For a handful of services, a shared library is often simpler.', duration: 9500 },
    { caption: 'The interview answer: a service mesh puts a sidecar proxy beside every service and configures them all from a control plane, giving uniform retries, timeouts, mTLS and metrics without code changes, at the cost of extra hops, resources and complexity.', duration: 12500 },
  ],
  Scene,
});

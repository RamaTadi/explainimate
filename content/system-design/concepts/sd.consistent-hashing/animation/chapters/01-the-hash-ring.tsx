'use client';
import { Arrow, Box, Label, SceneTitle, Table, defineChapter, useLessonClock, type Point, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   server A accent · B info · C success · D warning · new server E danger-free ink (glows when added)
 *   a key takes the tone of the server that owns it · moved keys danger
 * Hash values (0-99) are illustrative.
 */

const KEYS: { k: string; h: number }[] = [
  { k: 'cat', h: 7 },
  { k: 'dog', h: 18 },
  { k: 'fox', h: 29 },
  { k: 'owl', h: 41 },
  { k: 'bee', h: 52 },
  { k: 'elk', h: 63 },
  { k: 'ant', h: 77 },
  { k: 'yak', h: 94 },
];
type Srv = { n: string; p: number; tone: Tone };
const BASE: Srv[] = [
  { n: 'A', p: 10, tone: 'accent' },
  { n: 'B', p: 35, tone: 'info' },
  { n: 'C', p: 60, tone: 'success' },
  { n: 'D', p: 85, tone: 'warning' },
];
const E: Srv = { n: 'E', p: 48, tone: 'ink' };
/** Virtual nodes: each server at three points (illustrative). */
const VNODES: Srv[] = [
  ...[10, 45, 78].map((p) => ({ n: 'A', p, tone: 'accent' as Tone })),
  ...[22, 56, 90].map((p) => ({ n: 'B', p, tone: 'info' as Tone })),
  ...[3, 33, 67].map((p) => ({ n: 'C', p, tone: 'success' as Tone })),
  ...[15, 40, 85].map((p) => ({ n: 'D', p, tone: 'warning' as Tone })),
];

const C: Point = [500, 415];
const R = 220;
const at = (p: number, r = R): Point => {
  const a = (p / 100) * 2 * Math.PI - Math.PI / 2;
  return [C[0] + r * Math.cos(a), C[1] + r * Math.sin(a)];
};
const owner = (h: number, servers: Srv[]) => {
  const sorted = [...servers].sort((a, b) => a.p - b.p);
  return sorted.find((s) => s.p >= h) ?? sorted[0]!;
};

function Ring() {
  const seg = 48;
  return (
    <>
      {Array.from({ length: seg }, (_, i) => (
        <Arrow key={i} from={at((i / seg) * 100)} to={at(((i + 1) / seg) * 100)} head="none" tone="faint" width="base" />
      ))}
      {[0, 25, 50, 75].map((p) => (
        <Label key={p} x={at(p, R + 34)[0]} y={at(p, R + 34)[1]} size="xs" tone="faint">
          {String(p)}
        </Label>
      ))}
    </>
  );
}

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const ring = s >= 2;
  const servers = s >= 4 && s <= 4 ? [...BASE, E] : s >= 5 ? VNODES : BASE;
  const before = (h: number) => owner(h, BASE).n;

  return (
    <>
      <SceneTitle sub="add a server without moving almost every key">Consistent hashing</SceneTitle>

      {/* steps 0-1: plain modulo */}
      <Table
        x={150}
        y={150}
        colW={[140, 140, 170, 170]}
        rowH={48}
        columns={['key', 'hash', 'hash % 4', 'hash % 5']}
        rows={KEYS.map(({ k, h }) => [k, h, `server ${h % 4}`, s >= 1 ? `server ${h % 5}` : ''])}
        highlightRows={s >= 1 ? Object.fromEntries(KEYS.map(({ h }, i) => [i, h % 4 !== h % 5 ? 'danger' : 'success'] as const).filter(([, t]) => t === 'danger')) : {}}
        show={!ring}
      />
      <Label x={500} y={640} size="md" tone="danger" weight={650} show={s === 1} delay={0.8}>
        6 of 8 keys move to a different server
      </Label>

      {/* the ring */}
      {ring && <Ring />}
      {ring &&
        servers.map((sv, i) => {
          const [x, y] = at(sv.p);
          const isNew = sv.n === 'E';
          return <Box key={`${sv.n}-${sv.p}-${s >= 5}`} x={x} y={y} w={s >= 5 ? 44 : 54} h={s >= 5 ? 44 : 54} label={sv.n} labelSize="sm" tone={sv.tone} fill="surface" strokeWidth="bold" glow={isNew} glowTone="danger" delay={isNew ? 0.4 : s >= 5 ? i * 0.05 : 0} from="scale" />;
        })}
      {ring &&
        KEYS.map(({ k, h }) => {
          const own = owner(h, servers);
          const visible = s >= 2 && s <= 5;
          const moved = s === 4 && own.n !== before(h);
          const tone: Tone = s === 2 ? 'muted' : moved ? 'danger' : own.tone;
          const [x, y] = at(h, R - 62);
          return <Box key={k} x={x} y={y} w={62} h={32} label={k} labelSize="sm" mono tone={tone} fill="surface" glow={moved} glowTone="danger" show={visible} delay={moved ? 1.2 : s === 3 ? 0.3 + h / 100 : 0} />;
        })}

      {/* step 3: the clockwise rule, shown for one key */}
      <Arrow from={at(43, R + 66)} to={at(57, R + 66)} bend={-0.1} tone="success" show={s === 3} delay={0.4} draw />
      <Label x={C[0]} y={C[1] - 20} size="sm" tone="ink" wrap={240} show={s === 3} delay={0.8}>
        key → next server clockwise
      </Label>

      {/* step 4: only one slice changes owner */}
      <Label x={C[0]} y={C[1] - 30} size="sm" tone="danger" weight={650} wrap={220} show={s === 4} delay={1.6}>
        only owl moves: 1 of 8
      </Label>
      <Label x={C[0]} y={C[1] + 40} size="xs" tone="muted" wrap={220} show={s === 4} delay={2}>
        E takes keys between B (35) and E (48)
      </Label>

      {/* step 5: virtual nodes */}
      <Label x={C[0]} y={C[1]} size="sm" tone="ink" wrap={250} show={s === 5} delay={0.8}>
        each server at 3 points: many small slices
      </Label>

      <Label x={500} y={728} size="sm" tone="muted" wrap={940} show={s === 2}>
        positions 0–99 wrap around; servers and keys are placed by their hash
      </Label>
      <Label x={500} y={728} size="sm" tone="ink" wrap={940} show={s === 6}>
        mod N moves most keys; the ring moves about 1/N of them
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'The hash ring',
  steps: [
    {
      caption: 'Hash partitioning with `hash(key) % 4` sends each key to one of 4 servers. Eight keys with illustrative hash values from 0 to 99 are spread across servers 0 to 3.',
      duration: 9500,
    },
    {
      caption: 'Traffic grows, so we add a fifth server and switch to `hash(key) % 5`. Almost every remainder changes, so 6 of the 8 keys now belong to a different server, and all that data must be copied across the network at once.',
      checkpoint: {
        prompt: 'We switch from hash % 4 to hash % 5 to add one server. Roughly how many of the keys change server?',
        options: ['About 1 in 5', 'About half', 'Most of them'],
        answer: 2,
        explanation: 'Changing N changes the remainder for most hash values. Here 6 of 8 keys move. With many keys, about 4 out of 5 move when going from 4 to 5 servers.',
      },
      duration: 13000,
    },
    {
      caption: '**Consistent hashing** bends the range of hash values, 0 to 99, into a **ring**. Each server is also hashed, to get its position on the ring: A at 10, B at 35, C at 60, D at 85. Keys sit at their own hash positions.',
      duration: 12000,
    },
    {
      caption: 'The rule: a key belongs to the **next server clockwise**. `owl` at 41 walks to C at 60. `yak` at 94 wraps past 99 to A at 10. Each server owns the slice of ring just before it.',
      duration: 11500,
    },
    {
      caption: 'Add server E at position 48. It takes over only the slice between B (35) and itself: just `owl` moves. Every other key keeps its server. On average only about 1/N of the keys move.',
      duration: 12000,
    },
    {
      caption: 'One problem: with a few points, slices have very different sizes, so some servers get much more data. **Virtual nodes** place each server at many points on the ring. Slices average out, and a new server takes small slices from every server instead of one big one.',
      duration: 14000,
    },
    {
      caption: 'Interview answer: with hash mod N, changing N remaps almost every key. Consistent hashing puts servers and keys on a ring and gives each key to the next server clockwise, so adding or removing a server moves only about 1/N of the keys. Virtual nodes keep the load even.',
      duration: 14000,
    },
  ],
  Scene,
});

'use client';
import { Box, Label, NetNode, SceneTitle, Table, Travel, defineChapter, useLessonClock, type Point, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   app servers ink · caches accent · database info · requests / deletes in flight warning
 *   stale copy danger · fresh copy success
 */

const SX = [200, 500, 800];
const SY = 220;
const LY = 380; // local caches
const SHARED: Point = [500, 400];
const DB: Point = [500, 560];

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const local = s <= 2;
  const shared = s === 3 || s === 4;
  const diagram = s <= 4;

  // what each local cache holds, per server: [text, tone, appears at (s)]; later entries cover earlier ones
  const E = 'empty';
  const A = 'user:42 = Ann';
  const loc: [string, Tone, number][][] =
    s === 0
      ? [[[E, 'accent', 0]], [[E, 'accent', 0]], [[E, 'accent', 0]]]
      : s === 1
        ? [[[E, 'accent', 0], [A, 'accent', 2.2]], [[E, 'accent', 0], [A, 'accent', 4.4]], [[E, 'accent', 0]]]
        : [[[A, 'accent', 0], [E, 'success', 1.2]], [[A, 'accent', 0], [A, 'danger', 1.6]], [[E, 'accent', 0]]];

  return (
    <>
      <SceneTitle sub={local ? 'local: each server caches in its own memory' : 'distributed: one cache every server shares'}>Local vs distributed cache</SceneTitle>

      {SX.map((x, i) => (
        <NetNode key={`srv${i}`} kind="server" x={x} y={SY} size={90} label={`server ${i + 1}`} tone="ink" show={diagram} glow={(s === 2 && i === 1) || (s === 4 && i === 2)} />
      ))}
      <NetNode kind="db" x={DB[0]} y={DB[1]} size={90} label="database" tone="info" show={diagram} />

      {/* local caches, one per server */}
      {SX.map((x, i) =>
        loc[i]!.map(([lab, tone, at], j) => (
          <Box key={`loc${i}-${s}-${j}`} x={x} y={LY} w={230} h={56} label={lab} mono labelSize="sm" tone={tone} fill="surface" tag={j === 0 ? 'local cache' : undefined} show={local} delay={at} from={at ? 'scale' : 'fade'} glow={at > 0} glowTone={tone} />
        )),
      )}

      {/* step 1: server 1 and then server 2 each miss and load the same user */}
      {s === 1 && <Travel key="m1" path={[[SX[0]!, LY + 30], [SX[0]!, DB[1]], [DB[0] - 50, DB[1]]]} label="miss: read db" delay={0.3} duration={1.4} absorb />}
      {s === 1 && <Travel key="m2" path={[[SX[1]!, LY + 30], [DB[0], DB[1] - 50]]} label="miss again" delay={2.6} duration={1.4} absorb />}
      <Label x={500} y={700} size="sm" tone="muted" wrap={860} show={s === 1} delay={4.6}>
        two servers, two misses, two copies of the same user
      </Label>

      {/* step 2: a rename through server 1 only clears server 1's copy */}
      {s === 2 && <Travel key="ren" path={[[SX[0]!, SY + 50], [SX[0]!, LY - 30]]} label="rename → Anu" delay={0.2} duration={0.9} absorb />}
      <Label x={SX[1]!} y={460} size="sm" tone="danger" weight={650} show={s === 2} delay={1.8}>
        still says Ann
      </Label>
      <Label x={500} y={700} size="sm" tone="danger" wrap={860} show={s === 2} delay={2.2}>
        server 1 can only clear its own copy: a request on server 2 gets the old name
      </Label>

      {/* steps 3-4: one shared cache */}
      {(
        [
          // [label, tone, step, appears at (s)]: later boxes cover earlier ones
          ['empty', 'accent', 3, 0],
          ['user:42 = Ann', 'accent', 3, 2.2],
          ['user:42 = Ann', 'accent', 4, 0],
          ['empty', 'danger', 4, 1.3],
          ['user:42 = Anu', 'success', 4, 4],
        ] as const
      ).map(([lab, tone, st, at], i) => (
        <Box key={`sh-${i}`} x={SHARED[0]} y={SHARED[1]} w={290} h={64} label={lab} mono labelSize="sm" tone={tone} fill="surface" tag={i === 0 || i === 2 ? 'shared cache (e.g. Redis)' : undefined} show={s === st} delay={at} from={at ? 'scale' : 'fade'} glow={at > 0} glowTone={tone} />
      ))}
      {shared && SX.map((x, i) => <Travel key={`r${s}-${i}`} path={[[x, SY + 50], [SHARED[0] + (i - 1) * 110, SHARED[1] - 34]]} label={s === 3 ? 'GET' : i === 0 ? 'DELETE' : 'GET'} tone={s === 4 && i === 0 ? 'danger' : 'warning'} delay={s === 3 ? 0.3 + i * 0.4 : i === 0 ? 0.3 : 2.4 + i * 0.4} duration={1} absorb />)}
      {s === 3 && <Travel key="fill" path={[[DB[0], DB[1] - 50], [SHARED[0], SHARED[1] + 34]]} label="loaded once" tone="info" delay={1.2} duration={0.9} absorb />}
      {s === 4 && <Travel key="refill" path={[[DB[0], DB[1] - 50], [SHARED[0], SHARED[1] + 34]]} label="Anu" tone="info" delay={3.2} duration={0.8} absorb />}
      <Label x={500} y={700} size="sm" tone="success" wrap={860} show={s === 4} delay={4.2}>
        one copy, one delete: every server now reads Anu
      </Label>
      <Label x={500} y={700} size="sm" tone="muted" wrap={860} show={s === 3} delay={2.4}>
        one copy of user:42, loaded once for all servers
      </Label>

      {/* compare */}
      <Table
        x={60}
        y={170}
        columns={['', 'local cache', 'distributed cache']}
        colW={[230, 300, 350]}
        rowH={66}
        rows={[
          ['lookup', 'memory, fastest', 'network hop'],
          ['copies', 'one per server', 'one, shared'],
          ['after a write', 'others go stale', 'one delete: all fresh'],
          ['on restart', 'starts empty', 'still warm'],
        ]}
        highlightRows={{ 2: 'danger' }}
        show={s >= 5}
      />
      <Label x={500} y={590} size="sm" tone="muted" wrap={860} show={s >= 5} delay={0.4}>
        Common mix: a shared cache for most data, plus a tiny local cache with a very short TTL for a few hot keys that rarely change.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'One copy or many',
  steps: [
    { caption: 'Three app servers share one database. First option: each server keeps a **local cache** in its own memory, like a Python dictionary. It is the fastest lookup there is.', duration: 9500 },
    { caption: 'Server 1 gets a request for user 42: a miss, so it reads the database and keeps a copy. Then server 2 gets the same request: it misses **again** and stores a second copy.', duration: 10500 },
    {
      caption: 'The user renames themselves to Anu through server 1, which clears its own copy. Server 2 still holds **Ann**: a request that lands there shows the old name.',
      duration: 11000,
      checkpoint: {
        prompt: 'The rename went through server 1, which cleared its local copy. The next request lands on server 2. Which name does it show?',
        options: ['Anu, the new name', 'Ann, the old name', 'An error'],
        answer: 1,
        explanation: 'Server 1 can only clear its own memory. Server 2 still has its own copy of Ann and keeps serving it until that copy expires.',
      },
    },
    { caption: 'Second option: a **distributed cache**, one cache service such as Redis that every server talks to over the network. The user is loaded once, and all three servers read the same copy.', duration: 10500 },
    { caption: 'Now the rename deletes the key **once**, in the shared cache. The next reads miss, load Anu, and every server sees the new name.', duration: 10000 },
    { caption: 'Side by side: local is fastest but duplicated, stale after writes and empty after restarts. Distributed costs a network hop, but there is one copy and one delete keeps everyone fresh.', duration: 11000 },
    { caption: 'The interview answer: a local cache is fastest but every server has its own copy, which goes stale after changes. A distributed cache like Redis is one shared copy: one delete updates all servers, at the cost of a network hop.', duration: 11000 },
  ],
  Scene,
});

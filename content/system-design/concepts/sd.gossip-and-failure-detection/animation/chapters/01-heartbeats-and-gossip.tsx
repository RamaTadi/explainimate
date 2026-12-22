'use client';
import { Arrow, Label, NetNode, SceneTitle, Table, Travel, defineChapter, useLessonClock, type Point, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   nodes info · nodes that have heard the news accent · the dead node danger
 *   messages in flight warning · a suspected entry warning/danger · the trade-off table ink
 * Heartbeat counters and timings are illustrative.
 */

const IDS = ['N1', 'N2', 'N3', 'N4', 'N5', 'N6'] as const;
type Id = (typeof IDS)[number];
const POS: Record<Id, Point> = { N1: [300, 235], N2: [470, 330], N3: [470, 520], N4: [300, 615], N5: [130, 520], N6: [130, 330] };
const R = 40;

function trim(a: Point, b: Point, r = R + 8): Point[] {
  const d = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const ux = (b[0] - a[0]) / d;
  const uy = (b[1] - a[1]) / d;
  return [[a[0] + ux * r, a[1] + uy * r], [b[0] - ux * r, b[1] - uy * r]];
}

/** N1's view of its peers per step: counters for N2..N6. */
const HB: Record<number, number[]> = { 0: [9, 7, 15, 11, 8], 1: [10, 8, 16, 12, 9], 2: [11, 8, 17, 13, 10], 3: [13, 8, 19, 15, 12] };
/** Gossip rounds: [from, to, round]. */
const ROUNDS: [Id, Id, number][] = [
  ['N1', 'N5', 1],
  ['N1', 'N4', 2],
  ['N5', 'N6', 2],
  ['N4', 'N2', 3],
];

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const ring = s <= 4;
  const dead = s >= 2;
  const hb = HB[Math.min(s, 3)]!;
  const knows = (n: Id): boolean => {
    if (s < 4) return s === 3 && n === 'N1';
    return n === 'N1' || ROUNDS.some(([, to]) => to === n);
  };
  const tone = (n: Id): Tone => (n === 'N3' && dead ? 'danger' : knows(n) ? 'accent' : 'info');
  const allPairs: [Id, Id][] = IDS.flatMap((a, i) => IDS.slice(i + 1).map((b) => [a, b] as [Id, Id]));

  return (
    <>
      <SceneTitle sub="prove you're alive; spread the news by rumour">Failure detection</SceneTitle>

      {/* step 1: everyone-to-everyone would be N × N */}
      {allPairs.map(([a, b]) => {
        const [p, q] = trim(POS[a], POS[b]);
        return <Arrow key={`${a}${b}`} from={p!} to={q!} head="none" tone="faint" show={s === 1} delay={0.2} />;
      })}

      {IDS.map((n, i) => (
        <NetNode key={n} kind="server" x={POS[n][0]} y={POS[n][1]} size={74} tone={tone(n)} label={n} glow={(n === 'N3' && s === 2) || (s === 4 && knows(n) && n !== 'N1')} show={ring} delay={s === 0 ? 0.1 * i : 0} />
      ))}

      {/* step 0: heartbeats tick */}
      {s === 0 && IDS.filter((n) => n !== 'N1').map((n, i) => <Travel key={`hb-${n}`} path={trim(POS[n], POS.N1)} label="+1" size="xs" tone="warning" absorb delay={0.4 + i * 0.3} duration={0.9} />)}

      {/* step 1: gossip one table to one random peer */}
      <Label x={300} y={715} size="xs" tone="muted" show={s === 1} delay={0.4}>
        everyone to everyone: messages grow with N × N
      </Label>
      {s === 1 && <Travel key="g1" path={trim(POS.N1, POS.N4)} label="my table" size="xs" tone="warning" absorb delay={1.6} duration={1.4} />}

      <Label x={POS.N3[0] + 70} y={POS.N3[1] - 50} size="sm" tone="danger" show={dead && ring} delay={s === 2 ? 0.5 : 0}>
        crashed
      </Label>

      {/* step 4: gossip rounds */}
      {s === 4 && ROUNDS.map(([a, b, r]) => <Travel key={`${a}${b}`} path={trim(POS[a], POS[b])} label="N3?" size="xs" tone="warning" absorb delay={r * 1.6 - 1.2} duration={1.1} />)}
      {[1, 2, 3].map((r) => (
        <Label key={`r${r}`} x={800} y={400 + r * 55} size="sm" tone="accent" show={s === 4} delay={r * 1.6 - 1.2}>
          {`round ${r}: ${r === 1 ? '2' : r === 2 ? '4' : 'all 5 live'} nodes know`}
        </Label>
      ))}

      {/* N1's table */}
      <Table
        x={590}
        y={200}
        label="N1's table"
        columns={['node', 'heartbeat', 'status']}
        colW={[100, 140, 150]}
        rowH={50}
        rows={['N2', 'N3', 'N4', 'N5', 'N6'].map((n, i) => [n, String(hb[i]), n === 'N3' && s >= 3 ? 'suspect' : 'ok'])}
        highlightRows={s === 3 ? { 1: 'danger' } : s === 2 ? { 1: 'warning' } : {}}
        show={s <= 3}
      />
      <Label x={800} y={530} size="xs" tone="warning" wrap={340} show={s === 2} delay={0.6}>
        N3's counter stops at 8; the others keep rising
      </Label>
      <Label x={800} y={530} size="xs" tone="danger" wrap={340} show={s === 3} delay={0.4}>
        no change for longer than the timeout: suspected
      </Label>
      <Label x={800} y={300} size="sm" wrap={330} show={s === 4} delay={0.2}>
        Each round, every node that knows tells one random peer, who merges the table.
      </Label>

      <Table
        x={60}
        y={180}
        columns={['timeout', 'catches a crash', 'false alarms on a slow node']}
        colW={[200, 280, 400]}
        rowH={62}
        rows={[
          ['short', 'fast', 'often'],
          ['long', 'slowly', 'rarely'],
        ]}
        show={s === 5}
      />
      <Label x={500} y={430} size="sm" tone="muted" wrap={820} show={s === 5} delay={0.6}>
        So nodes are suspected first, confirmed by others, and cleared if a higher counter arrives.
      </Label>
      <Label x={500} y={380} size="md" wrap={840} show={s === 6} delay={0.2}>
        Each node increments a heartbeat counter; peers suspect it when the counter stops rising past a timeout. Gossiping tables to a random peer each round spreads the news in about log N rounds, with no central monitor.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Heartbeats and gossip',
  steps: [
    { caption: 'Six nodes. Each keeps a **heartbeat**, a counter it adds 1 to every second, and each keeps a table of the latest counter it has seen from every peer. Here is N1\'s table.', duration: 11000 },
    { caption: 'Sending heartbeats from everyone to everyone costs messages that grow with N × N. With **gossip**, each node instead sends its whole table to one random peer per round; the peer keeps the higher counter for each node.', duration: 12500 },
    { caption: 'N3 crashes. Nobody is told. In N1\'s table, N3\'s counter simply stops at 8 while everyone else\'s keeps rising.', duration: 9000 },
    { caption: 'N3\'s counter hasn\'t changed for longer than the **timeout**, so N1 marks it **suspected**. A slow node would look exactly the same, which is why it is a suspicion, not a verdict yet.', duration: 11000 },
    {
      caption: 'The news spreads by gossip. Round 1: N1 tells N5. Round 2: both tell someone new. Round 3: every live node knows. The number who know roughly doubles each round.',
      duration: 12000,
      checkpoint: {
        prompt: 'Only N1 knows N3 is suspected. Each round, every node that knows tells one new random peer. How many nodes could know after 3 rounds?',
        options: ['3', 'Up to 8: it doubles each round', 'All of them after round 1'],
        answer: 1,
        explanation: '1 → 2 → 4 → 8. Doubling means a cluster of N nodes hears in about log2(N) rounds, with each node sending only one message per round.',
      },
    },
    { caption: 'Choosing the timeout is a trade-off. Short catches crashes fast but wrongly declares slow nodes dead; long avoids false alarms but keeps sending work to a dead node longer.', duration: 11000 },
    { caption: 'The interview answer: each node increments a heartbeat counter, and peers suspect it when the counter stops rising past a timeout. Gossip spreads the tables to a random peer each round, reaching everyone in about log N rounds with no central monitor.', duration: 13000 },
  ],
  Scene,
});

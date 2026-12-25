'use client';
import { Box, Label, Meter, NetNode, SceneTitle, Swimlane, Table, Travel, defineChapter, useLessonClock, type Point, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   client ink · leader accent · follower info · data in flight warning · the reply (OK) success · loss / stall danger
 * Two horizontal lanes compare the same write: synchronous (top) and asynchronous (bottom).
 */

type Band = { key: 'sync' | 'async'; y: number; title: string; sub: string };
const BANDS: Band[] = [
  { key: 'sync', y: 128, title: 'synchronous', sub: 'OK after the follower has it' },
  { key: 'async', y: 418, title: 'asynchronous', sub: 'OK at once, copy later' },
];
const BH = 272;
const CX = 150;
const LX = 480;
const FX = 810;
const ny = (b: Band) => b.y + 118;
const fwd = (b: Band, a: number, z: number): Point[] => [[a, ny(b) - 12], [z, ny(b) - 12]];
const back = (b: Band, a: number, z: number): Point[] => [[a, ny(b) + 14], [z, ny(b) + 14]];
const E = 52; // node edge offset

function Chip({ x, y, text, tone, delay = 0, glow }: { x: number; y: number; text: string; tone: Tone; delay?: number; glow?: boolean }) {
  return <Box x={x} y={y} w={150} h={36} label={text} labelSize="sm" mono tone={tone} fill="surface" glow={glow} glowTone={tone} delay={delay} from="scale" />;
}

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const table = s >= 5;

  return (
    <>
      <SceneTitle sub="the client asks: is my write saved?">Synchronous vs asynchronous replication</SceneTitle>

      {BANDS.map((b) => {
        const isSync = b.key === 'sync';
        const y = ny(b);
        const active = s === 0 || s === 3 || s === 4 || (isSync ? s === 1 : s === 2);
        const dim = (s === 1 && !isSync) || (s === 2 && isSync);
        const crash = s === 3;
        const slow = s === 4;
        // when (in seconds) the follower's copy lands in this step, if it does
        const lands = s === 1 && isSync ? 2.6 : s === 2 && !isSync ? 4.1 : null;
        const followerHas50 = (isSync && (s === 2 || s === 3)) || lands !== null;
        const leaderHas50 = isSync ? s >= 1 : s >= 2;
        const chips = !table && !slow;
        return (
          <g key={b.key}>
            <Swimlane x={30} y={b.y} w={940} h={BH} title={b.title} sub={b.sub} tone="ink" active={active && s > 0} dim={dim} show={!table} />
            <NetNode kind="client" x={CX} y={y} size={84} label="client" tone="ink" show={!table} />
            <NetNode key={`L${crash}`} kind="db" x={LX} y={y} size={84} label={crash ? 'leader crashed' : 'leader'} tone={crash ? 'danger' : 'accent'} glow={crash} show={!table} delay={crash ? 2.2 : 0} />
            <NetNode key={`F${slow}`} kind="db" x={FX} y={y} size={84} label={slow ? 'follower: slow or down' : 'follower'} tone={slow ? 'danger' : 'info'} show={!table} />

            {/* stored values: the old one, with the new one laid on top when the copy lands */}
            {chips && <Chip x={LX} y={y - 74} text="balance 80" tone="accent" />}
            {chips && leaderHas50 && <Chip key={`l50-${s}`} x={LX} y={y - 74} text="balance 50" tone="accent" delay={s === (isSync ? 1 : 2) ? 1.3 : 0} />}
            {chips && <Chip x={FX} y={y - 74} text="balance 80" tone="info" />}
            {chips && followerHas50 && <Chip key={`f50-${s}`} x={FX} y={y - 74} text="balance 50" tone="info" delay={lands ?? 0} glow={s === 3} />}

            {/* step 1 / 2: one write, two orders of events */}
            {s === 1 && isSync && (
              <>
                <Travel key="w" path={fwd(b, CX + E, LX - E)} delay={0.3} duration={1} label="balance = 50" absorb />
                <Travel key="c" path={fwd(b, LX + E, FX - E)} delay={1.4} duration={1.2} label="copy" absorb />
                <Travel key="a" path={back(b, FX - E, LX + E)} delay={2.7} duration={1.1} label="stored" tone="info" absorb />
                <Travel key="ok" path={back(b, LX - E, CX + E)} delay={3.9} duration={1.1} label="OK" tone="success" absorb glow />
              </>
            )}
            {s === 2 && !isSync && (
              <>
                <Travel key="w" path={fwd(b, CX + E, LX - E)} delay={0.3} duration={1} label="balance = 50" absorb />
                <Travel key="ok" path={back(b, LX - E, CX + E)} delay={1.4} duration={1} label="OK" tone="success" absorb glow />
                <Travel key="c" path={fwd(b, LX + E, FX - E)} delay={2.6} duration={1.5} label="copy" absorb />
              </>
            )}
            <Meter key={`m-${b.key}`} x={60} y={b.y + 238} w={880} value={isSync ? (s >= 1 ? 1 : 0) : s >= 2 ? 0.42 : 0} tone={isSync ? 'warning' : 'success'} label="client waits" valueLabel={isSync ? 'for leader + follower' : 'for leader only'} delay={0.3} duration={isSync ? 4.8 : 2.1} show={s >= (isSync ? 1 : 2) && s <= 2} />

            {/* step 3: the leader dies right after saying OK */}
            {crash && !isSync && <Travel key="lost" path={fwd(b, LX + E, FX - E)} until={0.45} delay={0.3} duration={2} label="copy" />}
            <Label x={500} y={b.y + 232} size="sm" tone={isSync ? 'success' : 'danger'} weight={650} show={crash} delay={2.8}>
              {isSync ? 'follower is promoted and already has 50: nothing lost' : 'follower is promoted with 80: the confirmed write is lost'}
            </Label>

            {/* step 4: the follower is slow */}
            {slow && <Travel key="w4" path={fwd(b, CX + E, LX - E)} delay={0.3} duration={1} label="balance = 50" absorb />}
            {slow && <Travel key="c4" path={fwd(b, LX + E, FX - E)} delay={1.4} duration={1.2} until={0.6} label="copy" />}
            {slow && !isSync && <Travel key="ok4" path={back(b, LX - E, CX + E)} delay={1.4} duration={1} label="OK" tone="success" absorb glow />}
            <Meter key={`m4-${b.key}`} x={60} y={b.y + 238} w={880} value={slow ? (isSync ? 1 : 0.42) : 0} tone={isSync ? 'danger' : 'success'} label="client waits" valueLabel={isSync ? 'stuck until the follower answers' : 'fine; the follower falls behind'} delay={0.3} duration={isSync ? 7 : 2.1} show={slow} />
          </g>
        );
      })}

      {/* steps 5-6: the trade-off in one table */}
      <Table
        x={40}
        y={150}
        colW={[250, 340, 330]}
        rowH={62}
        columns={['', 'synchronous', 'asynchronous']}
        rows={[
          ['client waits for', 'leader + follower', 'leader only'],
          ['leader crashes', 'nothing confirmed lost', 'newest writes lost'],
          ['follower is slow', 'every write stalls', 'follower lags behind'],
        ]}
        highlightCols={{ 1: 'warning', 2: 'success' }}
        show={table}
      />
      <Box x={500} y={520} w={860} h={92} label="common middle ground" sub="one follower synchronous, the rest asynchronous" labelSize="md" tone="info" fill="soft" show={s >= 6} delay={0.4} glow glowTone="info" />
      <Label x={500} y={640} size="sm" tone="muted" wrap={880} show={s >= 6} delay={1}>
        then one other machine always holds every confirmed write
      </Label>

      <Label x={500} y={726} size="sm" tone="muted" wrap={940} show={s === 0}>
        same write, two rules for when the leader answers OK
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'When does the leader say OK?',
  steps: [
    {
      caption: 'A client changes a balance from 80 to 50. The **leader** (the server that takes writes) stores it and copies it to a **follower** (a server keeping a copy). The only question: when does the leader tell the client **OK**?',
      duration: 10000,
    },
    {
      caption: '**Synchronous replication**: the leader sends the copy, waits until the follower says "stored", and only then answers OK. The client waits for two machines and the network trip between them.',
      duration: 11000,
    },
    {
      caption: '**Asynchronous replication**: the leader stores the write and answers OK at once. The copy travels to the follower afterwards, in the background. The client waits for one machine only.',
      duration: 10500,
    },
    {
      caption: 'Now the leader crashes right after answering OK, and the follower is promoted to be the new leader. With synchronous replication the follower already has 50. With asynchronous, the copy never arrived: a write the client was told is saved is **gone**.',
      checkpoint: {
        prompt: 'The leader crashes right after telling the client OK, and the follower takes over. In which mode is the write of 50 lost?',
        options: ['Synchronous', 'Asynchronous', 'Both', 'Neither'],
        answer: 1,
        explanation: 'Asynchronous replication answers OK before the follower has the copy. If the leader dies in that gap, the promoted follower never saw the write.',
      },
      duration: 13000,
    },
    {
      caption: 'The price of safety: if the follower is slow or down, a synchronous leader cannot answer OK, so **every write stalls**. An asynchronous leader keeps answering; the follower just falls further behind.',
      duration: 11000,
    },
    {
      caption: 'The trade-off in one table: synchronous buys **durability** (a confirmed write survives the leader dying) with slower writes and a dependency on the follower. Asynchronous buys speed and availability, and can lose the newest writes.',
      duration: 12000,
    },
    {
      caption: 'Many systems take the middle: **one** follower is synchronous and the others asynchronous. Every confirmed write is on two machines, and one slow follower among many does not stop writes. Interview answer: sync waits for a follower (safe, slow); async returns at once (fast, can lose recent writes).',
      duration: 14000,
    },
  ],
  Scene,
});

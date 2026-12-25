'use client';
import { Arrow, Box, Label, SceneTitle, Travel, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   stored keys ink · the colliding key in flight warning · the collision itself danger
 *   chaining lane info · open-addressing lane accent · a successful match success
 */

// Illustrative toy hash (sum of character codes) % 8: bob → 3, ann → 5, tan → 3.
const bx = (i: number) => 90 + i * 112;
const W = 96;
const H = 60;
const TOP = 280; // chaining row
const BOT = 590; // open-addressing row
const CHAIN_Y = TOP + 100;

function Row({ y, keys, hl }: { y: number; keys: Readonly<Record<number, string>>; hl: Readonly<Record<number, Tone>> }) {
  return (
    <>
      {Array.from({ length: 8 }, (_, i) => (
        <Box key={`${y}-${i}`} x={bx(i)} y={y} w={W} h={H} radius={8} label={keys[i] ?? ''} mono labelSize="sm" tone={hl[i] ?? 'faint'} fill={hl[i] ? 'soft' : 'surface'} />
      ))}
      {Array.from({ length: 8 }, (_, i) => (
        <Label key={`${y}-ix${i}`} x={bx(i) - W / 2 + 10} y={y - H / 2 + 12} anchor="start" size="xs" mono tone="faint">
          {String(i)}
        </Label>
      ))}
    </>
  );
}

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const summary = s >= 6;

  const chainHas = s >= 2;
  const probeHas = s >= 4;
  const topHl: Record<number, Tone> = {};
  const botHl: Record<number, Tone> = {};
  if (s === 1) topHl[3] = botHl[3] = 'danger';
  if (s === 2) topHl[3] = 'info';
  if (s === 3) botHl[3] = 'danger';
  if (s === 4) topHl[3] = 'info';
  if (s === 5) botHl[3] = 'accent';
  if (s === 3) botHl[4] = 'accent';
  if (s === 5) botHl[4] = 'success';

  const op = c.pick({ 0: 'stored: bob → 3, ann → 5', 1: 'put("tan"): 323 % 8 = 3', 4: 'get("tan") with chaining', 5: 'get("tan") with open addressing' });

  if (summary)
    return (
      <>
        <SceneTitle sub="two different keys, one bucket">Handling collisions</SceneTitle>
        <Box x={270} y={350} w={420} h={250} tone="info" fill="soft" />
        <Box x={730} y={350} w={420} h={250} tone="accent" fill="soft" />
        <Label x={270} y={260} size="md" weight={650} tone="info">chaining</Label>
        <Label x={730} y={260} size="md" weight={650} tone="accent">open addressing</Label>
        <Label x={270} y={315} size="sm">a list per bucket</Label>
        <Label x={730} y={315} size="sm">probe for a free slot</Label>
        <Label x={270} y={365} size="sm" tone="success">+ simple, works past full</Label>
        <Label x={730} y={365} size="sm" tone="success">+ all in one array</Label>
        <Label x={270} y={410} size="sm" tone="danger">− extra list nodes</Label>
        <Label x={730} y={410} size="sm" tone="danger">− must stay well below full</Label>
        <Label x={270} y={455} size="sm" tone="muted">Java HashMap</Label>
        <Label x={730} y={455} size="sm" tone="muted">Python dict</Label>
        <Label x={500} y={560} size="sm" tone="success" wrap={820}>
          lookups follow the same path and compare keys with ==
        </Label>
        <Label x={500} y={620} size="sm" tone="muted" wrap={820}>
          O(1) on average only while collisions stay rare
        </Label>
      </>
    );

  return (
    <>
      <SceneTitle sub="two different keys, one bucket">Handling collisions</SceneTitle>
      <Label x={940} y={150} anchor="end" size="sm" mono weight={650} tone="warning">
        {op}
      </Label>

      {/* lane 1: chaining */}
      <Label x={40} y={190} anchor="start" size="sm" weight={650} tone="info">
        Chaining
      </Label>
      <Row y={TOP} keys={{ 3: 'bob', 5: 'ann' }} hl={topHl} />
      <Arrow from={[bx(3), TOP + H / 2]} to={[bx(3), CHAIN_Y - H / 2]} tone="info" show={chainHas} delay={s === 2 ? 1.6 : 0} />
      <Box x={bx(3)} y={CHAIN_Y} w={W} h={H} radius={8} label="tan" mono labelSize="sm" tone={s === 4 ? 'success' : 'info'} fill="soft" glow={s === 4} glowTone="success" show={chainHas} delay={s === 2 ? 1.8 : 0} from="down" />
      <Label x={bx(3) + 70} y={CHAIN_Y} anchor="start" size="sm" tone="info" show={s === 2} delay={2.2}>
        bucket 3 now holds a list: bob → tan
      </Label>

      {/* lane 2: open addressing (linear probing) */}
      <Arrow from={[30, 455]} to={[970, 455]} tone="faint" head="none" draw={false} />
      <Label x={40} y={500} anchor="start" size="sm" weight={650} tone="accent">
        Open addressing
      </Label>
      <Row y={BOT} keys={probeHas ? { 3: 'bob', 4: 'tan', 5: 'ann' } : { 3: 'bob', 5: 'ann' }} hl={botHl} />
      <Arrow from={[bx(3) + 10, BOT - H / 2 - 6]} to={[bx(4) - 10, BOT - H / 2 - 6]} bend={0.5} tone="accent" show={s === 3 || s === 5} delay={s === 3 ? 1.6 : 1.4} />
      <Label x={(bx(3) + bx(4)) / 2} y={BOT + 62} size="xs" tone="accent" show={s === 3 || s === 5} delay={s === 3 ? 1.6 : 1.4}>
        probe: next slot
      </Label>
      <Box x={bx(4)} y={BOT} w={W} h={H} radius={8} label="tan" mono labelSize="sm" tone="accent" fill="soft" glow show={s === 3} delay={1.7} from="scale" />
      <Label x={bx(5) + 60} y={BOT + 62} anchor="start" size="xs" tone="faint" show={s >= 3}>
        one key per slot
      </Label>

      {/* step 1: the colliding key arrives at bucket 3 in both tables */}
      {s === 1 && <Travel key="c1" path={[[700, 160], [bx(3), 215]]} label="tan" tone="warning" w={70} h={32} duration={1.2} delay={0.4} />}
      {s === 1 && <Travel key="c2" path={[[700, 160], [700, 520], [bx(3), 520]]} label="tan" tone="warning" w={70} h={32} duration={1.6} delay={0.6} />}
      <Label x={bx(3) + 70} y={215} anchor="start" size="sm" weight={650} tone="danger" show={s === 1} delay={1.8}>
        bucket 3 is taken: collision
      </Label>

      {/* step 2: chaining appends to the bucket's list */}
      {s === 2 && <Travel key="ch" path={[[bx(3), 215], [bx(3) - 75, 215], [bx(3) - 75, CHAIN_Y], [bx(3) - 50, CHAIN_Y]]} label="tan" tone="warning" w={70} h={32} duration={1.4} delay={0.3} absorb />}
      {/* step 3: open addressing probes to the next slot */}
      {s === 3 && <Travel key="pr" path={[[bx(3), 520], [bx(4), 520], [bx(4), BOT - 10]]} label="tan" tone="warning" w={70} h={32} duration={1.4} delay={0.3} absorb />}

      {/* lookups */}
      <Label x={bx(5) - 40} y={CHAIN_Y - 10} anchor="start" size="sm" mono tone="muted" show={s === 4} delay={0.6}>
        bob == tan? no
      </Label>
      <Label x={bx(5) - 40} y={CHAIN_Y + 25} anchor="start" size="sm" mono tone="success" show={s === 4} delay={1.6}>
        tan == tan? yes: found
      </Label>
      <Label x={300} y={500} anchor="start" size="sm" mono tone="muted" show={s === 5} delay={0.6}>
        slot 3: bob? no
      </Label>
      <Label x={600} y={500} anchor="start" size="sm" mono tone="success" show={s === 5} delay={1.8}>
        slot 4: tan? yes
      </Label>
      <Label x={40} y={BOT + 105} anchor="start" size="sm" tone="muted" show={s === 5} delay={2.4}>
        reaching an empty slot would mean: not in the table
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Two keys, one bucket',
  steps: [
    { caption: 'Two small hash tables with 8 buckets each already hold `bob` (bucket 3) and `ann` (bucket 5). The top one will use **chaining**, the bottom one **open addressing**.', duration: 8500 },
    { caption: 'Now insert `tan`. Our toy hash also sends it to **bucket 3**. Two different keys, one bucket: a **collision**. With more possible keys than buckets, collisions are unavoidable.', duration: 9500 },
    { caption: '**Chaining**: each bucket holds a small list. `tan` is simply appended to bucket 3\'s list, after `bob`.', duration: 7500 },
    {
      caption: '**Open addressing**: each slot holds one key, so `tan` **probes**: it tries the next slot by a fixed rule. Slot 4 is free, so `tan` goes there.',
      checkpoint: {
        prompt: 'Open addressing allows one key per slot, and slot 3 is taken. With linear probing, where does "tan" go?',
        options: ['It replaces "bob" in slot 3', 'Slot 4, the next free slot', 'A list hanging off slot 3'],
        answer: 1,
        explanation: 'Linear probing tries the next slot, then the next, until one is free. Slot 4 is empty, so tan is stored there. A list per bucket is chaining, the other scheme.',
      },
      duration: 9000,
    },
    { caption: 'Lookup with chaining: `get("tan")` hashes to bucket 3 and walks its list, comparing with `==`. `bob` no, `tan` yes. Only this one short list is searched.', duration: 9000 },
    { caption: 'Lookup with open addressing follows the same probe path: slot 3 holds `bob`, no; slot 4 holds `tan`, yes. Reaching an **empty** slot would prove the key is absent.', duration: 9500 },
    { caption: 'Trade-offs: chaining is simple and works even past full, but needs extra nodes. Open addressing keeps everything in one array but must stay well below full. Java\'s HashMap chains; Python\'s dict probes.', duration: 11000, notes: 'Python dict uses open addressing with a more scattered probe order than "next slot"; linear probing is shown as the simplest rule.' },
    { caption: 'Interview answer: a collision is two keys in one bucket. Chaining keeps a list per bucket; open addressing probes other slots until one is free. Lookups follow the same path and compare keys with `==`: O(1) on average while collisions stay rare.', duration: 11500 },
  ],
  Scene,
});

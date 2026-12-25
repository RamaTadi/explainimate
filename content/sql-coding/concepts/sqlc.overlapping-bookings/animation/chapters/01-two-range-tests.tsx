'use client';
import { Box, CodeBlock, Label, SceneTitle, Table, defineChapter, useLessonClock, type Tone } from '@/lesson';

// Roles: info = booking a, warning = booking b, success = a real overlap, danger = a test that fails or a wrong pair.
const queryWith = (tests: string) => `SELECT a.room, a.id AS a_id, b.id AS b_id
FROM bookings a
JOIN bookings b
  ON a.room = b.room
 AND a.id < b.id
${tests}
ORDER BY a.room, a.id;`;
const QUERY = queryWith(' AND a.check_in < b.check_out\n AND b.check_in < a.check_out');
const TRAP = queryWith(' AND b.check_in BETWEEN a.check_in\n                   AND a.check_out');

const BOOKINGS = [
  { id: 1, room: 'R1', from: 1, to: 4 },
  { id: 2, room: 'R1', from: 3, to: 6 },
  { id: 3, room: 'R1', from: 6, to: 8 },
  { id: 4, room: 'R2', from: 2, to: 7 },
  { id: 5, room: 'R2', from: 4, to: 5 },
] as const;
const get = (id: number) => BOOKINGS.find((b) => b.id === id)!;

const dayX = (d: number) => 446 + (d - 1) * 74;
const LANE_Y: Record<number, number> = { 1: 458, 2: 506, 3: 554, 4: 624, 5: 672 };
const TY = 420;

/** Which pair each step tests: [a, b]. */
const PAIR: Record<number, readonly [number, number]> = { 2: [1, 2], 3: [1, 3], 4: [2, 3], 5: [4, 5], 6: [2, 3] };

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const pair = PAIR[s];
  const trap = s === 6;
  const final = s === 7;
  const a = pair && get(pair[0]);
  const b = pair && get(pair[1]);
  const test1 = a && b ? a.from < b.to : false;
  const test2 = a && b ? b.from < a.to : false;
  const hit = test1 && test2;
  const toneFor = (id: number): Tone => (pair ? (id === pair[0] ? 'info' : id === pair[1] ? 'warning' : 'faint') : final ? ([1, 2, 4, 5].includes(id) ? 'success' : 'muted') : id <= 3 ? 'accent' : 'ink');
  const zones = [
    { id: '12', from: 3, to: 4, top: 1, bottom: 2, show: s === 2 || final },
    { id: '45', from: 4, to: 5, top: 4, bottom: 5, show: s === 5 || final },
  ];

  return (
    <>
      <SceneTitle>{trap ? 'The trap: BETWEEN includes both ends' : 'Which bookings overlap?'}</SceneTitle>
      <CodeBlock x={24} y={86} w={680} lineH={32} lang="sql" code={trap ? TRAP : QUERY} focus highlight={c.pick<number[]>({ 0: [], 1: [4, 5], 2: [6, 7], 7: [] })} highlightTone={trap ? 'danger' : 'accent'} />

      <Table
        key={final ? 'res' : 'src'}
        label={final ? 'result' : 'bookings (dates in May)'}
        columns={final ? ['room', 'a_id', 'b_id'] : ['id', 'room', 'check_in', 'check_out']}
        rows={final ? [['R1', 1, 2], ['R2', 4, 5]] : BOOKINGS.map((r) => [r.id, r.room, r.from, r.to])}
        x={24}
        y={TY}
        rowH={44}
        colW={final ? [90, 90, 90] : [50, 74, 118, 128]}
        highlightRows={final ? { 0: 'success', 1: 'success' } : pair ? { [pair[0] - 1]: 'info', [pair[1] - 1]: 'warning' } : {}}
      />

      {[1, 2, 3, 4, 5, 6, 7, 8].map((d) => (
        <Label key={d} x={dayX(d)} y={418} size="sm" mono tone="muted">
          {String(d)}
        </Label>
      ))}
      {[['R1', 506], ['R2', 648]].map(([room, y]) => (
        <Label key={room} x={420} y={Number(y)} size="sm" mono weight={650} tone="muted">
          {String(room)}
        </Label>
      ))}
      {BOOKINGS.map((r, i) => (
        <Box key={r.id} x={(dayX(r.from) + dayX(r.to)) / 2} y={LANE_Y[r.id]!} w={dayX(r.to) - dayX(r.from) - 4} h={38} radius={8} label={String(r.id)} mono labelSize="sm" tone={toneFor(r.id)} fill={toneFor(r.id) === 'faint' ? 'surface' : 'soft'} delay={s === 0 ? 0.3 + i * 0.2 : 0} />
      ))}
      {zones.map((z) => (
        <Box key={z.id} x={(dayX(z.from) + dayX(z.to)) / 2} y={(LANE_Y[z.top]! + LANE_Y[z.bottom]!) / 2} w={dayX(z.to) - dayX(z.from) - 4} h={98} radius={6} tone="success" fill="none" strokeWidth="bold" show={z.show} delay={final ? 0.3 : 2.4} />
      ))}

      <Label key={`h${s}`} x={730} y={pair ? 116 : 200} anchor="start" weight={650} tone={final ? 'success' : trap ? 'danger' : pair ? 'ink' : 'accent'} wrap={pair ? undefined : 250} delay={0.3}>
        {pair
          ? `a = ${pair[0]}, b = ${pair[1]}`
          : c.pick<string>({ 0: 'One room, two guests on the same night?', 1: 'Pairs to test: 1-2, 1-3, 2-3 and 4-5', 7: 'Two pairs overlap' })}
      </Label>
      {a && b && !trap && (
        <>
          <Label key={`a${s}`} x={730} y={175} anchor="start" size="sm" weight={600} tone={test1 ? 'success' : 'danger'} delay={0.9}>
            {`a starts ${a.from}, b ends ${b.to}:\n${a.from} < ${b.to} is ${test1 ? 'true' : 'false'}`}
          </Label>
          <Label key={`b${s}`} x={730} y={255} anchor="start" size="sm" weight={600} tone={test2 ? 'success' : 'danger'} delay={1.6}>
            {`b starts ${b.from}, a ends ${a.to}:\n${b.from} < ${a.to} is ${test2 ? 'true' : 'false'}`}
          </Label>
          <Label key={`c${s}`} x={730} y={325} anchor="start" weight={700} tone={hit ? 'success' : 'danger'} delay={2.4}>
            {hit ? 'overlap' : 'no overlap'}
          </Label>
        </>
      )}
      <Label x={730} y={180} anchor="start" size="sm" weight={600} tone="danger" show={trap} delay={0.9}>
        {'6 BETWEEN 3 AND 6\nis true'}
      </Label>
      <Label x={730} y={290} anchor="start" size="sm" weight={650} tone="danger" wrap={250} show={trap} delay={1.8}>
        2-3 is reported, but guest 2 has left when 3 arrives
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Find bookings of the same room that overlap',
  steps: [
    { caption: 'Five bookings, each drawn as a bar from arrival to departure. Which bookings of the **same room** share at least one night?' },
    { caption: 'We join the table to itself: `a` is one booking, `b` is another. `a.id < b.id` gives each pair **once** and stops a booking from meeting itself.', duration: 9000 },
    { caption: 'Two ranges overlap when **each one starts before the other ends**. Bookings 1 and 2 pass both tests: they share the night of 3 May.', duration: 9500 },
    { caption: 'Booking 3 starts on day 6, but booking 1 ended on day 4. The second test fails, so there is no overlap.', duration: 8000 },
    {
      caption: 'Guest 2 leaves on day 6 and guest 3 arrives on day 6. `6 < 6` is false, so this is **not** an overlap. The room is free again that day.',
      duration: 9500,
      checkpoint: {
        prompt: 'Booking 2 ends on day 6 and booking 3 starts on day 6. Does the query report them?',
        options: ['Yes', 'No'],
        answer: 1,
        explanation: 'The test is `b.check_in < a.check_out`, and 6 < 6 is false.',
      },
    },
    { caption: 'Booking 5 lies completely **inside** booking 4. The same two tests find it. No special case is needed.', duration: 8000 },
    { caption: 'With `BETWEEN`, the end day counts as part of the stay. Then 2 and 3 are reported by mistake.', duration: 9000 },
    { caption: 'Say it as: *I self-join on the room, and two bookings overlap when each one starts before the other one ends*.', duration: 8500 },
  ],
  Scene,
});

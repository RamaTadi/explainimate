'use client';
import { Arrow, Box, CodeBlock, Label, SceneTitle, Table, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   map and cells ink/faint · drivers info · the rider accent
 *   cells being searched accent wash · the missed driver danger · the nearest found driver success
 * Geohash codes are real 6-character codes for a downtown San Francisco cell and its neighbours;
 * the cells are drawn square (not to scale). Driver positions and the quadtree limit are illustrative.
 */

const GX = 60;
const GY = 170;
const CW = 150;
const CH = 130;
const CODES = [
  ['9q8yyj', '9q8yym', '9q8yyt'],
  ['9q8yyh', '9q8yyk', '9q8yys'],
  ['9q8yy5', '9q8yy7', '9q8yye'],
];
const RIDER: [number, number] = [345, 350];
const DRIVERS: { id: string; x: number; y: number; cell: string }[] = [
  { id: 'A', x: 240, y: 400, cell: '9q8yyk' },
  { id: 'B', x: 385, y: 345, cell: '9q8yys' },
  { id: 'C', x: 120, y: 230, cell: '9q8yyj' },
  { id: 'D', x: 455, y: 515, cell: '9q8yye' },
  { id: 'E', x: 300, y: 250, cell: '9q8yym' },
  { id: 'F', x: 95, y: 480, cell: '9q8yy5' },
  { id: 'G', x: 470, y: 215, cell: '9q8yyt' },
];
const QT_PTS: [number, number][] = [[150, 230], [175, 250], [205, 215], [190, 290], [232, 262], [160, 330], [255, 205], [215, 305], [300, 250], [420, 230], [470, 420], [200, 520], [380, 560], [520, 600]];
const QT_LINES: { l: [number, number, number, number]; level: number }[] = [
  { l: [320, 160, 320, 640], level: 0 },
  { l: [80, 400, 560, 400], level: 0 },
  { l: [200, 160, 200, 400], level: 1 },
  { l: [80, 280, 320, 280], level: 1 },
  { l: [260, 160, 260, 280], level: 2 },
  { l: [200, 220, 320, 220], level: 2 },
];

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const geo = s <= 5;
  const searched = (r: number, col: number) => (s === 3 || s === 4 ? r === 1 && col === 1 : s === 5);
  const driverTone = (id: string): Tone => (s === 4 && id === 'B' ? 'danger' : s === 5 && id === 'B' ? 'success' : (s === 3 || s === 4) && id === 'A' ? 'accent' : 'info');

  return (
    <>
      <SceneTitle sub="index locations by area, then search a few cells">Geohash and quadtrees</SceneTitle>

      {/* the map */}
      <Box x={GX + 225} y={GY + 195} w={450} h={390} radius={6} tone="faint" fill="none" show={geo} tag="map (not to scale)" />
      {CODES.map((row, r) =>
        row.map((code, col) => (
          <Box key={code} x={GX + CW / 2 + col * CW} y={GY + CH / 2 + r * CH} w={CW} h={CH} radius={2} tone={searched(r, col) ? 'accent' : 'faint'} fill={searched(r, col) ? 'soft' : 'none'} show={geo && s >= 1} delay={s === 1 ? (r * 3 + col) * 0.08 : s === 5 ? 0.3 + (r * 3 + col) * 0.06 : 0} />
        )),
      )}
      {CODES.map((row, r) =>
        row.map((code, col) => (
          <Label key={`t-${code}`} x={GX + 8 + col * CW} y={GY + 18 + r * CH} size="xs" mono anchor="start" tone={code === '9q8yyk' && s >= 2 ? 'accent' : 'muted'} show={geo && s >= 1} delay={s === 1 ? 0.8 : 0}>
            {code}
          </Label>
        )),
      )}
      {DRIVERS.map((d) => (
        <Box key={d.id} x={d.x} y={d.y} w={34} h={34} radius={17} label={d.id} labelSize="xs" fill={driverTone(d.id) === 'info' ? 'soft' : 'solid'} tone={driverTone(d.id)} glow={s === 5 && d.id === 'B'} glowTone="success" show={geo} />
      ))}
      <Box x={RIDER[0]} y={RIDER[1]} w={30} h={30} radius={4} fill="solid" tone="accent" show={geo} />
      <Label x={RIDER[0] - 55} y={RIDER[1]} size="xs" tone="accent" show={geo}>
        rider
      </Label>
      <Label x={285} y={640} size="sm" tone="muted" show={s === 0} delay={0.6}>
        distance to every driver = scan them all
      </Label>
      <Arrow from={RIDER} to={[385, 345]} tone="danger" head="none" dashed show={s === 4} delay={1} />
      <Label x={445} y={392} size="xs" tone="danger" show={s === 4} delay={1.2}>
        closest: missed
      </Label>

      {/* step 2: prefixes nest */}
      {['9q8y', '9q8yy', '9q8yyk'].map((p, i) => (
        <Box key={p} x={790} y={390 + i * 40} w={320 - i * 100} h={300 - i * 100} radius={6} tone={i === 2 ? 'accent' : 'muted'} fill={i === 2 ? 'soft' : 'none'} show={s === 2} delay={0.3 + i * 0.5} />
      ))}
      {['9q8y', '9q8yy', '9q8yyk'].map((p, i) => (
        <Label key={`n-${p}`} x={790} y={260 + i * 90} size="sm" mono tone={i === 2 ? 'accent' : 'muted'} show={s === 2} delay={0.4 + i * 0.5}>
          {p}
        </Label>
      ))}
      <Label x={790} y={640} size="sm" tone="muted" wrap={330} show={s === 2} delay={1.8}>
        one more character = a cell 32 times smaller
      </Label>

      {/* steps 3-5: the index and the query */}
      <Table x={600} y={175} columns={['driver', 'cell']} colW={[130, 180]} rowH={44} rows={DRIVERS.slice(0, 5).map((d) => [d.id, d.cell])} highlightRows={s === 5 ? { 0: 'accent', 1: 'success', 2: 'accent', 3: 'accent', 4: 'accent' } : { 0: 'accent' }} show={s >= 3 && geo} />
      <CodeBlock
        x={560}
        y={480}
        w={420}
        lang="sql"
        lineNumbers={false}
        code={s === 5 ? "WHERE cell IN ('9q8yyk',\n  ...its 8 neighbours)" : "WHERE cell = '9q8yyk'"}
        highlight={[1]}
        show={s >= 3 && geo}
      />
      <Label x={770} y={640} size="sm" tone={s === 5 ? 'success' : 'muted'} wrap={400} show={s >= 3 && geo} delay={s === 5 ? 1.6 : 0.6}>
        {s === 5 ? 'exact distance on the few found: B is nearest' : '1 index lookup finds A'}
      </Label>

      {/* step 6: quadtree */}
      <Box x={320} y={400} w={480} h={480} radius={4} tone="muted" fill="none" show={s === 6} />
      {QT_LINES.map(({ l, level }, i) => (
        <Arrow key={`q${i}`} from={[l[0], l[1]]} to={[l[2], l[3]]} head="none" tone={level === 2 ? 'accent' : 'muted'} show={s === 6} delay={0.6 + level * 0.9} />
      ))}
      {QT_PTS.map(([x, y], i) => (
        <Box key={`qp${i}`} x={x} y={y} w={16} h={16} radius={8} fill="solid" tone="info" show={s === 6} delay={0.2} />
      ))}
      <Label x={780} y={260} size="sm" wrap={340} show={s === 6} delay={0.4}>
        A square with more than 3 points splits into 4 (limit illustrative).
      </Label>
      <Label x={780} y={420} size="sm" tone="accent" wrap={340} show={s === 6} delay={2.6}>
        Crowded downtown: small squares.
      </Label>
      <Label x={780} y={520} size="sm" tone="muted" wrap={340} show={s === 6} delay={2.9}>
        Empty areas: one big square.
      </Label>

      <Label x={500} y={390} size="md" wrap={840} show={s === 7} delay={0.2}>
        Index each point by its map cell (a geohash code or a quadtree square), then search the rider's cell and its neighbours and sort those few by exact distance.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Find what is nearby',
  steps: [
    { caption: 'A rider wants the nearest drivers. Computing the distance to every driver in the country means scanning millions of rows for each request. We need a **geospatial index**: a way to group locations by area so a search reads only the nearby ones.', duration: 12000 },
    { caption: 'Split the map into a grid. Each cell gets a short code, its **geohash**, made by repeatedly halving the map east/west and north/south and writing down which half the point fell into. These are real codes for a few downtown blocks.', duration: 12500 },
    { caption: 'Each extra character splits a cell into 32 smaller ones. So a longer code means a smaller cell, and codes that share a prefix, like `9q8yy`, lie inside the same bigger cell.', duration: 11000 },
    { caption: 'Store each driver with its cell code and index that column. The rider is in `9q8yyk`, so one index lookup returns the drivers in that cell: driver A. No scan.', duration: 11000 },
    {
      caption: 'But look at the map. The rider stands near the right edge of the cell, and driver B, just across the border in `9q8yys`, is much closer than A. Searching one cell missed the nearest driver: the **boundary problem**.',
      duration: 13000,
      checkpoint: {
        prompt: 'The rider is near the edge of cell 9q8yyk. Is driver A, found by searching only that cell, guaranteed to be the closest?',
        options: ['Yes, the rider\'s cell holds the closest driver', 'No, a closer driver can sit just across the border in a neighbouring cell'],
        answer: 1,
        explanation: 'Cell borders are arbitrary lines. A driver a few metres away can be in the next cell, with a different code.',
      },
    },
    { caption: 'The fix: search the rider\'s cell **plus its 8 neighbours**. That returns a handful of candidates; compute the exact distance to each and sort. Driver B wins. Still a few lookups, never a full scan.', duration: 12500 },
    { caption: 'A fixed grid has one weakness: a downtown cell may hold thousands of drivers and a rural one none. A **quadtree** starts with one square and splits any square holding too many points into 4, again and again. Crowded areas get small squares, empty ones stay big.', duration: 14000 },
    { caption: 'The interview answer: index each location by its cell, a geohash code or a quadtree square. To find what is nearby, look up the rider\'s cell and its neighbours, then sort those few candidates by exact distance.', duration: 11500 },
  ],
  Scene,
});

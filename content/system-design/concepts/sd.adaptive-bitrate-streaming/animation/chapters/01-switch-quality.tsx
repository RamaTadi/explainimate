'use client';
import { Arrow, Box, Label, LineChart, Meter, SceneTitle, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   ladder cells faint · the segment the player chose accent · network bandwidth info
 *   the 1080p requirement muted · a draining buffer warning · a stall danger
 * Bitrates, bandwidth and the 0.8 safety margin are illustrative. The player picks each segment from the
 * speed measured while downloading the previous one, which is why segment 5 is still 1080p.
 */

const LADDER: [string, number][] = [['1080p', 4.5], ['720p', 2.5], ['480p', 1.2], ['240p', 0.5]];
const PATH = [2, 0, 0, 0, 0, 2, 2, 0];
const BW = [6, 6, 6, 6, 2, 2, 6, 6];
const GX = 270;
const COL = 88;
const RY = 215;
const ROW = 62;
const cx = (i: number) => GX + i * COL;
const ry = (r: number) => RY + r * ROW;

function bwPoints(n: number): [number, number][] {
  const pts: [number, number][] = [];
  for (let i = 0; i < n; i++) {
    pts.push([i, BW[i]!], [i + 1, BW[i]!]);
  }
  return pts.length ? pts : [[0, 6]];
}

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const grid = s >= 1 && s <= 5;
  const n = c.pick<number>({ 0: 0, 2: 4, 3: 6, 4: 7, 5: 8 });
  const buffer = c.pick<[number, Tone, string]>({ 0: [0, 'success', ''], 2: [0.7, 'success', '12 s'], 3: [0.25, 'warning', '4 s'], 4: [0.55, 'success', '10 s'], 5: [0.75, 'success', '13 s'] });

  return (
    <>
      <SceneTitle sub="every few seconds the player picks a quality">Adaptive bitrate streaming</SceneTitle>

      {/* step 0: one file, one quality */}
      <Box x={500} y={300} w={520} h={90} label="movie.mp4" sub="one file, one quality (1080p)" mono tone="muted" show={s === 0} />
      <Label x={300} y={450} size="sm" tone="danger" wrap={360} show={s === 0} delay={0.6}>
        slow phone network: arrives slower than it plays, so it freezes
      </Label>
      <Label x={700} y={450} size="sm" tone="muted" wrap={360} show={s === 0} delay={1}>
        and a low-quality file would look blurry on fast internet
      </Label>

      {/* the ladder: rows = versions, columns = segments */}
      {LADDER.map(([q, mbps], r) => (
        <Label key={q} x={60} y={ry(r)} size="sm" mono anchor="start" tone="muted" show={grid}>
          {`${q} ${mbps}`}
        </Label>
      ))}
      <Label x={60} y={RY - 52} size="xs" anchor="start" tone="faint" show={grid}>
        version, Mbps
      </Label>
      {PATH.map((_, i) => (
        <Label key={`h${i}`} x={cx(i)} y={RY - 52} size="xs" mono tone="faint" show={grid}>
          {`seg ${i + 1}`}
        </Label>
      ))}
      {LADDER.map((_, r) =>
        PATH.map((p, i) => {
          const chosen = i < n && p === r;
          return <Box key={`c${r}-${i}`} x={cx(i)} y={ry(r)} w={COL - 12} h={48} radius={6} tone={chosen ? 'accent' : 'faint'} fill={chosen ? 'soft' : 'none'} glow={chosen && i === n - 1 && s !== 2} show={grid} delay={s === 1 ? 0.1 * i + 0.05 * r : chosen ? 0.4 + 0.2 * Math.max(0, i - (n - (s === 2 ? 4 : s === 3 ? 2 : 1))) : 0} />;
        }),
      )}
      {PATH.slice(0, Math.max(0, n - 1)).map((p, i) => (
        <Arrow key={`p${i}`} from={[cx(i) + 38, ry(p)]} to={[cx(i + 1) - 38, ry(PATH[i + 1]!)]} tone="accent" width="hair" show={grid} delay={0.5} />
      ))}
      <Label x={GX + 3.5 * COL} y={ry(3) + 62} size="xs" tone="muted" show={s === 1} delay={1.2}>
        every version cut into aligned segments · a manifest lists them · served from a CDN
      </Label>

      {/* bandwidth over time */}
      <LineChart
        x={GX - 38}
        y={500}
        w={8 * COL}
        h={160}
        xDomain={[0, 8]}
        yDomain={[0, 7]}
        yLabel="network speed, Mbps"
        xLabel="time"
        series={[
          { id: 'need', points: [[0, 4.5], [8, 4.5]], tone: 'muted', dashed: true, label: '' },
          { id: 'bw', points: bwPoints(n), tone: 'info' },
        ]}
        show={grid && s >= 2}
      />
      <Label x={GX - 25} y={500 + 160 - (4.5 / 7) * 160 + 20} size="xs" anchor="start" tone="muted" show={grid && s >= 2}>
        1080p needs 4.5
      </Label>
      <Meter x={60} y={600} w={150} value={buffer[0]} tone={buffer[1]} label="buffer" valueLabel={buffer[2]} show={grid && s >= 2} duration={1.5} delay={0.4} />

      <Label x={500} y={390} size="md" wrap={840} show={s === 6} delay={0.2}>
        Transcode into a ladder of qualities cut into aligned segments behind a CDN; the player measures each download and picks the best quality the network sustains, using its buffer to step down before it stalls.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Switch quality per segment',
  steps: [
    { caption: 'One big file at one quality fails both ways. On a slow phone network, 1080p arrives slower than it plays, so the video freezes to **buffer** (wait for data). A low-quality file would look blurry on fast internet. The answer: let each player choose, and keep choosing.', duration: 13000 },
    { caption: 'After upload, the video is **transcoded** into several versions, a **bitrate ladder** (bitrate = bits per second needed). Each version is cut into short **segments** at the same moments, stored as plain files behind a CDN, and listed in a **manifest**.', duration: 13500 },
    { caption: 'The player starts with a modest 480p segment and measures how fast it downloaded: 6 Mbps. For each next segment it picks the highest version that fits under the measured speed with a margin, so it climbs to 1080p. The buffer fills.', duration: 13000 },
    {
      caption: 'The train enters a tunnel: speed falls to 2 Mbps while 1080p segment 5 is downloading. It arrives slowly and the **buffer drains**, but the screen keeps playing from it. Seeing 2 Mbps, the player picks 480p for segment 6.',
      duration: 14000,
      checkpoint: {
        prompt: 'The player just measured 2 Mbps. Versions need 4.5 (1080p), 2.5 (720p), 1.2 (480p) and 0.5 (240p) Mbps. Which version does it fetch next?',
        options: ['1080p', '720p', '480p'],
        answer: 2,
        explanation: '480p is the highest version that fits under 2 Mbps with a safety margin. 720p would need more than the network gives.',
      },
    },
    { caption: 'Smaller segments download faster than they play, so the buffer refills. Because every version is cut at the same moments, switching at a segment boundary is seamless: the picture softens, but it never jumps or freezes.', duration: 12000 },
    { caption: 'Out of the tunnel, the measured speed is 6 Mbps again, and the player climbs straight back to 1080p. The servers did nothing clever: they only served files. Every decision was made by the player for its own network.', duration: 12000 },
    { caption: 'The interview answer: transcode into a ladder of qualities, cut each into aligned segments listed in a manifest and served from a CDN. The player measures each download and picks the best quality the network sustains, using its buffer to step down before it stalls.', duration: 12500 },
  ],
  Scene,
});

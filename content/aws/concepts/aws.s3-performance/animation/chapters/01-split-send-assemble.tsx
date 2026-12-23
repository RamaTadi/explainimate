'use client';
import { Box, Label, Meter, NetNode, SceneTitle, Table, Travel, defineChapter, useLessonClock, type Point } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   the client ink · S3 info · parts in flight accent · a failed part danger
 *   a finished part / the assembled object success · API call names warning
 * Five 10 GB parts keep the picture readable; real tools use many smaller parts.
 */

const CLIENT: Point = [90, 390];
const S3N: Point = [900, 390];
const PARTS = [1, 2, 3, 4, 5];
const ROW0 = 250;
const ROW = 70;
const MX = 300;
const MW = 450;
// fill time (s) per part at 1x, illustrative: they run side by side
const DUR = [2.6, 3.0, 2.8, 2.4, 3.2];

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const parts = s >= 1 && s <= 5;
  const api = c.pick<string>({ 0: '', 1: 'CreateMultipartUpload -> upload ID', 2: 'UploadPart x 5, in parallel', 4: 'UploadPart 3 again', 5: 'CompleteMultipartUpload' });

  return (
    <>
      <SceneTitle sub={c.pick({ 0: 'one huge PUT is fragile', 1: 'multipart upload', 6: 'more throughput levers' })}>Multipart upload</SceneTitle>

      <NetNode kind="client" x={CLIENT[0]} y={CLIENT[1]} size={84} label="backup.tar" sub="50 GB" show={s <= 5} />
      <NetNode kind="storage" x={S3N[0]} y={S3N[1]} size={84} label="S3" tone="info" show={s <= 5} glow={s === 5} />

      {/* step 0: one stream */}
      <Meter x={MX} y={380} w={MW} value={c.pick({ 0: 0.9 })} tone="danger" label="one PUT stream" duration={3} delay={0.4} show={s === 0} />
      <Label x={500} y={480} size="sm" tone="danger" wrap={500} show={s === 0} delay={1.2}>
        Fails at 90%: start again from zero. And one PUT carries at most 5 GB.
      </Label>

      <Label x={500} y={190} size="sm" mono tone="warning" show={parts} key={api}>
        {api}
      </Label>

      {PARTS.map((p, i) => {
        const y = ROW0 + i * ROW;
        const failed = p === 3 && s === 3;
        const value = c.pick<number>({ 1: 0, 2: 1, 3: p === 3 ? 0.6 : 1, 4: 1 });
        const tone = failed ? 'danger' : s >= 2 && !(p === 3 && s === 3) ? 'success' : 'accent';
        const dur = s === 2 ? DUR[i]! : s === 3 && p === 3 ? DUR[i]! * 0.6 : s === 4 && p === 3 ? 1.4 : 0.3;
        return (
          <g key={p}>
            <Box x={MX - 60} y={y + 8} w={90} h={44} label={`part ${p}`} labelSize="xs" mono tone={failed ? 'danger' : 'ink'} show={parts} delay={s === 1 ? 0.6 + i * 0.2 : 0} from="left" />
            <Meter x={MX + 10} y={y} w={MW} value={parts ? value : 0} tone={tone} duration={dur} delay={s === 4 && p === 3 ? 0.6 : 0.2} dim={s === 4 && p !== 3} show={parts && s >= 2} />
          </g>
        );
      })}
      {s === 2 && PARTS.map((p, i) => <Travel key={`t-${p}`} path={[[CLIENT[0] + 46, CLIENT[1]], [MX - 105, ROW0 + i * ROW + 8]]} label={`${p}`} tone="accent" w={40} delay={0.1 * i} duration={0.4} absorb />)}
      <Label x={MX + 10 + MW * 0.6} y={ROW0 + 2 * ROW + 34} size="xs" tone="danger" weight={650} show={s === 3} delay={1.8}>
        connection dropped
      </Label>
      <Label x={MX + MW / 2} y={ROW0 + 5 * ROW + 20} size="sm" tone="success" show={s === 4} delay={2}>
        only part 3 was sent again
      </Label>

      {/* step 5: assemble */}
      {s === 5 && PARTS.map((p, i) => <Travel key={`a-${p}`} path={[[MX + MW + 20, ROW0 + i * ROW + 8], [S3N[0] - 50, S3N[1]]]} label={`${p}`} tone="success" w={40} delay={0.3 + 0.15 * i} duration={0.8} absorb />)}
      <Box x={S3N[0] - 20} y={S3N[1] + 130} w={200} h={52} label="2026/backup.tar" labelSize="xs" mono tone="success" fill="soft" show={s === 5} delay={1.6} from="scale" />
      <Label x={500} y={660} size="sm" tone="muted" wrap={860} show={s === 5} delay={2}>
        Never completed or aborted? The parts stay stored and billed: add a lifecycle rule that aborts them.
      </Label>

      <Table
        x={70}
        y={180}
        columns={['lever', 'what it does']}
        colW={[340, 520]}
        rowH={80}
        rows={[
          ['byte-range GETs', 'download ranges in parallel'],
          ['spread prefixes', 'rate limits apply per prefix'],
          ['retry on 503', 'S3 is adding capacity'],
          ['Transfer Acceleration', 'upload via a nearby edge'],
        ]}
        highlightCols={{ 0: 'accent' }}
        show={s === 6}
      />
      <Label x={500} y={655} size="sm" tone="muted" wrap={860} show={s === 6} delay={0.8}>
        Each prefix handles at least 3,500 writes and 5,500 reads per second, and S3 scales it up as load grows.
      </Label>

      <Label x={500} y={400} size="md" weight={600} wrap={820} lineHeight={1.4} show={s >= 7}>
        Split into parts, send them in parallel, retry only what failed, then let S3 assemble one object.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Split, send, assemble',
  steps: [
    { caption: 'Upload a 50 GB backup in one PUT? A single PUT can carry at most 5 GB, and one long stream that drops at 90% must start again from zero.', duration: 9000 },
    { caption: '**Multipart upload** starts with one call that returns an **upload ID**. The client cuts the file into numbered **parts**; here five, to keep the picture simple.', duration: 9000 },
    { caption: 'The parts upload **in parallel**, each over its own connection, so the client uses far more bandwidth than one stream. Each finished part is stored separately by S3.', duration: 10000 },
    { caption: 'A connection drops: part 3 fails at 60%. Parts 1, 2, 4 and 5 are already safe in S3.', duration: 8000 },
    {
      caption: 'The client resends **only part 3**. Nothing else is touched, so a failure costs one part, not the whole 50 GB.',
      duration: 9000,
      checkpoint: {
        prompt: 'Part 3 of 5 failed halfway. What does the client send again?',
        options: ['The whole 50 GB file', 'Only part 3', 'Parts 3, 4 and 5'],
        answer: 1,
        explanation: 'Each part is uploaded and stored on its own, so only the failed part is retried.',
      },
    },
    { caption: 'A final **complete** call lists the part numbers, and S3 assembles them into one object. Until then the object does not exist; abandoned parts stay billed unless a lifecycle rule aborts them.', duration: 12000 },
    { caption: 'More levers: parallel **byte-range GETs** for downloads, request rates that scale **per prefix**, retrying "503 Slow Down" with backoff, and Transfer Acceleration for far-away clients.', duration: 12000 },
    { caption: 'The interview answer: use multipart upload: start it, upload numbered parts in parallel, retry only failed parts, then complete so S3 assembles them. It is required above 5 GB; spread hot keys across prefixes for throughput.', duration: 11000 },
  ],
  Scene,
});

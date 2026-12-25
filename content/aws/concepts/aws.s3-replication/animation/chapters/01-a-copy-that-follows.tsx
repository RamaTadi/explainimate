'use client';
import { Arrow, Box, Label, NetNode, SceneTitle, Swimlane, Table, Travel, defineChapter, useLessonClock, type Point } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   source bucket (Region A) info · destination bucket (Region B) success
 *   writes from the app warning · the replication copy in flight accent
 *   missing or deleted danger · apps ink
 * Lag times are illustrative.
 */

const AX = 230;
const BX = 770;
const ROWS: Record<string, number> = { old: 300, cat: 380, dog: 460 };
const WRITER: Point = [AX, 650];
const READER: Point = [BX, 650];
const put = (k: string): Point[] => [[AX, WRITER[1] - 50], [AX, ROWS[k]! + 30]];
const copy = (k: string): Point[] => [[AX + 130, ROWS[k]!], [BX - 130, ROWS[k]!]];

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const main = s <= 4;

  return (
    <>
      <SceneTitle sub={c.pick({ 0: 'one rule, two buckets', 1: 'the copy follows the write', 3: 'what is not copied', 5: 'CRR vs SRR' })}>S3 replication</SceneTitle>

      <Swimlane x={40} y={150} w={380} h={370} title="Region A: source" sub="photos-prod, versioning on" tone="info" show={main} />
      <Swimlane x={580} y={150} w={380} h={370} title="Region B: destination" sub="photos-dr, versioning on" tone="success" show={main} />
      <Arrow from={[430, 230]} to={[570, 230]} tone="accent" label="replication rule" labelSize="xs" labelOffset={-22} show={main} delay={0.6} />
      <Label x={500} y={300} size="xs" tone="faint" show={s === 0} delay={1}>
        + IAM role for S3
      </Label>

      {/* source objects */}
      <Box x={AX} y={ROWS.old} w={240} h={52} label="old.jpg" labelSize="sm" mono tone="info" show={main} />
      <Box key={`a-cat-${s >= 4}`} x={AX} y={ROWS.cat} w={240} h={52} label={s >= 4 ? 'delete marker' : 'cat.jpg'} labelSize="sm" mono tone={s >= 4 ? 'danger' : 'info'} dashed={s >= 4} show={main && s >= 1} delay={s === 1 ? 1 : s === 4 ? 1 : 0} from="scale" />
      <Box x={AX} y={ROWS.dog} w={240} h={52} label="dog.jpg" labelSize="sm" mono tone="info" show={main && s >= 2} delay={s === 2 ? 0.9 : 0} from="scale" />

      {/* destination objects */}
      <Box x={BX} y={ROWS.old} w={240} h={52} label="not copied" labelSize="sm" tone="danger" dashed fill="none" show={s === 3} delay={0.4} />
      <Box x={BX} y={ROWS.cat} w={240} h={52} label="cat.jpg" labelSize="sm" mono tone="success" fill="soft" show={main && s >= 1} delay={s === 1 ? 3.6 : 0} glow={s === 4} glowTone="success" from="scale" />
      <Box x={BX} y={ROWS.dog} w={240} h={52} label="dog.jpg" labelSize="sm" mono tone="success" fill="soft" show={main && s >= 2} delay={s === 2 ? 4.4 : 0} from="scale" />

      <NetNode kind="client" x={WRITER[0]} y={WRITER[1]} size={70} label="writer app" show={main} />
      <NetNode kind="client" x={READER[0]} y={READER[1]} size={70} label="reader in Region B" show={s === 2} />

      {/* step 1: write, then async copy */}
      {s === 1 && <Travel key="p1" path={put('cat')} label="PUT cat.jpg" delay={0.2} duration={0.8} absorb />}
      <Label x={AX + 140} y={575} anchor="start" size="sm" tone="success" show={s === 1} delay={1.1}>
        200 OK right away
      </Label>
      {s === 1 && <Travel key="c1" path={copy('cat')} label="copy" tone="accent" delay={1.6} duration={2} absorb />}

      {/* step 2: read from B too early */}
      {s === 2 && <Travel key="p2" path={put('dog')} label="PUT dog.jpg" delay={0.1} duration={0.8} absorb />}
      {s === 2 && <Travel key="r2" path={[[BX, READER[1] - 46], [BX, ROWS.dog! + 30]]} label="GET dog.jpg" delay={1} duration={0.7} absorb />}
      <Label x={BX} y={545} size="sm" weight={650} tone="danger" show={s === 2} delay={1.7}>
        404: not copied yet
      </Label>
      {s === 2 && <Travel key="c2" path={copy('dog')} label="copy" tone="accent" delay={2.2} duration={2.2} absorb />}

      <Label x={500} y={600} size="sm" tone="danger" wrap={420} show={s === 3} delay={0.8}>
        Objects from before the rule need a one-off S3 Batch Replication job.
      </Label>

      {/* step 4: delete */}
      {s === 4 && <Travel key="d" path={put('cat')} label="DELETE cat.jpg" delay={0.2} duration={0.8} absorb />}
      <Label x={500} y={600} size="sm" tone="success" wrap={440} show={s === 4} delay={1.6}>
        Marker not replicated by default: the copy still serves cat.jpg.
      </Label>

      <Table
        x={70}
        y={180}
        columns={['', 'CRR: another Region', 'SRR: same Region']}
        colW={[140, 360, 360]}
        rowH={78}
        rows={[
          ['why', 'disaster recovery', 'gather logs'],
          ['also', 'users near B', 'prod copy for tests'],
          ['also', 'copies far apart', 'copy in other account'],
        ]}
        highlightCols={{ 1: 'info', 2: 'success' }}
        show={s === 5}
      />
      <Label x={500} y={540} size="sm" tone="muted" wrap={820} show={s === 5} delay={0.8}>
        A bad overwrite is replicated too. Versioning, not replication, is what rolls it back.
      </Label>

      <Label x={500} y={400} size="md" weight={600} wrap={820} lineHeight={1.4} show={s >= 6}>
        New versions copied asynchronously to a second bucket: CRR across Regions, SRR within one.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'A copy that follows',
  steps: [
    { caption: 'Two buckets: the **source** in Region A and the **destination** in Region B, both with versioning on. A **replication rule** on the source, plus an IAM role that lets S3 copy, links them.', duration: 10000 },
    { caption: 'The app writes `cat.jpg` to the source and gets **200 OK** at once. Then S3 copies it to the destination in the background, **asynchronously**, usually within seconds to minutes.', duration: 11000 },
    {
      caption: 'The app writes `dog.jpg`, and a reader in Region B asks for it straight away. The copy has not arrived yet, so the reader gets **404**. A moment later the copy lands.',
      duration: 12000,
      checkpoint: {
        prompt: 'A reader asks the destination bucket for `dog.jpg` a moment after the write to the source succeeded. What can it get?',
        options: ['Always the new object: replication is part of the write', 'Possibly a 404 or the old version, because the copy is still on its way', 'An error on the original write'],
        answer: 1,
        explanation: 'Replication is asynchronous. The write finishes on the source first, and the destination catches up a little later.',
      },
    },
    { caption: '`old.jpg` was in the bucket before the rule existed, so it is **not** copied. Existing objects need a separate one-off job, S3 Batch Replication.', duration: 9000 },
    { caption: 'The app deletes `cat.jpg`. The source adds a **delete marker**, but by default the marker is not replicated, and deleting a specific version never is. The destination keeps serving `cat.jpg`.', duration: 12000 },
    { caption: '**CRR** (Cross-Region Replication) suits disaster recovery, nearby reads and "keep copies far apart" rules. **SRR** (Same-Region Replication) suits log gathering, test copies and copies in another account.', duration: 12000 },
    { caption: 'The interview answer: replication asynchronously copies new object versions to a second bucket, CRR to another Region and SRR within one. It needs versioning, skips existing objects unless you run Batch Replication, and does not replicate version deletes.', duration: 12000 },
  ],
  Scene,
});

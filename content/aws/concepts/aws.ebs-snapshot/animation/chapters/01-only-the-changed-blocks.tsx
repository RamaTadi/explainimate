'use client';
import { Box, Label, SceneTitle, Swimlane, Travel, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   the live volume ink · snapshot storage info · a changed block accent
 *   copy in flight warning · the restored volume success · freed blocks danger
 * Block letters are illustrative; a real volume has many thousands of blocks.
 */

const X0 = 230;
const bx = (i: number) => X0 + i * 92 + 40;
const VOL_Y = 210;
const S1_Y = 430;
const S2_Y = 540;
const NEW_Y = 670;
const BW = 80;
const BH = 58;

// block contents of the live volume before and after the app writes
const BEFORE = ['A', 'B', 'C', 'D', 'E', 'F', '', ''];
const AFTER = ['A', 'B', 'C2', 'D', 'E', 'F2', '', ''];
const CHANGED = [2, 5];

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const vol = s >= 2 ? AFTER : BEFORE;
  const store = s >= 1 && s <= 5;
  const freed = s >= 5;

  return (
    <>
      <SceneTitle sub={s === 0 ? 'a volume is a row of blocks' : 'snapshots copy blocks into S3'}>EBS snapshots</SceneTitle>

      {/* the live volume */}
      <Label x={60} y={VOL_Y} anchor="start" size="sm" weight={650} show={s <= 6}>
        vol-1
      </Label>
      <Label x={60} y={VOL_Y + 30} anchor="start" size="xs" tone="faint" show={s <= 6}>
        AZ a
      </Label>
      {vol.map((v, i) => {
        const changed = s >= 2 && CHANGED.includes(i);
        const tone: Tone = v === '' ? 'faint' : changed ? 'accent' : 'ink';
        return (
          <Box
            key={`v-${i}-${v}`}
            x={bx(i)}
            y={VOL_Y}
            w={BW}
            h={BH}
            label={v || 'empty'}
            labelSize={v ? 'md' : 'xs'}
            mono
            tone={tone}
            fill={changed ? 'soft' : 'surface'}
            dashed={v === ''}
            glow={s === 2 && changed}
            show={s <= 6}
            from={s === 2 && changed ? 'scale' : 'fade'}
          />
        );
      })}
      <Label x={500} y={VOL_Y + 62} size="sm" tone="accent" show={s === 2} delay={0.6}>
        the app rewrites two blocks
      </Label>

      {/* snapshot storage */}
      <Swimlane x={40} y={300} w={920} h={310} title="snapshot storage" sub="in S3, run by AWS" tone="info" show={store} active={s === 1 || s === 3} />

      {/* snapshot 1: every used block */}
      <Label x={60} y={S1_Y} anchor="start" size="sm" weight={650} tone="info" show={store} delay={s === 1 ? 0.3 : 0}>
        snap-1
      </Label>
      {s === 1 && BEFORE.map((v, i) => (v ? <Travel key={`t1-${i}`} path={[[bx(i), VOL_Y + 30], [bx(i), S1_Y - 30]]} label={v} delay={0.4 + i * 0.25} duration={0.9} absorb /> : null))}
      {BEFORE.map((v, i) => {
        if (!v) return null;
        const gone = freed && CHANGED.includes(i);
        const kept = freed && !gone;
        return (
          <Box
            key={`s1-${i}`}
            x={bx(i)}
            y={S1_Y}
            w={BW}
            h={BH}
            label={v}
            mono
            tone={gone ? 'danger' : kept ? 'success' : 'info'}
            fill={gone ? 'none' : 'soft'}
            dashed={gone}
            show={store}
            delay={s === 1 ? 1.2 + i * 0.25 : 0}
          />
        );
      })}

      {/* snapshot 2: only the changed blocks, pointers for the rest */}
      <Label x={60} y={S2_Y} anchor="start" size="sm" weight={650} tone="info" show={s >= 3 && store} delay={s === 3 ? 0.3 : 0}>
        snap-2
      </Label>
      {s === 3 && CHANGED.map((i, k) => <Travel key={`t2-${i}`} path={[[bx(i), VOL_Y + 30], [bx(i), S2_Y - 30]]} label={AFTER[i]} tone="warning" delay={0.5 + k * 0.4} duration={1.2} absorb />)}
      {AFTER.map((v, i) => {
        if (!v) return null;
        const own = CHANGED.includes(i);
        return (
          <Box
            key={`s2-${i}`}
            x={bx(i)}
            y={S2_Y}
            w={BW}
            h={BH}
            label={own ? v : 'ref'}
            labelSize={own ? 'md' : 'xs'}
            mono
            tone={own ? 'accent' : 'faint'}
            fill={own ? 'soft' : 'none'}
            dashed={!own}
            show={s >= 3 && store}
            delay={s === 3 ? (own ? 1.8 : 2.4) : 0}
          />
        );
      })}
      <Label x={500} y={S2_Y + 52} size="sm" tone="muted" show={s === 3} delay={2.8}>
        2 blocks copied; the rest point back at snap-1
      </Label>

      {/* restore into a new volume in another AZ */}
      <Label x={60} y={NEW_Y} anchor="start" size="sm" weight={650} tone="success" show={s === 4}>
        vol-2
      </Label>
      <Label x={60} y={NEW_Y + 30} anchor="start" size="xs" tone="faint" show={s === 4}>
        AZ b
      </Label>
      {s === 4 && AFTER.map((v, i) => (v ? <Travel key={`t3-${i}`} path={[[bx(i), CHANGED.includes(i) ? S2_Y + 30 : S1_Y + 30], [bx(i), NEW_Y - 30]]} label={v} tone="warning" delay={0.4 + i * 0.2} duration={1} absorb /> : null))}
      {AFTER.map((v, i) => (
        <Box key={`n-${i}`} x={bx(i)} y={NEW_Y} w={BW} h={BH} label={v || 'empty'} labelSize={v ? 'md' : 'xs'} mono tone={v ? 'success' : 'faint'} dashed={!v} fill={v ? 'soft' : 'surface'} show={s === 4} delay={v ? 1.5 + i * 0.2 : 0.4} />
      ))}

      <Label x={500} y={660} size="sm" tone="danger" wrap={860} show={s === 5} delay={0.6}>
        Delete snap-1: only its old C and F are freed. A, B, D and E stay because snap-2 still points to them.
      </Label>

      {/* rules of thumb */}
      {[
        ['schedule them', 'AWS Backup takes and expires snapshots on a timetable'],
        ['make them consistent', 'flush or pause database writes before the snapshot'],
        ['copy to another Region', 'survive a Region-wide disaster'],
      ].map(([h, d], i) => (
        <g key={h}>
          <Box x={250} y={380 + i * 110} w={340} h={74} label={h} labelSize="sm" tone="info" fill="soft" show={s === 6} delay={0.3 + i * 0.4} />
          <Label x={450} y={380 + i * 110} anchor="start" size="sm" tone="muted" wrap={480} show={s === 6} delay={0.5 + i * 0.4}>
            {d}
          </Label>
        </g>
      ))}

      <Label x={500} y={400} size="md" weight={600} wrap={820} show={s >= 7} lineHeight={1.4}>
        Snapshots are incremental backups in S3; each one can still rebuild the whole volume, in any AZ.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Only the changed blocks',
  steps: [
    { caption: 'An EBS volume stores data in fixed-size chunks called **blocks**. Here `vol-1` in AZ a has six blocks with data and two that were never written.', duration: 8000 },
    { caption: 'Take the first **snapshot**: a point-in-time backup that AWS keeps in S3. It copies every block that holds data, A to F, and skips the empty ones.', duration: 10000 },
    { caption: 'The app keeps running and rewrites two blocks: C becomes C2 and F becomes F2. The other four blocks are unchanged.', duration: 8000 },
    {
      caption: 'Take a second snapshot. It is **incremental**: it copies only C2 and F2. For the four unchanged blocks it stores just a pointer to the copies snap-1 already holds.',
      duration: 12000,
      checkpoint: {
        prompt: 'Since snap-1, only blocks C and F changed. How many blocks does snap-2 copy?',
        options: ['All 8', 'The 6 used blocks', 'Just the 2 changed blocks'],
        answer: 2,
        explanation: 'Snapshots after the first copy only the blocks that changed and point to the rest, so frequent backups stay small.',
      },
    },
    { caption: 'Restore snap-2: AWS builds a **new** volume, here in AZ b, from its own blocks plus the ones it points to in snap-1. Every snapshot describes the **whole** volume.', duration: 11000 },
    { caption: 'Now delete snap-1. AWS frees only the blocks nothing else needs, the old C and F. A, B, D and E are kept because snap-2 points to them, so snap-2 still restores fully.', duration: 12000 },
    { caption: 'In practice: schedule snapshots and their expiry with AWS Backup, flush or pause database writes first so the copy is consistent, and copy snapshots to another Region for disaster recovery.', duration: 11000 },
    { caption: 'The interview answer: an EBS snapshot is a point-in-time backup in S3. Snapshots are incremental, copying only changed blocks, yet each one restores the full volume in any AZ, and deleting old ones never breaks newer ones.', duration: 11000 },
  ],
  Scene,
});

'use client';
import { Box, Label, SceneTitle, Swimlane, Table, Travel, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   commit log / snapshots info · small data files ink · new compacted files success
 *   the compaction job and rows in flight warning · what a query reads accent · expired danger
 * File sizes are illustrative (MB).
 */

const SMALL = [
  { id: 'f1', mb: 40, bin: 2, slot: 0 },
  { id: 'f2', mb: 25, bin: 3, slot: 0 },
  { id: 'f3', mb: 60, bin: 0, slot: 0 },
  { id: 'f4', mb: 15, bin: 3, slot: 1 },
  { id: 'f5', mb: 30, bin: 1, slot: 2 },
  { id: 'f6', mb: 50, bin: 1, slot: 0 },
  { id: 'f7', mb: 20, bin: 2, slot: 3 },
  { id: 'f8', mb: 45, bin: 1, slot: 1 },
  { id: 'f9', mb: 35, bin: 2, slot: 1 },
  { id: 'f10', mb: 10, bin: 0, slot: 2 },
  { id: 'f11', mb: 55, bin: 0, slot: 1 },
  { id: 'f12', mb: 30, bin: 2, slot: 2 },
];
const NEW = [
  { id: 'A', mb: 125 },
  { id: 'B', mb: 125 },
  { id: 'C', mb: 125 },
  { id: 'D', mb: 40 },
];
const BIN_Y = [262, 342, 422, 502];
const NEW_X = 870;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const diagram = s <= 4;
  const binned = s >= 1;
  const committed = s >= 3;
  const expired = s === 4;

  const pos = (f: (typeof SMALL)[number], i: number): [number, number] =>
    binned ? [380 + f.slot * 82, BIN_Y[f.bin]!] : [380 + (i % 6) * 96, 270 + Math.floor(i / 6) * 90];

  return (
    <>
      <SceneTitle sub="bin → rewrite → commit → clean up">Compaction in a lake table</SceneTitle>

      {/* commit log */}
      <Swimlane x={40} y={130} w={260} h={460} tone="info" title="commit log" active={s === 3} focusDelay={1.6} show={diagram} />
      <Box x={170} y={260} w={210} h={80} label="v5" sub={expired ? 'expired' : '12 small files'} tag={committed ? undefined : 'latest'} mono tone={expired ? 'danger' : 'info'} dashed={expired} fill="soft" show={diagram} />
      <Box x={170} y={380} w={210} h={80} label="v6" sub="A · B · C · D" tag="latest" mono tone="info" fill="soft" glow={s === 3} glowTone="info" show={diagram && committed} delay={s === 3 ? 1.6 : 0} />

      {/* data files */}
      <Swimlane x={330} y={130} w={630} h={460} tone="muted" title="data files" sub={binned ? 'target 128 MB per file' : 'dt=2025-01-01, 415 MB in total'} show={diagram} />
      {SMALL.map((f, i) => {
        const [x, y] = pos(f, i);
        const read = s === 0 || s === 2;
        const tone: Tone = expired ? 'danger' : read ? 'accent' : 'ink';
        return (
          <Box key={f.id} x={x} y={y} w={binned ? 76 : 84} h={binned ? 64 : 70} label={f.id} sub={`${f.mb} MB`} mono labelSize="sm" tone={tone} fill="surface" dashed={expired} show={diagram} delay={s === 1 ? i * 0.05 : 0} />
        );
      })}
      {BIN_Y.map((y, b) => (
        <Label key={`sum${b}`} x={725} y={y} size="sm" mono tone="warning" show={diagram && binned && !expired} delay={s === 1 ? 1.2 + b * 0.2 : 0}>
          {`= ${NEW[b]!.mb}`}
        </Label>
      ))}
      {NEW.map((n, b) => {
        const read = committed && !expired;
        return (
          <Box
            key={n.id}
            x={NEW_X}
            y={BIN_Y[b]}
            w={140}
            h={64}
            label={n.id}
            sub={`${n.mb} MB`}
            mono
            labelSize="sm"
            tone={read ? 'accent' : 'success'}
            fill="soft"
            dashed={!committed}
            show={diagram && s >= 2}
            delay={s === 2 ? 1.2 + b * 0.3 : 0}
          />
        );
      })}
      {s === 2 &&
        BIN_Y.map((y, b) => <Travel key={`w${b}`} path={[[765, y], [NEW_X - 75, y]]} label="rows" tone="warning" absorb delay={0.2 + b * 0.3} duration={0.9} />)}
      <Label x={500} y={622} size="sm" tone={expired ? 'danger' : 'success'} wrap={900} show={s === 2 || expired} delay={0.6}>
        {expired ? 'cleanup deletes the small files once v5 expires' : 'new files written, but no snapshot lists them yet'}
      </Label>

      {/* the readers */}
      <Box x={300} y={690} w={500} h={64} label={committed ? 'running query: pinned to v5' : 'query: reads v5'} sub={committed ? 'finishes on the 12 small files' : '12 files'} labelSize="sm" tone="accent" fill="soft" show={s <= 3} />
      <Box x={770} y={690} w={360} h={64} label="new query: reads v6" sub="4 files, same rows" labelSize="sm" tone="accent" fill="soft" glow={s === 3} show={committed && diagram} delay={s === 3 ? 2 : 0} />

      {/* conflicts */}
      <Table
        x={60}
        y={170}
        columns={['meanwhile, another job...', 'compaction commit']}
        colW={[480, 400]}
        rowH={66}
        rows={[
          ['appended new files', 'no conflict: commits'],
          ['updated rows in f6', 'rejected: retry that bin'],
        ]}
        highlightRows={{ 0: 'success', 1: 'danger' }}
        show={s === 5}
      />

      {/* sizing */}
      <Table
        x={60}
        y={170}
        columns={['target size', 'effect']}
        colW={[260, 620]}
        rowH={66}
        rows={[
          ['too small', 'per-file overhead comes back'],
          ['too large', 'less parallelism, less skipping'],
          ['too large', 'rewriting one file is costly'],
          ['typical', 'about 128 MB to 1 GB'],
        ]}
        highlightRows={{ 0: 'danger', 1: 'danger', 2: 'danger', 3: 'success' }}
        show={s >= 6}
      />
      <Label x={500} y={560} size="sm" tone="muted" wrap={860} show={s >= 7} delay={0.2}>
        Bin to a target size, write new files, commit one snapshot that swaps them in, clean up later.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Bin, rewrite, commit',
  steps: [
    { caption: 'One day of a lake table holds **12 small files**, 415 MB in total (sizes are illustrative). Snapshot v5, the latest entry in the commit log, lists all 12, so every query opens 12 files.', duration: 9500 },
    { caption: '**Plan.** The compaction job picks a target size, here 128 MB, and groups the small files into **bins** that add up to just under it: 125, 125, 125 and the 40 MB that is left.', duration: 10000 },
    { caption: '**Rewrite.** For each bin the job reads its files and writes one new file: A, B, C, D. No snapshot lists them yet, so queries keep reading the 12 small files of v5.', duration: 10000 },
    {
      caption: '**Commit.** One new snapshot, v6, removes the 12 small files and adds A to D, all at once. A query that started on v5 finishes on v5; new queries read 4 files. The rows are identical.',
      duration: 12000,
      checkpoint: {
        prompt: 'The compaction commits v6 while a long query that started on v5 is still running. What does that query read?',
        options: ['It switches to the 4 new files mid-scan', 'It keeps reading the 12 small files of v5 to the end', 'It fails because its files were replaced'],
        answer: 1,
        explanation: 'A query reads one snapshot from start to end. The small files are still on disk, so it finishes on v5; only new queries use v6.',
      },
    },
    { caption: '**Clean up later.** The small files stay on disk so time travel to v5 still works. Once v5 is past the retention period, a cleanup job (snapshot expiry or vacuum) deletes them.', duration: 10000 },
    { caption: 'At commit time the job checks that the files it replaces are still current. A job that only **appended** new files does not conflict. If another job **updated rows** in one of those files, the commit is rejected and that bin is retried.', duration: 11500 },
    { caption: 'Picking the target size: too small brings back the per-file overhead; too large means fewer files to read in parallel, wider min/max ranges so less skipping, and costly rewrites. About 128 MB to 1 GB is typical.', duration: 11500 },
    { caption: 'The interview answer: compaction bins small files to a target size, writes new files, then atomically commits a snapshot that swaps them in. Rows never change, readers never see a half state, and old files stay until cleanup.', duration: 10500 },
  ],
  Scene,
});

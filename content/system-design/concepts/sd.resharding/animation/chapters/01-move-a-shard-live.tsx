'use client';
import { Box, Label, NetNode, SceneTitle, Swimlane, Table, Travel, defineChapter, useLessonClock, type Point, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   client ink · old shards A and B info · new shard C success
 *   keys that will move accent · requests and changes in flight warning · problems danger
 * Key ranges (0-999) and keys are illustrative.
 */

const CLIENT: Point = [110, 560];
const LANE_Y = 380;
const LANE_H = 330;
const A_X = 300;
const C_X = 535;
const B_X = 770;
const LW = 210;
const ax = A_X + LW / 2;
const cx = C_X + LW / 2;
const ROW_Y = [492, 550, 608, 666];
const A_KEYS = ['k120', 'k260', 'k310', 'k480'];
const MOVING = ['k260', 'k310', 'k480'];
const PHASES = ['copy', 'catch up', 'flip', 'clean up'];
const PHASE_AT: Record<number, number> = { 0: -1, 2: 0, 3: 1, 5: 2, 6: 3 };

/** When each key's copy lands on C: [step, delay]. */
const COPY: Record<string, [number, number]> = { k260: [2, 1.4], k310: [2, 2.6], k480: [4, 1.3] };

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const diagram = s <= 6;
  const phase = c.pick(PHASE_AT);
  const flipped = s >= 5;
  const keyTone = (k: string): Tone => (s === 1 && MOVING.includes(k) ? 'accent' : 'info');
  const val = (k: string, onC: boolean) => {
    if (k !== 'k310') return 'v1';
    if (s < 3) return 'v1';
    if (s > 3) return 'v2';
    return onC ? 'v1' : 'v2';
  };
  const rows = flipped
    ? [
        ['0–249', 'A'],
        ['250–499', 'C'],
        ['500–999', 'B'],
      ]
    : [
        ['0–499', 'A'],
        ['500–999', 'B'],
      ];
  const rowKeys = flipped ? ['a', 'c', 'b'] : ['a', 'b'];
  const toA: Point[] = [[CLIENT[0] + 44, CLIENT[1]], [A_X - 6, CLIENT[1]]];
  const toC: Point[] = [[CLIENT[0], CLIENT[1] - 48], [CLIENT[0], 360], [cx, 360], [cx, LANE_Y + 6]];

  return (
    <>
      <SceneTitle sub="copy, catch up, flip, clean up">Resharding while serving</SceneTitle>

      {/* the shard map */}
      <Table x={60} y={170} label="shard map" columns={['keys', 'shard']} colW={[160, 100]} rowH={42} rows={rows} rowKeys={rowKeys} highlightRows={flipped && s <= 6 ? { 1: 'success' } : {}} show={diagram} delay={s === 5 ? 1.2 : 0} />
      <Label x={60} y={322} anchor="start" size="sm" tone="accent" show={s >= 1 && s <= 4}>
        plan: 250–499 → C
      </Label>

      {/* phase tracker */}
      {PHASES.map((p, i) => (
        <Box key={p} x={450 + i * 140} y={230} w={128} h={50} label={p} labelSize="sm" tone={phase === i ? 'accent' : phase > i ? 'success' : 'muted'} fill={phase === i ? 'soft' : 'surface'} glow={phase === i} glowTone="accent" show={diagram && s >= 1} delay={0.1 * i} />
      ))}

      <NetNode kind="client" x={CLIENT[0]} y={CLIENT[1]} size={80} label="client" show={diagram} />

      {/* shards */}
      <Swimlane x={A_X} y={LANE_Y} w={LW} h={LANE_H} title="shard A" sub={s >= 6 ? 'room again' : s === 0 ? 'almost full' : '0–499 today'} tone="info" active={s === 0 || s === 3 || s === 6} show={diagram} />
      <Swimlane x={C_X} y={LANE_Y} w={LW} h={LANE_H} title="shard C (new)" sub={s === 4 ? 'caught up' : flipped ? 'owns 250–499' : 'empty, not live'} tone="success" active={s === 1 || s === 4 || s === 5} show={diagram && s >= 1} delay={s === 1 ? 0.3 : 0} />
      <Swimlane x={B_X} y={LANE_Y} w={200} h={LANE_H} title="shard B" sub="500–999" tone="info" dim={s >= 1 && s <= 6} show={diagram} />
      {['k610', 'k870'].map((k, i) => (
        <Box key={k} x={B_X + 100} y={ROW_Y[i]!} w={160} h={44} label={`${k} = v1`} labelSize="sm" mono tone="info" fill="surface" show={diagram} />
      ))}
      <Label x={ax} y={732} size="xs" tone="danger" show={s === 0} delay={0.6}>
        disk and CPU near the limit
      </Label>

      {/* keys on A */}
      {A_KEYS.map((k, i) => (
        <Box key={`A-${k}-${val(k, false)}`} x={ax} y={ROW_Y[i]!} w={170} h={44} label={`${k} = ${val(k, false)}`} labelSize="sm" mono tone={keyTone(k)} fill="surface" glow={s === 3 && k === 'k310'} glowTone="warning" from={s === 3 && k === 'k310' ? 'scale' : 'fade'} delay={s === 3 && k === 'k310' ? 1.3 : 0} show={diagram && (s < 6 || !MOVING.includes(k))} />
      ))}

      {/* copies on C */}
      {MOVING.map((k) => {
        const i = A_KEYS.indexOf(k);
        const [st, dl] = COPY[k]!;
        const v = val(k, true);
        const changed = s === 3 && k === 'k310';
        return (
          <g key={`C-${k}`}>
            {s === st && <Travel key={`cp-${k}`} path={[[ax + 60, ROW_Y[i]!], [cx - 60, ROW_Y[i]!]]} label="copy" size="xs" tone="warning" absorb delay={dl - 1} duration={0.9} />}
            <Box key={`C-${k}-${v}`} x={cx} y={ROW_Y[i]!} w={170} h={44} label={`${k} = ${v}`} labelSize="sm" mono tone="success" fill="surface" from="scale" delay={s === st ? dl : changed ? 3.0 : 0} glow={changed} glowTone="warning" show={diagram && s >= st} />
          </g>
        );
      })}

      {/* step 3: a write lands on A, the change log replays it onto C */}
      {s === 3 && <Travel key="w310" path={[toA[0]!, [250, CLIENT[1]], [250, ROW_Y[2]!], [ax - 90, ROW_Y[2]!]]} label="k310 = v2" size="xs" tone="warning" absorb delay={0.2} duration={1.1} />}
      {s === 3 && <Travel key="log310" path={[[ax + 60, ROW_Y[2]!], [cx - 60, ROW_Y[2]!]]} label="log" size="xs" tone="warning" absorb delay={2.1} duration={0.9} />}
      <Label x={(ax + cx) / 2} y={732} size="xs" tone="muted" show={s === 3} delay={2.2}>
        change log replays every write from A onto C
      </Label>

      {/* reads and writes keep flowing */}
      {(s === 0 || s === 2) && <Travel key={`rA${s}`} path={toA} label="read" size="xs" tone="warning" absorb delay={0.6} duration={1} />}
      <Label x={CLIENT[0]} y={660} size="xs" tone="muted" show={s === 2} delay={0.6}>
        A still serves
      </Label>
      <Label x={cx} y={337} size="xs" tone="warning" show={s === 5}>
        writes for 250–499 paused a moment
      </Label>
      {s === 5 && <Travel key="rC" path={toC} label="k310?" size="xs" tone="warning" absorb delay={2.2} duration={1.3} />}
      <Label x={ax} y={732} size="xs" tone="success" show={s === 6} delay={0.2}>
        counts match on A and C, so old rows deleted
      </Label>

      <Table
        x={60}
        y={180}
        columns={['phase', 'who owns 250–499']}
        colW={[380, 500]}
        rowH={62}
        rows={[
          ['1 copy in background', 'A (serves everything)'],
          ['2 replay change log', 'A (C catches up)'],
          ['3 pause, flip the map', 'C from now on'],
          ['4 verify, delete on A', 'C'],
        ]}
        highlightRows={{ 2: 'accent' }}
        show={s === 7}
      />
      <Label x={500} y={560} size="sm" tone="danger" wrap={860} show={s === 7} delay={0.6}>
        Flip before the copy has caught up and every write not yet replayed is lost.
      </Label>
      <Label x={500} y={380} size="md" wrap={840} show={s === 8} delay={0.2}>
        Copy the moving range in the background, replay the old shard's change log until the copy catches up, pause briefly, flip the shard map, then verify and delete the old rows.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Move a shard while serving',
  steps: [
    { caption: 'Two shards, A and B. A **shard** is one database server holding one slice of the rows. The **shard map** says which keys live where, and every request looks it up. Shard A is nearly full.', duration: 11000 },
    { caption: 'We add an empty shard C and plan to give it keys 250–499. Only those keys move, not everything: that is why splitting a range, or consistent hashing, beats `hash % N`. The map still says A.', duration: 12000 },
    { caption: '**Phase 1, copy.** Rows for 250–499 are copied from A to C in the background, a batch at a time. The map still points at A, so A keeps serving every read and write.', duration: 11500 },
    {
      caption: '**Phase 2, catch up.** The write goes to A, the owner, and A\'s **change log**, its ordered list of every change, replays it onto C. C never misses an update.',
      duration: 12500,
      checkpoint: {
        prompt: 'The copy is half done and C already has k310. A client now updates k310. Where should that write go?',
        options: ['Straight to C, since C has the row', 'To A, the current owner; A\'s change log replays it onto C', 'Reject it until the move finishes'],
        answer: 1,
        explanation: 'Until the flip, A is the only owner. Writing to A and replaying its change log keeps one source of truth and keeps the site up.',
      },
    },
    { caption: 'The last rows are copied and the replay keeps going until C is only moments behind A: C has **caught up**.', duration: 8500 },
    { caption: '**Phase 3, flip.** Writes for 250–499 pause for a moment, the last changes are applied, and the shard map now says C. The next request for k310 goes straight to C.', duration: 12000 },
    { caption: '**Phase 4, clean up.** Compare the copy, for example row counts on both sides, and only then delete the moved rows from A. A has room again.', duration: 10000 },
    { caption: 'Ownership moves only at the flip. Before it, throwing C away undoes everything. The one ordering mistake: flipping before C has caught up loses the writes not yet replayed.', duration: 11500 },
    { caption: 'The interview answer: copy the moving range in the background, replay the old shard\'s change log until the copy catches up, pause briefly, flip the shard map, then verify and delete the old rows.', duration: 11000 },
  ],
  Scene,
});

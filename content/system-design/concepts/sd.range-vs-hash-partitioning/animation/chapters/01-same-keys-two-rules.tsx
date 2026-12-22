'use client';
import { Box, Label, SceneTitle, Swimlane, Table, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   shard 1 accent · shard 2 info · shard 3 success (every key takes its shard's tone)
 *   new keys warning · overload / extra work danger
 * Hash values are illustrative: a real hash scrambles keys the same way, just less neatly.
 */

const SHARD_TONES: Tone[] = ['accent', 'info', 'success'];
const CX = [330, 560, 790];
const RANGE_Y = 128;
const HASH_Y = 428;
const BAND_H = 286;

const rangeShard = (k: number) => (k <= 4 ? 0 : k <= 8 ? 1 : 2);
// illustrative hash(key) % 3
const HASH: Record<number, number> = { 1: 1, 2: 2, 3: 0, 4: 2, 5: 0, 6: 1, 7: 0, 8: 1, 9: 2, 10: 1, 11: 2, 12: 0, 13: 2, 14: 0, 15: 1 };

function placed(keys: number[], shardOf: (k: number) => number, bandY: number) {
  const slot = [0, 0, 0];
  return keys.map((k) => {
    const sh = shardOf(k);
    const p = slot[sh]!++;
    return { k, sh, x: CX[sh]! - 75 + (p % 4) * 50, y: bandY + 162 + Math.floor(p / 4) * 48 };
  });
}

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const keys = s >= 4 ? Array.from({ length: 15 }, (_, i) => i + 1) : Array.from({ length: 12 }, (_, i) => i + 1);
  const range = s >= 1 && s <= 4 ? placed(keys, rangeShard, RANGE_Y) : [];
  const hash = s >= 2 && s <= 4 ? placed(keys, (k) => HASH[k]!, HASH_Y) : [];
  const q = s === 3; // range query: keys 5..8
  const inQ = (k: number) => k >= 5 && k <= 8;
  const table = s >= 5;

  const band = (y: number, title: string, sub: string, active: boolean, isHash: boolean) => (
    <>
      <Swimlane x={30} y={y} w={940} h={BAND_H} title={title} sub={sub} tone="ink" active={active} show={!table} />
      {CX.map((cx, i) => {
        const hot = s === 4 && !isHash && i === 2;
        const work = q && (isHash || i === 1);
        return <Swimlane key={`${y}-${i}`} x={cx - 110} y={y + 86} w={220} h={190} title={`shard ${i + 1}`} tone={hot ? 'danger' : SHARD_TONES[i]} active={work || hot} dim={q && !work} focusDelay={0.6} show={!table} />;
      })}
    </>
  );

  return (
    <>
      <SceneTitle sub="keys 1–12 on three shards">Range vs hash partitioning</SceneTitle>

      {band(RANGE_Y, 'range', 'shard 1: 1–4 · shard 2: 5–8 · shard 3: 9–12', s === 1 || s === 3 || s === 4, false)}
      {band(HASH_Y, 'hash', 'shard = hash(key) % 3 (illustrative)', s === 2 || s === 3 || s === 4, true)}

      {[...range.map((r) => ({ ...r, b: 'r' })), ...hash.map((r) => ({ ...r, b: 'h' }))].map((r) => {
        const fresh = r.k > 12;
        const lit = q && inQ(r.k);
        return (
          <Box
            key={`${r.b}${r.k}`}
            x={r.x}
            y={r.y}
            w={44}
            h={38}
            label={String(r.k)}
            labelSize="sm"
            mono
            tone={fresh ? 'warning' : SHARD_TONES[r.sh]}
            fill="surface"
            glow={lit || (fresh && s === 4)}
            glowTone={fresh ? 'warning' : SHARD_TONES[r.sh]}
            opacity={q && !lit ? 0.35 : 1}
            delay={fresh ? 0.5 + (r.k - 13) * 0.4 : s === (r.b === 'r' ? 1 : 2) ? 0.3 + r.k * 0.08 : 0}
            from="down"
          />
        );
      })}

      {/* step 3 verdicts */}
      <Label x={950} y={RANGE_Y + 34} anchor="end" size="sm" tone="success" weight={650} show={q} delay={0.9}>
        keys 5–8: one shard
      </Label>
      <Label x={950} y={HASH_Y + 34} anchor="end" size="sm" tone="danger" weight={650} show={q} delay={1.2}>
        keys 5–8: every shard
      </Label>
      {/* step 4 verdicts */}
      <Label x={950} y={RANGE_Y + 34} anchor="end" size="sm" tone="danger" weight={650} show={s === 4} delay={1.9}>
        new keys pile on the last shard
      </Label>
      <Label x={950} y={HASH_Y + 34} anchor="end" size="sm" tone="success" weight={650} show={s === 4} delay={1.9}>
        new keys spread out
      </Label>

      <Table
        x={40}
        y={170}
        colW={[290, 315, 315]}
        rowH={64}
        columns={['', 'range', 'hash']}
        rows={[
          ['neighbour keys', 'together', 'scattered'],
          ['range query', 'one or few shards', 'every shard'],
          ['load spread', 'uneven: hot spots', 'even'],
          ['increasing keys', 'all on last shard', 'spread out'],
        ]}
        highlightCols={{ 1: 'accent', 2: 'info' }}
        show={table}
      />
      <Label x={500} y={540} size="sm" tone="ink" wrap={900} show={s === 6} delay={0.4}>
        common mix: hash the first part of a key (user), keep the second part sorted (time)
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Same keys, two rules',
  steps: [
    {
      caption: 'Twelve keys, three shards. A **partitioning rule** decides which shard holds each key. We will place the same keys with two different rules and compare.',
      duration: 8500,
    },
    {
      caption: '**Range partitioning**: each shard owns a continuous range of keys, 1–4, 5–8 and 9–12. Keys that are next to each other stay together, in order.',
      duration: 9500,
    },
    {
      caption: '**Hash partitioning**: a **hash function** turns each key into a scrambled number, and `hash(key) % 3` (the remainder after dividing by 3) picks the shard. Neighbouring keys land on unrelated shards, and each shard gets about a third.',
      duration: 12000,
    },
    {
      caption: 'Now a **range query**: "keys 5 to 8". With ranges, they all sit on shard 2, so one shard answers. With hashing they are scattered, so the query must ask **every** shard and merge.',
      checkpoint: {
        prompt: 'A query asks for keys 5 to 8. How many shards must answer under range partitioning, and under hash partitioning?',
        options: ['Range: 1, hash: 1', 'Range: 1, hash: all 3', 'Range: all 3, hash: 1'],
        answer: 1,
        explanation: 'Ranges keep neighbours together, so keys 5–8 are on one shard. Hashing scatters them, so every shard may hold some.',
      },
      duration: 12000,
    },
    {
      caption: 'Now new keys 13, 14, 15 arrive, always bigger than the last, like timestamps or auto-increment ids. With ranges they all fall into the last range, so shard 3 takes every new write: a **hot spot**. With hashing they spread out.',
      duration: 13000,
    },
    {
      caption: 'Side by side. Range keeps order and makes range scans cheap, but risks hot spots and needs good split points. Hash spreads load evenly, but loses order, so range queries hit every shard.',
      duration: 11500,
    },
    {
      caption: 'Interview answer: use range when you scan ordered ranges and the keys arrive evenly; use hash for even load on point lookups. A common mix is a compound key: hash the user to pick the shard, then keep each user\'s rows sorted by time inside it.',
      duration: 13000,
    },
  ],
  Scene,
});

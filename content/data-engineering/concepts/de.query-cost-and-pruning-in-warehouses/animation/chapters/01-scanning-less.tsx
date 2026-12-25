'use client';
import { Box, CodeBlock, Label, Meter, SceneTitle, Table, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   storage blocks muted · blocks the query reads accent · bytes-scanned meter warning → success
 *   skipped data dimmed · traps danger
 */

const COLS = ['event_id', 'user_id', 'page', 'country', 'ts', 'device', 'browser', 'referrer', 'ip', 'payload'];
const PICKED = [1, 2, 3];
const colX = (i: number) => 234 + i * 74;
const DAY_Y = (d: number) => 452 + d * 30;

// Illustrative bytes scanned (GB), computed: 2000 * 3/10 = 600; 600 * 7/365 ≈ 11.5; clustered: 1 of 10 blocks ≈ 1.15.
const GB: Record<number, number> = { 0: 2000, 1: 2000, 2: 600, 3: 11.5, 4: 1.15, 5: 1.15, 6: 1.15 };
const fmt = (v: number) => (v >= 100 ? v.toLocaleString('en-US') : v.toFixed(v < 2 ? 2 : 1));

const SQL: Record<number, string> = {
  0: 'SELECT * FROM events',
  1: 'SELECT * FROM events LIMIT 10',
  2: 'SELECT user_id, page, country FROM events',
  3: "SELECT user_id, page, country FROM events\nWHERE dt >= '2026-12-12'",
  4: "...WHERE dt >= '2026-12-12' AND country = 'IN'\n-- table clustered by country",
};

// One day's storage blocks after clustering by country: each block holds a narrow min–max range.
const BLOCKS = ['AR–BR', 'BR–CN', 'CN–DE', 'DE–ES', 'ES–FR', 'FR–GB', 'GB–ID', 'IN–IN', 'IT–MX', 'MX–US'];

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const grid = s <= 3;
  const colRead = (i: number) => s < 2 || PICKED.includes(i);
  const olderRead = s < 3;
  const gb = GB[s] ?? 1.15;
  const meterTone: Tone = gb < 20 ? 'success' : 'warning';

  return (
    <>
      <SceneTitle sub="time and cost follow bytes scanned">Why a warehouse query is expensive</SceneTitle>
      <CodeBlock x={60} y={125} w={880} lang="sql" lineNumbers={false} code={SQL[Math.min(s, 4)]!} highlight={s >= 1 && s <= 4 ? [s === 3 ? 2 : 1] : []} highlightTone={s === 1 ? 'danger' : 'accent'} show={s <= 4} />

      {/* the table: 10 columns x (358 older days + last 7 days) */}
      {COLS.map((name, i) => (
        <Label key={name} x={colX(i)} y={i % 2 === 0 ? 262 : 288} size="xs" mono tone={colRead(i) ? 'muted' : 'faint'} show={grid}>
          {name}
        </Label>
      ))}
      <Label x={190} y={370} anchor="end" size="xs" tone={olderRead ? 'ink' : 'faint'} show={grid}>
        358 older days
      </Label>
      <Label x={190} y={DAY_Y(3)} anchor="end" size="xs" tone="ink" show={grid}>
        last 7 days
      </Label>
      {COLS.map((name, i) => (
        <g key={name}>
          <g opacity={colRead(i) && olderRead ? 1 : 0.18} style={{ transition: 'opacity 0.6s' }}>
            <Box x={colX(i)} y={370} w={66} h={130} tone={s >= 2 ? 'accent' : 'muted'} fill={s >= 2 ? 'soft' : 'surface'} radius={6} show={grid} />
          </g>
          {[0, 1, 2, 3, 4, 5, 6].map((d) => (
            <g key={d} opacity={colRead(i) ? 1 : 0.18} style={{ transition: 'opacity 0.6s' }}>
              <Box x={colX(i)} y={DAY_Y(d)} w={66} h={24} tone={s >= 2 ? 'accent' : 'muted'} fill={s >= 2 ? 'soft' : 'surface'} radius={4} glow={s === 3 && PICKED.includes(i)} show={grid} />
            </g>
          ))}
        </g>
      ))}
      <Label x={500} y={225} size="sm" tone="danger" weight={650} show={s === 1} delay={0.4}>
        LIMIT trims the output; every column of every day is still read
      </Label>

      {/* step 4: inside one day, blocks clustered by country */}
      <Label x={500} y={300} size="sm" tone="muted" wrap={860} show={s === 4}>
        one day of the table, clustered by country: 10 storage blocks
      </Label>
      <Label x={60} y={360} anchor="start" size="xs" tone="faint" show={s === 4}>
        country min–max per block
      </Label>
      {BLOCKS.map((b, i) => (
        <g key={b} opacity={i === 7 ? 1 : 0.35}>
          <Box x={140 + (i % 5) * 180} y={i < 5 ? 410 : 495} w={164} h={70} mono labelSize="sm" label={b} tone={i === 7 ? 'success' : 'muted'} fill={i === 7 ? 'soft' : 'surface'} glow={i === 7} glowTone="success" show={s === 4} delay={0.3 + i * 0.05} />
        </g>
      ))}
      <Label x={500} y={580} size="sm" tone="success" weight={650} wrap={860} show={s === 4} delay={1.2}>
        only IN–IN can hold 'IN': 9 of 10 blocks skipped
      </Label>
      <Label x={500} y={630} size="xs" tone="faint" wrap={860} show={s === 4} delay={1.6}>
        unclustered, every block would span AR–US and nothing could be skipped
      </Label>

      {/* step 5: verify */}
      <Table
        x={90}
        y={200}
        label="bytes scanned per version (illustrative)"
        columns={['change', 'bytes scanned']}
        colW={[520, 300]}
        rowH={56}
        rows={[
          ['SELECT *', '2,000 GB'],
          ['+ LIMIT 10', '2,000 GB'],
          ['3 named columns', '600 GB'],
          ['+ filter on dt (7 days)', '11.5 GB'],
          ['+ clustered, country = IN', '1.15 GB'],
        ]}
        highlightRows={{ 1: 'danger', 4: 'success' }}
        show={s === 5}
      />
      <Label x={500} y={615} size="sm" tone="muted" wrap={860} show={s === 5} delay={0.6}>
        check the estimate in a dry run or query plan, then the query profile after
      </Label>

      {/* step 6: summary */}
      <Box x={500} y={260} w={860} h={70} tone="accent" fill="soft" label="name only the columns you need" labelSize="sm" show={s >= 6} />
      <Box x={500} y={350} w={860} h={70} tone="accent" fill="soft" label="filter on the partition column itself" labelSize="sm" show={s >= 6} delay={0.2} />
      <Box x={500} y={440} w={860} h={70} tone="accent" fill="soft" label="cluster by the columns you often filter on" labelSize="sm" show={s >= 6} delay={0.4} />
      <Box x={500} y={530} w={860} h={70} tone="danger" fill="soft" label="LIMIT does not shrink the scan" labelSize="sm" show={s >= 6} delay={0.6} />

      <Meter x={60} y={690} w={880} h={18} value={gb / 2000} tone={meterTone} label="bytes scanned (illustrative)" valueLabel={`${fmt(gb)} GB of 2,000 GB`} show={s <= 5} />
    </>
  );
}

export default defineChapter({
  title: 'Scanning less',
  steps: [
    {
      caption: 'An illustrative `events` table: 2,000 GB, 10 columns, one **partition** per day for a year. A cloud warehouse bills, in time or money, by the **bytes a query scans**. `SELECT *` reads everything: 2,000 GB.',
      duration: 10000,
    },
    {
      caption: 'Add `LIMIT 10`. You get 10 rows back, but the scan is unchanged: every column of every day is still read. **LIMIT trims the result, not the scan.**',
      duration: 9000,
      checkpoint: {
        prompt: 'You add `LIMIT 10` to `SELECT * FROM events`. What happens to the bytes scanned?',
        options: ['It drops to almost nothing: only 10 rows are read', 'It stays at about 2,000 GB', 'It halves'],
        answer: 1,
        explanation: 'LIMIT cuts the rows returned. The engine still reads the columns and partitions the query touches, so the scan stays the same.',
      },
    },
    {
      caption: 'Name only the columns you need. The storage is columnar, so asking for `user_id`, `page` and `country`, 3 of 10 columns, reads only those: **600 GB**.',
      duration: 9000,
    },
    {
      caption: 'Filter on the partition column `dt`. The engine drops the 358 older days before opening a file, so only 7 of 365 daily partitions are read: about **11.5 GB**.',
      duration: 9500,
    },
    {
      caption: 'Now filter on `country` too. **Clustering** keeps rows sorted by a chosen column, so each storage block holds a narrow range. The min/max stats show only one block per day can hold `IN`: about **1.15 GB**.',
      duration: 11500,
    },
    {
      caption: 'Verify, do not assume. Check the estimated bytes in a dry run or the query plan before running, then the query profile after. Each change should show up as a smaller number.',
      duration: 9000,
    },
    {
      caption: 'The interview answer: warehouse cost follows bytes scanned. Select only needed columns, filter on the partition column, cluster by common filter columns, remember LIMIT does not shrink the scan, and measure each change.',
      duration: 10000,
    },
  ],
  Scene,
});

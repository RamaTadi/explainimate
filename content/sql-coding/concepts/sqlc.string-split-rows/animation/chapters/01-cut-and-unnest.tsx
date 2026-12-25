'use client';
import { Box, CodeBlock, Label, SceneTitle, Table, Travel, defineChapter, useLessonClock, type Tone } from '@/lesson';

// Roles: accent = the text being cut, info = a piece (tag), success = a finished row, danger = pieces with a leftover space.
const QUERY = `SELECT p.id, p.title, TRIM(t.tag) AS tag
FROM posts p
CROSS JOIN LATERAL
  unnest(string_to_array(p.tags, ',')) AS t(tag);`;
const TRAP = `SELECT t.tag, COUNT(*) AS posts
FROM posts p
CROSS JOIN LATERAL
  unnest(string_to_array(p.tags, ',')) AS t(tag)
GROUP BY t.tag;`;

const POSTS = [
  [1, 'Joins', 'basics, sql'],
  [2, 'Lists', 'python'],
  [3, 'Ranks', 'sql, ranking, basics'],
] as const;
/** Output rows: post row, raw piece (with its space), place of the piece in the array. */
const PIECES = [
  { post: 0, raw: 'basics', slot: 0 },
  { post: 0, raw: ' sql', slot: 1 },
  { post: 1, raw: 'python', slot: 0 },
  { post: 2, raw: 'sql', slot: 0 },
  { post: 2, raw: ' ranking', slot: 1 },
  { post: 2, raw: ' basics', slot: 2 },
] as const;
const COUNTS = [
  ["' basics'", 1],
  ["' ranking'", 1],
  ["' sql'", 1],
  ["'basics'", 1],
  ["'python'", 1],
  ["'sql'", 1],
] as const;

const PX = 24;
const PY = 336;
const RH = 46;
const OX = 632;
const outY = (i: number) => PY + RH * (i + 1) + RH / 2;
const postY = (i: number) => PY + RH * (i + 1) + RH / 2;
const TAG_X = OX + 50 + 100 + 14;
const boxX = (slot: number) => 104 + slot * 166;
const boxY = (post: number) => (post === 2 ? 672 : 588);

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const trap = s === 5;
  const final = s === 6;
  const active = s === 1 || s === 2 || s === 3 ? [0] : s === 4 ? [1, 2] : [];
  const shownRows = final ? 6 : s === 4 ? 6 : s >= 2 && !trap ? 2 : 0;
  const pieces = PIECES.map((p, i) => ({ ...p, i }));
  const flying = pieces.filter((p) => (s === 2 && p.post === 0) || (s === 4 && p.post > 0));
  const pTint: Record<number, Tone> = Object.fromEntries(active.map((i) => [i, 'accent']));
  const rowDelay = (i: number) => (s === 2 ? 1.5 + i * 0.3 : s === 4 && i >= 2 ? 2.6 + (i - 2) * 0.3 : 0);

  return (
    <>
      <SceneTitle>{trap ? 'The trap: spaces after the commas' : 'One row per tag'}</SceneTitle>
      <CodeBlock x={24} y={92} w={800} lineH={trap ? 31 : 36} lang="sql" code={trap ? TRAP : QUERY} focus highlight={c.pick<number[]>({ 0: [], 1: [4], 2: [3, 4], 3: [1], 4: [3, 4], 5: [1, 5], 6: [] })} highlightTone={trap ? 'danger' : 'accent'} />

      <Table label="posts" columns={['id', 'title', 'tags']} rows={POSTS} x={PX} y={PY} rowH={RH} colW={[50, 100, 324]} highlightRows={pTint} dimRows={final ? [0, 1, 2] : []} />

      {pieces.map((p) => (
        <Box key={`b${p.i}`} x={boxX(p.slot)} y={boxY(p.post)} w={156} h={52} label={`'${p.raw}'`} mono labelSize="sm" tone="info" fill="soft" show={active.includes(p.post)} delay={s === 1 ? 1.5 + p.slot * 0.3 : s === 4 ? 0.8 + p.slot * 0.1 : 0} />
      ))}
      <Label x={24} y={540} anchor="start" size="sm" mono tone="muted" show={c.during(1, 4)} delay={s === 1 ? 1.2 : 0}>
        pieces between the commas
      </Label>
      {s === 1 && pieces.filter((p) => p.post === 0).map((p) => <Travel key={`c${p.i}`} path={[[250 + p.slot * 100, postY(0)], [boxX(p.slot), boxY(0)]]} label={p.raw.trim()} tone="accent" delay={0.4 + p.slot * 0.3} duration={1.1} absorb />)}

      <Table label={trap ? 'grouped without TRIM' : 'result'} key={trap ? 'trap' : 'out'} columns={trap ? ['tag', 'posts'] : ['id', 'title', 'tag']} rows={trap ? COUNTS : []} x={OX} y={PY} rowH={RH} colW={trap ? [180, 100] : [50, 100, 190]} highlightRows={{ 0: 'danger', 2: 'danger', 3: 'danger', 5: 'danger' }} show={s >= 2} delay={trap ? 0.4 : 0} />
      {pieces.slice(0, shownRows).map((p) => (
        <Label key={`i${p.i}`} x={OX + 14} y={outY(p.i)} anchor="start" size="sm" mono delay={rowDelay(p.i)}>
          {String(POSTS[p.post]![0])}
        </Label>
      ))}
      {pieces.slice(0, shownRows).map((p) => (
        <Label key={`t${p.i}`} x={OX + 64} y={outY(p.i)} anchor="start" size="sm" mono delay={rowDelay(p.i)}>
          {POSTS[p.post]![1]}
        </Label>
      ))}
      {pieces.slice(0, shownRows).map((p) => (
        <Label key={`g${p.i}${s === 2}`} x={TAG_X} y={outY(p.i)} anchor="start" size="sm" mono weight={700} tone={final ? 'success' : 'info'} delay={s === 3 ? 0.9 : rowDelay(p.i)}>
          {s === 2 ? `'${p.raw}'` : p.raw.trim()}
        </Label>
      ))}
      {flying.map((p) => (
        <Travel key={`${s}f${p.i}`} path={[[boxX(p.slot), boxY(p.post)], [TAG_X + 40, outY(p.i)]]} label={p.raw.trim()} tone="info" delay={(s === 4 ? 1.6 : 0.5) + (s === 4 ? p.i - 2 : p.i) * 0.3} duration={1.1} absorb />
      ))}

      <Label key={`n${s}`} x={s === 0 ? 560 : trap || final ? 24 : OX} y={s === 0 ? 430 : trap || final ? 600 : s === 4 ? 690 : 570} anchor="start" weight={650} tone={trap ? 'danger' : final ? 'success' : 'accent'} wrap={s === 0 ? 400 : trap ? 540 : final ? 500 : 340} delay={s === 4 ? 3.6 : 0.4}>
        {c.pick<string>({
          0: 'Three tags in one cell are hard to count or join. We want one row per tag.',
          1: 'string_to_array cuts the text at every comma',
          2: 'unnest makes one row from each piece',
          3: "TRIM turns ' sql' into 'sql'",
          4: '2 + 1 + 3 = 6 rows',
          5: "' sql' and 'sql' are different texts, so the same tag is counted in two groups",
          6: 'Six rows, one tag each',
        })}
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Split comma-separated tags into one row per tag',
  steps: [
    { caption: 'Each post keeps all its tags in **one text**, separated by commas. We want one row for every tag.' },
    { caption: '`string_to_array` cuts the text at every comma. The result is an **array**: one value that holds a list of pieces. Look at the second piece: it kept its space.', duration: 9500 },
    { caption: '`unnest` turns the list into rows, one per piece. `LATERAL` runs this for **each post**, so the post’s id and title are repeated beside every piece.', duration: 9500 },
    { caption: '`TRIM` removes the spaces at both ends of a piece.' },
    {
      caption: 'The other posts work the same way: one tag gives one row, and three tags give three rows.',
      duration: 8500,
      checkpoint: {
        prompt: 'Post 2 has one tag and post 3 has three. How many rows will the final result have, with the two rows of post 1?',
        options: ['3', '5', '6'],
        answer: 2,
        explanation: 'One row per tag: 2 + 1 + 3 = 6.',
      },
    },
    { caption: 'Now count posts per tag, but forget `TRIM`. For the database, `\' sql\'` with a space is another text. The tags sql and basics each fall into **two groups**.', duration: 10500 },
    { caption: 'Say it as: *I split the text into an array, unnest it into one row per piece, and trim the spaces*.', duration: 8000 },
  ],
  Scene,
});

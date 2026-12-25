'use client';
import { Box, CodeBlock, Label, SceneTitle, Table, Travel, defineChapter, useLessonClock, type Point, type Tone } from '@/lesson';

// Roles: info = a brand looked up in ads, accent = users being counted, danger = dropped or repeated.
const QUERY = `SELECT COUNT(DISTINCT c.user_id) AS users
FROM clicks AS c
JOIN ads AS a ON a.ad_id = c.ad_id
WHERE a.brand_id = 7;`;

const ADS = [
  [1, 7],
  [2, 7],
  [3, 9],
] as const;
const CLICKS = [
  [101, 'u1', 1],
  [102, 'u2', 2],
  [103, 'u1', 2],
  [104, 'u3', 3],
  [105, 'u2', 2],
  [106, 'u4', 1],
] as const;
const brandOf = (ad: number) => ADS.find((a) => a[0] === ad)![1];
const BRAND7 = CLICKS.filter((k) => brandOf(k[2]) === 7);

const TY = 320;
const RH = 46;
const rowY = (i: number) => TY + RH * (i + 1) + RH / 2;
const CW = [115, 105, 90, 115];
const BRAND_X = 40 + 310 + 14;
const AX = 660;
const SLOT: Record<string, Point> = { u1: [700, 400], u2: [790, 400], u4: [880, 400] };

const LOOKUPS: Point[][] = CLICKS.map((k, i) => [[AX + 120, rowY(k[2] - 1)], [BRAND_X + 7, rowY(i)]]);
const TO_SET: Point[][] = BRAND7.map((k, i) => [[40 + 115 + 28, rowY(i)], SLOT[k[1]]!]);

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const rows = c.at(3) ? BRAND7 : CLICKS;

  const tint: Record<number, Tone> = {};
  rows.forEach((k, i) => {
    if (s === 2) tint[i] = brandOf(k[2]) === 7 ? 'success' : 'danger';
    if (s === 4 && i < 2) tint[i] = 'accent';
    if (s === 5) tint[i] = i < 2 ? 'muted' : i < 4 ? 'warning' : 'accent';
  });
  const inSet = (u: string) => (u === 'u4' ? c.at(5) : c.at(4));

  return (
    <>
      <SceneTitle>Different users who clicked brand 7</SceneTitle>
      <CodeBlock x={40} y={90} w={660} lineH={36} lang="sql" code={QUERY} focus highlight={c.pick<number[]>({ 0: [], 1: [3], 2: [4], 4: [1], 7: [] })} />

      <Table
        label={s === 0 ? 'clicks' : 'clicks with their brand'}
        columns={s === 0 ? ['click_id', 'user_id', 'ad_id'] : ['click_id', 'user_id', 'ad_id', 'brand_id']}
        rows={rows.map((k) => (s === 0 ? [...k] : [...k, s === 1 ? '' : brandOf(k[2])]))}
        rowKeys={rows.map((k) => k[0])}
        x={40}
        y={TY}
        rowH={RH}
        colW={CW}
        highlightRows={tint}
      />
      {CLICKS.map((k, i) => (
        <Label key={k[0]} x={BRAND_X} y={rowY(i)} anchor="start" size="sm" mono weight={700} tone="info" show={s === 1} delay={0.3 + i * 0.3 + 0.8}>
          {String(brandOf(k[2]))}
        </Label>
      ))}

      <Table label="ads" columns={['ad_id', 'brand_id']} rows={ADS} x={AX} y={TY} rowH={RH} colW={[90, 115]} show={s <= 2} />
      {s === 1 && CLICKS.map((k, i) => <Travel key={k[0]} path={LOOKUPS[i]!} label={String(brandOf(k[2]))} tone="info" delay={0.3 + i * 0.3} duration={0.85} absorb />)}

      <Label x={560} y={570} anchor="start" size="sm" weight={650} tone="danger" wrap={400} show={s === 2} delay={0.4}>
        Click 104 is for brand 9, so it is dropped
      </Label>
      <Label x={560} y={rowY(1)} anchor="start" weight={650} tone="warning" wrap={400} show={s === 3} delay={0.5}>
        5 clicks are left, but u1 and u2 each appear twice
      </Label>

      <Box x={790} y={400} w={300} h={96} tone="muted" fill="none" tag="different users" show={c.at(4)} />
      {(['u1', 'u2', 'u4'] as const).map((u) => (
        <Box
          key={u}
          x={SLOT[u]![0]}
          y={SLOT[u]![1]}
          w={70}
          h={56}
          label={u}
          mono
          labelSize="sm"
          tone="accent"
          fill="soft"
          show={inSet(u)}
          delay={s === 4 ? (u === 'u1' ? 1.1 : 1.6) : s === 5 && u === 'u4' ? 3 : 0}
        />
      ))}
      {s === 4 && BRAND7.slice(0, 2).map((k, i) => <Travel key={k[0]} path={TO_SET[i]!} label={k[1]} tone="accent" delay={0.2 + i * 0.5} duration={1} absorb />)}
      {s === 5 && BRAND7.slice(2).map((k, i) => <Travel key={k[0]} path={TO_SET[i + 2]!} label={k[1]} tone={i < 2 ? 'warning' : 'accent'} delay={0.3 + i * 0.8} duration={1.1} absorb />)}
      <Label x={640} y={490} anchor="start" size="sm" weight={650} tone="warning" wrap={340} show={s === 5} delay={2.2}>
        u1 and u2 are already in: nothing changes
      </Label>

      <Table label="result" columns={['users']} rows={[[3]]} x={640} y={530} rowH={RH} colW={[110]} highlightRows={{ 0: 'success' }} show={c.at(6)} delay={s === 6 ? 0.8 : 0} />
      <Label x={780} y={553} anchor="start" size="sm" tone="danger" weight={650} wrap={210} show={s === 7} delay={0.4}>
        COUNT(*) says 5
      </Label>
      <Label x={780} y={599} anchor="start" size="sm" tone="success" weight={650} wrap={210} show={s === 7} delay={0.8}>
        DISTINCT says 3
      </Label>
    </>
  );
}

export default defineChapter({
  title: "Count the different users who clicked a brand's ads",
  steps: [
    { caption: 'Each row in `clicks` is one click. The brand is stored in another table, `ads`. How many **different users** clicked an ad of brand 7?' },
    { caption: 'A click only knows its `ad_id`. The `JOIN` looks up that ad and adds its brand to every click.' },
    { caption: '`WHERE` keeps brand 7. Click 104 belongs to brand 9, so it is dropped, and user u3 goes with it.' },
    { caption: 'Five clicks are left. But a click is not a person: u1 and u2 clicked twice.' },
    { caption: '`COUNT(DISTINCT user_id)` collects the **different** users. u1 and u2 go in first.' },
    {
      caption: 'u1 and u2 arrive again, but they are already in, so nothing changes. Then u4 is new and is added.',
      duration: 9000,
      checkpoint: {
        prompt: 'The three clicks left are from u1, u2 and u4. How many users will the collection hold after them?',
        options: ['3', '4', '5'],
        answer: 0,
        explanation: 'u1 and u2 are already inside. Only u4 is new, so the total is 3.',
      },
    },
    { caption: 'Counting what is inside gives the answer: **3 users**.' },
    { caption: 'A plain `COUNT(*)` would say 5, because it counts clicks. Say it as: *join to get the brand, filter it, then count distinct users*.', duration: 8500 },
  ],
  Scene,
});

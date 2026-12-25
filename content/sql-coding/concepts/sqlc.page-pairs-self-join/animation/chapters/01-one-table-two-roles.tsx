'use client';
import { CodeBlock, Label, SceneTitle, Table, Travel, defineChapter, useLessonClock, type Point, type Tone } from '@/lesson';

// Roles: accent = the visit being looked up, info = the referring page it finds, success = a kept pair, danger = dropped or repeated.
const QUERY = `SELECT DISTINCT r.title AS from_page,
                v.title AS to_page
FROM visits v
JOIN visits r ON r.page_id = v.referrer_id
WHERE v.page_id <> v.referrer_id
ORDER BY from_page, to_page;`;

const VISITS = [
  [1, 10, 'Home', null],
  [2, 20, 'Blog', 10],
  [3, 30, 'Shop', 20],
  [4, 20, 'Blog', 20],
  [5, 30, 'Shop', 10],
  [6, 20, 'Blog', 10],
] as const;
const PAGES = VISITS.map((v) => [v[1], v[2]] as const);
/** Joined pairs: [key, from, to]. */
const PAIRS = [
  ['2', 'Home', 'Blog'],
  ['3a', 'Blog', 'Shop'],
  ['3b', 'Blog', 'Shop'],
  ['3c', 'Blog', 'Shop'],
  ['5', 'Home', 'Shop'],
  ['6', 'Home', 'Blog'],
] as const;
const FINAL = [PAIRS[1], PAIRS[0], PAIRS[4]];

const TY = 392;
const RH = 44;
const rowY = (i: number) => TY + RH * (i + 1) + RH / 2;
const VX = 36;
const VW = [116, 106, 88, 152];
const REF_X = VX + 116 + 106 + 88 + 40;
const RX = 522;
const JX = 744;

/** Per step: which visits look up which rows of r, and the pair rows they fill. */
const LOOKUPS: Record<number, { visit: number; hits: [r: number, pair: number][] }[]> = {
  2: [{ visit: 1, hits: [[0, 0]] }],
  3: [{ visit: 2, hits: [[1, 1], [3, 2], [5, 3]] }],
  5: [
    { visit: 4, hits: [[0, 4]] },
    { visit: 5, hits: [[0, 5]] },
  ],
};

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const looks = LOOKUPS[s] ?? [];

  const vTint: Record<number, Tone> = {};
  const rTint: Record<number, Tone> = {};
  looks.forEach((l) => {
    vTint[l.visit] = 'accent';
    l.hits.forEach(([r]) => (rTint[r] = 'info'));
  });
  if (s === 4) {
    vTint[0] = 'danger';
    vTint[3] = 'danger';
  }

  const pairs = s >= 6 ? FINAL : PAIRS.slice(0, c.pick({ 0: 0, 2: 1, 3: 4, 5: 6 }));
  const pTint: Record<number, Tone> = s === 3 ? { 1: 'danger', 2: 'danger', 3: 'danger' } : s >= 6 ? { 0: 'success', 1: 'success', 2: 'success' } : {};
  const flights = looks.flatMap((l, n) =>
    l.hits.flatMap(([r, p], h) => [
      { key: `id${p}`, label: String(VISITS[l.visit]![3]), tone: 'accent' as Tone, path: [[REF_X, rowY(l.visit)], [RX + 34, rowY(r)]] as Point[], delay: 0.3 + n * 0.4 + h * 0.15 },
      { key: `t${p}`, label: PAIRS[p]![1], tone: 'info' as Tone, path: [[RX + 146, rowY(r)], [JX + 44, rowY(p)]] as Point[], delay: 1.7 + n * 0.4 + h * 0.15 },
    ]),
  );
  const note = c.pick<string>({
    0: 'Goal: every "from → to" pair, once',
    1: 'v: page visited\nr: where it came from',
    2: 'Visit 2 came from page 10, which is Home',
    3: 'One visit, three copies of the same pair',
    4: 'Visit 4: 20 = 20\nVisit 1: no match',
    5: 'Two more pairs from Home. Six rows in total.',
    6: 'Six rows become three different pairs',
    7: 'Blog → Shop\nHome → Blog\nHome → Shop',
  });

  return (
    <>
      <SceneTitle>Which page led to which?</SceneTitle>
      <CodeBlock x={36} y={92} w={690} lineH={36} lang="sql" code={QUERY} focus highlight={c.pick<number[]>({ 0: [], 1: [3, 4], 2: [4], 4: [5], 5: [4], 6: [1, 6], 7: [] })} highlightTone={s === 4 ? 'danger' : 'accent'} />

      <Table label={s === 0 ? 'visits' : 'visits v'} columns={['visit_id', 'page_id', 'title', 'referrer_id']} rows={VISITS} x={VX} y={TY} rowH={RH} colW={VW} highlightRows={vTint} dimRows={s >= 5 ? [0, 3] : []} />
      <Table label="visits r" columns={['page_id', 'title']} rows={PAGES} x={RX} y={TY} rowH={RH} colW={[106, 88]} highlightRows={rTint} show={s >= 1} />
      <Table
        label={s === 7 ? 'result' : s === 6 ? 'after DISTINCT' : 'joined pairs'}
        columns={['from_page', 'to_page']}
        rows={pairs.map((p) => [p[1], p[2]])}
        rowKeys={pairs.map((p) => p[0])}
        x={JX}
        y={TY}
        rowH={RH}
        colW={[128, 112]}
        highlightRows={pTint}
        show={s >= 2}
        delay={looks.length ? 2.6 : 0}
        stagger={looks.length ? 0.1 : 0.05}
      />
      {flights.map((f) => (
        <Travel key={`${s}${f.key}`} path={f.path} label={f.label} tone={f.tone} delay={f.delay} duration={1} absorb />
      ))}

      <Label key={s} x={748} y={210} anchor="start" size="sm" weight={650} tone={s === 3 || s === 4 ? 'danger' : s >= 6 ? 'success' : 'accent'} wrap={note.includes('\n') ? undefined : 225} delay={s === 3 ? 3.1 : 0.3}>
        {note}
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'List pairs of pages linked by a referral',
  steps: [
    { caption: 'Six page views. `referrer_id` is the page the visitor clicked from. Which page led to which, shown **by title**?' },
    { caption: 'The row has the referrer’s id, but its title is in **another row of the same table**. So we join `visits` to itself and give each copy a name: `v` and `r`.', duration: 9000 },
    { caption: 'Visit 2 has referrer 10. In copy `r`, page 10 is Home. That gives the pair **Home → Blog**.' },
    {
      caption: 'Visit 3 came from page 20. But Blog was viewed three times, so **three rows** of `r` match, and one click becomes three equal pairs.',
      duration: 10000,
      checkpoint: {
        prompt: 'Visit 3 came from page 20 (Blog). How many joined rows does it produce?',
        options: ['One', 'Three', 'Six'],
        answer: 1,
        explanation: 'A join returns one row for every match, and three rows of `r` have page_id 20.',
      },
    },
    { caption: '`WHERE` drops visit 4, because Blog refers to itself. Visit 1 has no referrer: `NULL` means "no value" and equals nothing, so the join leaves it out.', duration: 9500 },
    { caption: 'Visits 5 and 6 both came from Home. The join is complete, with **six rows**, and some of them are repeated.' },
    { caption: '`DISTINCT` keeps one copy of each pair, and `ORDER BY` sorts them.' },
    { caption: 'Three pairs. Say it as: *I join the table to itself, drop the self-referrals, and use DISTINCT because a page has many visits*.', duration: 8500 },
  ],
  Scene,
});

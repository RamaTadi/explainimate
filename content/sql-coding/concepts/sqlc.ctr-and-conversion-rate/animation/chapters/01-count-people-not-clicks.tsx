'use client';
import { Box, CodeBlock, Label, SceneTitle, Table, Travel, defineChapter, useLessonClock, type Point, type Tone } from '@/lesson';

// Roles: info = viewers (v), accent = clickers (c), success = clickers who added to the cart (a), danger = the trap.
const QUERY = `SELECT
  ROUND(100.0 * COUNT(DISTINCT c.user_id)
    / COUNT(DISTINCT v.user_id), 1) AS ctr_pct,
  ROUND(100.0 * COUNT(DISTINCT a.user_id)
    / COUNT(DISTINCT c.user_id), 1) AS cart_pct
FROM ad_views v
LEFT JOIN ad_clicks c ON c.user_id = v.user_id
LEFT JOIN cart_adds a ON a.user_id = c.user_id;`;

const VIEWS = [1, 2, 3, 4, 5];
const CLICKS = [1, 1, 3];
const CARTS = [2, 3];
/** Real rows of the two LEFT JOINs. */
const JOINED = [
  [1, 1, null],
  [1, 1, null],
  [2, null, null],
  [3, 3, 3],
  [4, null, null],
  [5, null, null],
] as const;

const TX = 40;
const TY = 412;
const RH = 43;
const CW = 132;
const rowY = (i: number) => TY + RH * (i + 1) + RH / 2;
const cellX = (col: number) => TX + CW * col + 24;
const CARD_Y = 465;
const CARDS: { x: number; label: string; value: string; tone: Tone; from: number[] }[] = [
  { x: 540, label: 'viewers', value: '5', tone: 'info', from: [0, 2, 3, 4, 5] },
  { x: 710, label: 'clickers', value: '2', tone: 'accent', from: [0, 3] },
  { x: 880, label: 'added to cart', value: '1', tone: 'success', from: [3] },
];
const toCard = (col: number, row: number): Point[] => [[cellX(col), rowY(row)], [CARDS[col]!.x, CARD_Y]];

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const cardStep = [3, 4, 6];
  const counting = cardStep.indexOf(s);

  const cols: Record<number, Tone> = {};
  if (counting >= 0) cols[counting] = CARDS[counting]!.tone;
  if (s === 7) cols[1] = 'danger';
  const tint: Record<number, Tone> = {};
  if (s === 1) {
    tint[0] = 'accent';
    tint[1] = 'accent';
  }
  if (s === 2) {
    tint[2] = 'warning';
    tint[3] = 'success';
  }

  return (
    <>
      <SceneTitle>Click-through and conversion rate</SceneTitle>
      <CodeBlock x={40} y={90} w={760} lineH={32} lang="sql" code={QUERY} focus highlightTone={s === 7 ? 'danger' : 'accent'} highlight={c.pick<number[]>({ 0: [], 1: [6, 7], 2: [8], 3: [3], 4: [2], 5: [2, 3], 6: [4, 5], 7: [2], 8: [2, 3, 4, 5] })} />

      <Table label="ad_views" columns={['user_id']} rows={VIEWS.map((v) => [v])} x={40} y={TY} rowH={RH} colW={130} show={s === 0} />
      <Table label="ad_clicks" columns={['user_id']} rows={CLICKS.map((v) => [v])} x={240} y={TY} rowH={RH} colW={130} show={s === 0} />
      <Table label="cart_adds" columns={['user_id']} rows={CARTS.map((v) => [v])} x={464} y={TY} rowH={RH} colW={130} show={s === 0} />
      <Label x={630} y={rowY(2)} anchor="start" size="sm" tone="muted" wrap={330} show={s === 0}>
        User 1 clicked twice. User 2 added to the cart without clicking the ad.
      </Label>

      <Table label="joined rows" columns={['v.user_id', 'c.user_id', 'a.user_id']} rows={JOINED.map((r) => [r[0], r[1], s === 1 ? '' : r[2]])} x={TX} y={TY} rowH={RH} colW={CW} highlightRows={tint} highlightCols={cols} show={c.during(1, 7)} />
      <Label key={`j${s}`} x={464} y={rowY(2)} anchor="start" size="sm" weight={600} tone={s === 1 ? 'accent' : 'warning'} wrap={490} show={c.during(1, 2)} delay={0.6}>
        {s === 1 ? 'Two clicks by user 1 make two rows' : 'User 2 has no click, so there is no c.user_id to match with the cart'}
      </Label>

      {CARDS.map((card, i) => (
        <Box key={card.label} x={card.x} y={CARD_Y} w={152} h={80} tag={card.label} tone={card.tone} show={s >= cardStep[i]! && s < 8 && s !== 7} />
      ))}
      {CARDS.map((card, i) => (
        <Label key={`n${card.label}`} x={card.x} y={CARD_Y} size="lg" mono weight={700} tone={card.tone} show={s >= cardStep[i]! && s < 8 && s !== 7} delay={s === cardStep[i] ? 0.4 + card.from.length * 0.15 + 0.8 : 0}>
          {card.value}
        </Label>
      ))}
      {counting >= 0 && CARDS[counting]!.from.map((row, n) => <Travel key={`${s}-${row}`} path={toCard(counting, row)} label={String(JOINED[row]![counting])} tone={CARDS[counting]!.tone} delay={0.4 + n * 0.15} duration={0.8} absorb />)}
      <Label x={464} y={570} anchor="start" size="sm" tone="muted" wrap={490} show={s === 4} delay={1.6}>
        1, 1, 3 has two different users. NULLs are not counted.
      </Label>

      <Label x={464} y={570} anchor="start" size="sm" mono weight={650} tone="accent" show={c.during(5, 6)} delay={s === 5 ? 0.5 : 0}>
        ctr_pct = 100.0 * 2 / 5 = 40.0
      </Label>
      <Label x={464} y={630} anchor="start" size="sm" mono weight={650} tone="success" show={s === 6} delay={2}>
        cart_pct = 100.0 * 1 / 2 = 50.0
      </Label>

      <Label x={464} y={470} anchor="start" size="sm" mono weight={650} tone="danger" show={s === 7} delay={0.5}>
        COUNT(c.user_id) = 3 clicks
      </Label>
      <Label x={464} y={530} anchor="start" size="sm" mono weight={650} tone="danger" show={s === 7} delay={1}>
        100.0 * 3 / 5 = 60.0
      </Label>
      <Label x={464} y={600} anchor="start" size="sm" tone="muted" wrap={490} show={s === 7} delay={1.5}>
        One user who clicks again and again would push the rate up
      </Label>

      <Table label="result" columns={['ctr_pct', 'cart_pct']} rows={[['40.0', '50.0']]} x={TX} y={TY} rowH={52} colW={150} highlightRows={{ 0: 'success' }} show={s === 8} />
      <Label x={TX} y={580} anchor="start" size="sm" tone="muted" wrap={860} show={s === 8} delay={0.4}>
        {'2 of 5 viewers clicked the ad.\n1 of those 2 clickers added the product to the cart.'}
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Compute click-through rate and click-to-cart conversion',
  steps: [
    { caption: 'Three logs: who saw an ad, who clicked it, who added the product to the cart. **Click-through rate** is the share of viewers who clicked. **Conversion** is the share of clickers who added to the cart.', duration: 11000 },
    { caption: 'Start from the viewers and `LEFT JOIN` the clicks, so viewers who did not click stay, with NULL. User 1 clicked twice and now has **two rows**.' },
    { caption: 'Cart adds are joined to the **click**, not to the view. User 3 clicked and added. User 2 never clicked, so that cart add does not count.', duration: 9500 },
    { caption: '`COUNT(DISTINCT ...)` counts different values only. Column `v.user_id` holds five different viewers, even though there are six rows.' },
    {
      caption: 'Now the clickers. Users 1 and 3 clicked, so the count is **2**.',
      duration: 8500,
      checkpoint: {
        prompt: 'The column `c.user_id` holds 1, 1, 3 and three NULLs. What is `COUNT(DISTINCT c.user_id)`?',
        options: ['2', '3', '6'],
        answer: 0,
        explanation: 'DISTINCT counts user 1 once, and COUNT of a column skips NULLs. Users 1 and 3 remain.',
      },
    },
    { caption: 'Click-through rate: 2 clickers out of 5 viewers is **40 percent**. Writing `100.0` keeps the decimals in the division.' },
    { caption: 'One clicker, user 3, added to the cart. So conversion is 1 out of 2 clickers: **50 percent**.', duration: 9000 },
    { caption: 'The trap: without `DISTINCT` we count clicks, not people. Three clicks out of five viewers gives 60 percent, which is wrong for a unique-user rate.', duration: 10000 },
    { caption: 'The final result: 40.0 and 50.0. Say it as: *left join each step to the one before it, then divide distinct users by distinct users*.', duration: 9000 },
  ],
  Scene,
});

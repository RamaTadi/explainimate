'use client';
import { Box, Label, Place, SceneTitle, Sweep, Swimlane, Travel, defineChapter, useLessonClock, type Point } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   relevant result success · not relevant muted · gains in flight warning
 *   precision@k info · MRR accent · NDCG ink
 * Colour says WHO; brightness (active / dim / glow) says WHERE TO LOOK.
 */

type Doc = { id: string; title: string; rel: boolean };
const DOCS: Doc[] = [
  { id: 'pricing', title: 'pricing page', rel: false },
  { id: 'guide', title: 'reset password guide', rel: true },
  { id: 'faq', title: 'account recovery FAQ', rel: true },
  { id: 'blog', title: 'company blog', rel: false },
  { id: 'login', title: 'login help', rel: true },
];
const IDEAL = ['guide', 'faq', 'login', 'pricing', 'blog'];

const ROW_X = 200;
const ROW_W = 300;
const ROW_Y0 = 215;
const ROW_DY = 72;
const rowY = (rank: number) => ROW_Y0 + (rank - 1) * ROW_DY; // rank is 1-based
const DISC_X = 362;
const CH_X = 466;
const PX = 490;
const PW = 470;
const BAND = {
  p: { y: 135, h: 150 },
  mrr: { y: 300, h: 160 },
  ndcg: { y: 475, h: 200 },
};
const disc = (rank: number) => 1 / Math.log2(rank + 1);
const toBand = (rank: number, y: number): Point[] => [[ROW_X + ROW_W / 2 + 4, rowY(rank)], [CH_X, rowY(rank)], [CH_X, y], [PX + 30, y]];

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const ideal = s === 4;
  const rankOf = (d: Doc) => (ideal ? IDEAL.indexOf(d.id) : DOCS.indexOf(d)) + 1;
  const focusP = s === 1;
  const focusM = s === 2;
  const focusN = s >= 3 && s <= 5;
  const all = s >= 6;

  return (
    <>
      <SceneTitle sub="query: “reset my password”, top 5 results">Scoring a ranked list</SceneTitle>

      {/* the ranked list: one keyed row per document, so reordering is a move */}
      {DOCS.map((d, i) => {
        const r = rankOf(d);
        return (
          <Box
            key={d.id}
            x={ROW_X}
            y={rowY(r)}
            w={ROW_W}
            h={56}
            label={`${r}. ${d.title}`}
            labelSize="sm"
            tone={d.rel ? 'success' : 'muted'}
            fill={d.rel ? 'soft' : 'surface'}
            glow={s === 0 && d.rel}
            glowTone="success"
            delay={s === 0 ? i * 0.15 : ideal ? 0.2 : 0}
          />
        );
      })}
      <Label x={ROW_X - ROW_W / 2} y={rowY(5) + 64} anchor="start" size="xs" tone="success" show={s <= 1}>
        green = relevant (labelled by people)
      </Label>

      {/* NDCG's position discount, one per rank */}
      {[1, 2, 3, 4, 5].map((r) => (
        <Label key={r} x={DISC_X} y={rowY(r)} anchor="start" size="sm" mono tone="faint" show={focusN} delay={s === 3 ? 0.3 + r * 0.12 : 0}>
          {`×${disc(r).toFixed(2)}`}
        </Label>
      ))}
      <Label x={DISC_X} y={ROW_Y0 - 48} anchor="start" size="xs" tone="faint" show={focusN} delay={0.3}>
        discount
      </Label>

      {/* precision@k: a bracket that grows over the top k, its value read live */}
      <Sweep values={s === 1 ? [1, 2, 3, 4, 5, 3] : [3]} duration={6} delay={0.4} times={[0, 0.16, 0.32, 0.48, 0.64, 1]}>
        {(k) => {
          const kk = Math.round(k);
          const hits = DOCS.slice(0, kk).filter((d) => d.rel).length;
          const top = ROW_Y0 - 36;
          const h = (k - 1) * ROW_DY + 72;
          return (
            <>
              <Box x={ROW_X} y={top + h / 2} w={ROW_W + 24} h={h} radius={14} tone="info" fill="none" dashed strokeWidth="bold" show={focusP} />
              <Swimlane x={PX} y={BAND.p.y} w={PW} h={BAND.p.h} title="precision@k" sub="relevant share of the top k" tone="info" active={focusP} dim={!focusP && !all} />
              <Label x={PX + PW - 20} y={BAND.p.y + 116} anchor="end" size="md" mono tone="info" weight={650} opacity={focusP || all ? 1 : 0.3}>
                {`P@${kk} = ${hits}/${kk}`}
              </Label>
            </>
          );
        }}
      </Sweep>

      {/* MRR */}
      <Swimlane x={PX} y={BAND.mrr.y} w={PW} h={BAND.mrr.h} title="MRR, mean reciprocal rank" sub="1 ÷ rank of the first relevant" tone="accent" active={focusM} dim={!focusM && !all} />
      {s === 2 && <Travel key="rr" path={toBand(2, BAND.mrr.y + 112)} delay={0.5} duration={1.4} label="rank 2" absorb />}
      <Place show={s >= 2} delay={s === 2 ? 2 : 0} opacity={focusM || all ? 1 : 0.3}>
        <Label x={PX + 20} y={BAND.mrr.y + 112} anchor="start" size="sm" mono tone="accent">
          this query 1/2
        </Label>
      </Place>
      <Place show={s >= 2} delay={s === 2 ? 3 : 0} opacity={focusM || all ? 1 : 0.3}>
        <Label x={PX + 20} y={BAND.mrr.y + 144} anchor="start" size="xs" tone="muted">
          other queries: 1/1, 1/3
        </Label>
        <Label x={PX + PW - 20} y={BAND.mrr.y + 128} anchor="end" size="md" mono tone="accent" weight={650}>
          0.61
        </Label>
      </Place>

      {/* NDCG */}
      <Swimlane x={PX} y={BAND.ndcg.y} w={PW} h={BAND.ndcg.h} title="NDCG" sub="discounted gains ÷ best order's" tone="ink" active={focusN} dim={!focusN && !all} />
      {s === 3 &&
        [2, 3, 5].map((r, k) => <Travel key={`g${r}`} path={toBand(r, BAND.ndcg.y + 105)} delay={1.2 + k * 0.5} duration={1.4} label={disc(r).toFixed(2)} absorb />)}
      {s === 4 &&
        [1, 2, 3].map((r, k) => <Travel key={`i${r}`} path={toBand(r, BAND.ndcg.y + 140)} delay={1.4 + k * 0.5} duration={1.4} label={disc(r).toFixed(2)} absorb />)}
      <Place show={s >= 3} delay={s === 3 ? 3.4 : 0} opacity={focusN || all ? 1 : 0.3}>
        <Label x={PX + 20} y={BAND.ndcg.y + 105} anchor="start" size="sm" mono tone="ink">
          DCG 0.63 + 0.50 + 0.39 = 1.52
        </Label>
      </Place>
      <Place show={s >= 4} delay={s === 4 ? 3.6 : 0} opacity={focusN || all ? 1 : 0.3}>
        <Label x={PX + 20} y={BAND.ndcg.y + 140} anchor="start" size="sm" mono tone="success">
          best 1 + 0.63 + 0.50 = 2.13
        </Label>
      </Place>
      <Place show={s >= 5} delay={s === 5 ? 1.2 : 0} from="scale">
        <Box x={PX + 215} y={BAND.ndcg.y + 176} w={400} h={36} label="NDCG = 1.52 ÷ 2.13 = 0.71" labelSize="sm" mono tone="ink" fill="soft" glow={s === 5} glowTone="warning" />
      </Place>

      <Label x={500} y={722} size="sm" tone="muted" wrap={940} show={s === 0}>
        users read from the top, so position matters
      </Label>
      <Label x={500} y={722} size="sm" tone="info" wrap={940} show={s === 1} delay={6.4}>
        precision@3 = 2/3: ignores the order inside the top 3
      </Label>
      <Label x={500} y={722} size="sm" tone="accent" wrap={940} show={s === 2}>
        only the first relevant result counts
      </Label>
      <Label x={500} y={722} size="sm" tone="ink" wrap={940} show={s === 3}>
        each relevant result keeps less of its gain the lower it sits
      </Label>
      <Label x={500} y={722} size="sm" tone="success" wrap={940} show={s === 4}>
        the best possible order: relevant results first
      </Label>
      <Label x={500} y={722} size="sm" tone="ink" wrap={940} show={s === 5}>
        NDCG = DCG ÷ best DCG, between 0 and 1
      </Label>
      <Label x={500} y={722} size="sm" tone="ink" wrap={940} show={s >= 6}>
        k slots → P@k · one right answer → MRR · whole order, graded → NDCG
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Where the good results sit',
  steps: [
    { caption: 'A search for “reset my password” returns five results, in order. People have labelled results 2, 3 and 5 as **relevant**. Users read from the top, so a good metric should care **where** the relevant results sit.', duration: 9500 },
    { caption: '**precision@k**: of the top k results, the share that is relevant. As k grows: 0/1, 1/2, 2/3, 2/4, 3/5. At k = 3 it is **2/3**. It ignores the order inside the top k.', duration: 10000 },
    { caption: '**MRR**, mean reciprocal rank: take 1 ÷ the rank of the **first** relevant result. Here that is rank 2, so 1/2. Averaged with two other queries (1/1 and 1/3) it is **0.61**. Good when one right answer is all the user needs.', duration: 11000 },
    { caption: '**NDCG** uses the whole order. Each relevant result has a **gain** of 1, **discounted** by its position: divided by log2(rank + 1). Rank 2 keeps 0.63, rank 3 keeps 0.50, rank 5 keeps 0.39. Their sum is the **DCG**, 1.52.', duration: 12000 },
    {
      caption: 'To make the score comparable across queries, compute the DCG of the **best possible order**, relevant results first: 1 + 0.63 + 0.50 = **2.13**.',
      checkpoint: {
        prompt: 'If the three relevant results moved to ranks 1, 2 and 3, would DCG go up or down?',
        options: ['Up: higher ranks keep more of their gain', 'Down', 'It would stay the same'],
        answer: 0,
        explanation: 'Higher positions have smaller discounts, so the same gains add up to more: 2.13 instead of 1.52.',
      },
      duration: 10000,
    },
    { caption: '**NDCG** = DCG ÷ best DCG = 1.52 ÷ 2.13 = **0.71**. It is always between 0 and 1. Gains can also be graded, such as 3 for a perfect result and 1 for a so-so one.', duration: 9500 },
    { caption: 'Choosing: precision@k when the user sees k slots, MRR when only the first good answer matters, NDCG when the whole order and graded relevance matter. All are offline metrics; confirm with live clicks in an A/B test.', duration: 11000 },
    { caption: 'Interview answer: precision@k is the relevant share of the top k, MRR averages 1 ÷ rank of the first relevant result, and NDCG sums position-discounted gains divided by the ideal order’s score.', duration: 9500 },
  ],
  Scene,
});

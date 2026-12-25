'use client';
import { Box, Label, SceneTitle, Swimlane, Travel, defineChapter, useLessonClock } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   incoming task card ink · good fit success · weak spot danger
 *   the card that just landed glows in its pile's tone
 */

interface Card {
  text: string;
  good: boolean;
  step: number;
}
const CARDS: readonly Card[] = [
  { text: 'summarise a long report', good: true, step: 1 },
  { text: 'draft a polite email', good: true, step: 2 },
  { text: 'translate a paragraph', good: true, step: 2 },
  { text: 'pull invoice fields', good: true, step: 3 },
  { text: '48,937 × 6,214 exactly', good: false, step: 4 },
  { text: "today's share price", good: false, step: 5 },
  { text: "count the r's in strawberry", good: false, step: 6 },
  { text: 'cite a real paper', good: false, step: 6 },
];
const GOOD_X = 262;
const BAD_X = 738;
const DECK: readonly [number, number] = [500, 200];
const slotY = (k: number) => 410 + k * 64;

function place(i: number) {
  const card = CARDS[i]!;
  const k = CARDS.slice(0, i).filter((o) => o.good === card.good).length;
  return { x: card.good ? GOOD_X : BAD_X, y: slotY(k) };
}

const WHY: Record<number, string> = {
  1: 'language in, language out',
  2: 'many wordings are fine',
  3: 'a person can check it quickly',
  4: 'predicts digits that look right',
  5: 'knowledge stops at the training cutoff',
  6: 'sees tokens, not letters; can invent sources',
};

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const board = c.during(0, 7);
  const incoming = CARDS.filter((k) => k.step === s);

  return (
    <>
      <SceneTitle sub="plausible text is great when many answers are fine">Good fit or weak spot</SceneTitle>

      <Swimlane x={40} y={300} w={445} h={420} title="Good fit" tone="success" show={board} active={s >= 1 && s <= 3} dim={s >= 4 && s <= 6} />
      <Swimlane x={515} y={300} w={445} h={420} title="Weak spot" tone="danger" show={board} active={s >= 4 && s <= 6} dim={s >= 1 && s <= 3} delay={0.1} />

      {/* the deck of incoming tasks */}
      <Box x={DECK[0]} y={DECK[1]} w={incoming.length > 1 ? 640 : 360} h={64} label={s === 0 ? 'a task for the LLM' : incoming.length ? incoming.map((k) => k.text).join(' · ') : 'next task'} labelSize="sm" dashed={incoming.length === 0} show={c.during(0, 6)} />

      {CARDS.map((k, i) => {
        const p = place(i);
        const landing = s === k.step;
        return (
          <Travel key={`t-${i}-${s}`} path={[[DECK[0], DECK[1] + 32], [DECK[0], 270], [p.x, 270], [p.x, p.y]]} label="task" tone={k.good ? 'success' : 'danger'} show={landing && board} delay={incoming.indexOf(k) * 0.5} duration={1.1} absorb />
        );
      })}
      {CARDS.map((k, i) => {
        const p = place(i);
        const landing = s === k.step;
        return (
          <Box
            key={k.text}
            x={p.x}
            y={p.y}
            w={400}
            h={52}
            label={k.text}
            labelSize="sm"
            tone={k.good ? 'success' : 'danger'}
            fill="soft"
            glow={landing}
            glowTone={k.good ? 'success' : 'danger'}
            show={board && c.at(k.step)}
            delay={landing ? 1.1 + incoming.indexOf(k) * 0.5 : 0}
          />
        );
      })}
      <Label x={s >= 4 ? BAD_X : GOOD_X} y={685} size="xs" tone={s >= 4 ? 'danger' : 'success'} show={s >= 1 && s <= 6} delay={1.6}>
        {WHY[s] ?? ''}
      </Label>

      {/* step 7: the rule */}
      <Box x={500} y={200} w={880} h={84} tone="accent" fill="soft" show={s === 7} label="many good answers → fit · one exact or fresh answer → add tools" labelSize="sm" />

      {/* summary */}
      <Box x={500} y={420} w={860} h={290} tone="accent" fill="soft" show={c.at(8)} />
      <Label x={500} y={330} size="md" weight={650} show={c.at(8)}>Plausible is not the same as exact</Label>
      <Label x={500} y={445} size="sm" tone="muted" wrap={780} show={c.at(8)} delay={0.2}>
        Good: summarise, draft, translate, extract. Weak: exact arithmetic, letter counting, facts after the training cutoff, real citations. Cover the gaps with tools and checks.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Good fit or weak spot',
  steps: [
    { caption: 'An LLM writes the most **plausible** continuation of its input. Let us sort tasks into two piles: where that is a good fit, and where it is a weak spot.', duration: 10000 },
    { caption: '**Summarising** a long report: language in, language out. There are many good summaries, so plausible text is exactly what you want.', duration: 9500 },
    { caption: '**Drafting** an email and **translating** a paragraph: many wordings are fine, and the model has seen huge amounts of both.', duration: 9000 },
    { caption: '**Extracting** fields, such as the date and total from a messy invoice, into a fixed format. A person or a simple check can verify it quickly.', duration: 9500 },
    {
      caption: 'Exact long arithmetic is a weak spot. The model predicts digits that look right instead of running the multiplication, so a middle digit is often wrong.',
      checkpoint: {
        prompt: 'Next task: "What is 48,937 × 6,214 exactly?" Which pile?',
        options: ['Good fit', 'Weak spot'],
        answer: 1,
        explanation: 'There is exactly one right answer, and the model writes plausible-looking digits rather than calculating. A calculator tool fixes it.',
      },
      duration: 10500,
    },
    { caption: "Today's share price: weak. The model's knowledge stops at its **training cutoff**, the moment its training text was collected. Fresh facts are simply not in it.", duration: 10000 },
    { caption: 'Counting letters fails because it reads **tokens**, chunks like "straw" + "berry", not letters. And it can invent a paper title that sounds real but does not exist.', duration: 11000 },
    { caption: 'The rule: many acceptable answers that a person can check, use it. One exact, current or provable answer, pair it with tools such as a calculator or search, and verify.', duration: 11500 },
    { caption: 'Interview answer: LLMs are good at summarising, drafting, translating and extracting. They are weak at exact arithmetic, letter counting, facts after the training cutoff and real citations. Tools and checks cover those gaps.', duration: 12500 },
  ],
  Scene,
});

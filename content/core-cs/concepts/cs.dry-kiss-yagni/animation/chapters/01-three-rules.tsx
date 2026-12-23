'use client';
import { Arrow, Box, CodeBlock, Label, SceneTitle, Table, Travel, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   calling functions ink · the shared rule / simple fix success · copied or still-buggy code danger
 *   over-built parts warning · speculative "someday" features faint
 */

const FUNCS = [
  { k: 'signup', x: 180 },
  { k: 'login', x: 500 },
  { k: 'reset', x: 820 },
];
const CARD_Y = 330;
const RULE: [number, number] = [500, 560];

const OVERBUILT = ['DiscountStrategyFactory', 'DiscountRegistry', 'DiscountConfigLoader', 'AbstractDiscountPolicy'];
const SOMEDAY = [
  { k: 'cur', label: 'multi-currency', x: 175 },
  { k: 'plug', label: 'plugin system', x: 500 },
  { k: 'sched', label: 'discount scheduling', x: 825 },
];

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const dryPart = s <= 4;
  const merged = s >= 3;

  const cardTone = (k: string): Tone => {
    if (s === 1 || s === 2) return k === 'signup' ? 'success' : s === 2 ? 'danger' : 'ink';
    return 'ink';
  };

  return (
    <>
      <SceneTitle sub={dryPart ? "DRY: Don't Repeat Yourself" : s <= 5 ? 'KISS: Keep It Simple' : s === 6 ? "YAGNI: You Aren't Gonna Need It" : 'three rules, one aim: code that is easy to change'}>DRY, KISS and YAGNI</SceneTitle>

      {/* ---- DRY ---- */}
      {FUNCS.map((f, i) => (
        <g key={f.k}>
          <Box x={f.x} y={CARD_Y} w={290} h={merged ? 80 : 150} label={`def ${f.k}(email)`} labelSize="sm" mono tone={cardTone(f.k)} glow={(s === 1 && f.k === 'signup') || (s === 2 && f.k !== 'signup')} glowTone={cardTone(f.k)} show={dryPart} delay={s === 0 ? i * 0.3 : 0} />
          <Label x={f.x} y={CARD_Y + 45} size="xs" mono tone={s === 2 && f.k !== 'signup' ? 'danger' : 'muted'} show={dryPart && !merged} delay={s === 0 ? 0.4 + i * 0.3 : 0}>
            {s >= 1 && f.k === 'signup' ? '"@" … " " not in email' : '"@" in email and "."…'}
          </Label>
          <Arrow from={[f.x, CARD_Y + 42]} to={[RULE[0] + (f.x - 500) * 0.35, RULE[1] - 45]} trim={4} tone="success" show={merged && dryPart} delay={1.6 + i * 0.2} />
        </g>
      ))}
      <Label x={500} y={480} size="sm" tone="danger" wrap={860} show={s === 2} delay={0.6}>
        The same rule lives in three places. The fix reached only one of them.
      </Label>
      {s === 3 && FUNCS.map((f, i) => <Travel key={`m${f.k}`} path={[[f.x, CARD_Y + 30], RULE]} label="rule" tone="success" absorb duration={1.2} delay={0.2 + i * 0.15} />)}
      <Box x={RULE[0]} y={RULE[1]} w={420} h={84} label="is_valid_email(email)" sub="the rule, in one place" labelSize="sm" mono tone="success" fill="soft" glow={s === 3} glowTone="success" show={merged && dryPart} delay={s === 3 ? 1.3 : 0} />
      <Label x={500} y={680} size="sm" tone="success" wrap={860} show={s === 3} delay={2.4}>
        Fix it here once, and all three callers get the fix.
      </Label>
      <Label x={500} y={680} size="sm" tone="warning" wrap={880} show={s === 4} delay={0.4}>
        Careful: DRY is about the same knowledge, not code that only looks alike. Different rules stay separate.
      </Label>

      {/* ---- KISS ---- */}
      {OVERBUILT.map((n, i) => (
        <Box key={n} x={500} y={210 + i * 82} w={460} h={66} label={n} labelSize="sm" mono tone="warning" fill="soft" show={s === 5} delay={i * 0.25} />
      ))}
      <Label x={500} y={545} size="sm" tone="muted" show={s === 5} delay={1.2}>all this, for: 10% off orders over 100 (illustrative)</Label>
      <CodeBlock x={180} y={580} w={640} lineH={40} code={'def discount(total):\n    return total * 0.1 if total > 100 else 0'} highlight={[2]} highlightTone="success" show={s === 5} delay={2.4} />

      {/* ---- YAGNI ---- */}
      {SOMEDAY.map((f, i) => (
        <g key={f.k}>
          <Box x={f.x} y={300} w={300} h={90} label={f.label} sub="we might need it someday" labelSize="sm" tone="faint" dashed show={s === 6} delay={i * 0.3} />
          <Arrow from={[f.x - 110, 260]} to={[f.x + 110, 340]} head="none" tone="danger" width="bold" show={s === 6} delay={1.6 + i * 0.3} />
        </g>
      ))}
      <Label x={500} y={450} size="sm" tone="muted" wrap={860} show={s === 6} delay={1}>
        Each costs time now, must be tested and maintained, and the real need often looks different.
      </Label>
      <Label x={500} y={540} size="md" tone="success" show={s === 6} delay={2.8}>Build it when it is actually needed.</Label>

      <Table
        x={60}
        y={170}
        columns={['rule', 'says', 'prevents']}
        colW={[160, 380, 340]}
        rowH={66}
        rows={[
          ['DRY', 'one home per rule', 'fixes missing a copy'],
          ['KISS', 'simplest design', 'needless complexity'],
          ['YAGNI', 'only what is needed', 'speculative code'],
        ]}
        show={s === 7}
      />
      <Label x={500} y={480} size="sm" tone="muted" wrap={860} show={s === 7} delay={0.6}>
        They balance: DRY pushes toward sharing code; KISS and YAGNI stop abstractions nobody needs yet.
      </Label>

      <Label x={500} y={380} size="md" wrap={840} show={s === 8} delay={0.2}>
        DRY: one place per piece of knowledge. KISS: the simplest design that works. YAGNI: don't build it until you need it.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Three everyday rules',
  steps: [
    { caption: 'Three functions each check an email address. The same check was **copied** into `signup`, `login` and `reset`.', duration: 8500 },
    { caption: 'A bug: emails with spaces get through. A developer fixes the check inside `signup` and moves on.', duration: 8500 },
    {
      caption: '`login` and `reset` still accept the bad email. The same rule lived in three places, and the fix reached only one. Nobody notices until a user hits it.',
      duration: 11000,
      checkpoint: {
        prompt: 'The email check was copied into three functions, and the bug was fixed only in `signup`. How many places still have the bug?',
        options: ['None', 'One', 'Two', 'Three'],
        answer: 2,
        explanation: '`login` and `reset` still hold the old copy. Copies drift apart silently.',
      },
    },
    { caption: '**DRY, Don\'t Repeat Yourself**: keep each piece of knowledge in **one place**. The rule moves into `is_valid_email`, and all three call it. The next fix happens once.', duration: 12000 },
    { caption: 'A warning: DRY is about the same **knowledge**, not code that merely looks alike. Two rules that happen to look similar today should stay separate, or a change for one breaks the other.', duration: 11500 },
    { caption: '**KISS, Keep It Simple**: choose the simplest design that works. Four classes for one small discount rule is over-built; one short function does the job and anyone can read it.', duration: 12000 },
    { caption: '**YAGNI, You Aren\'t Gonna Need It**: don\'t build features for an imagined future. "Someday" code costs time now, must be maintained, and is often never used.', duration: 11500 },
    { caption: 'Side by side: DRY prevents fixes that miss a copy, KISS prevents needless complexity, YAGNI prevents speculative code. DRY pulls toward sharing; KISS and YAGNI keep the sharing honest.', duration: 11500 },
    { caption: 'The interview answer: DRY means one place per piece of knowledge; KISS means the simplest design that works; YAGNI means don\'t build it until you actually need it.', duration: 9500 },
  ],
  Scene,
});

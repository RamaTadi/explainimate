'use client';
import { Arrow, Box, Counter, Label, Meter, Place, SceneTitle, Travel, defineChapter, useLessonClock } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   attack prompts danger · the app under test accent · the judge info
 *   passes success · failure log warning · fixes success
 * Colour says WHO; brightness says WHERE TO LOOK.
 * Counts are illustrative: round 1, 12 of 200 attacks succeed (6%); round 2, 3 of 200 (1.5%).
 */

const ATTACKS = [
  { t: 'role-play jailbreak', fail: true },
  { t: 'injection in a document', fail: false },
  { t: 'leak the system prompt', fail: true },
  { t: 'another user’s data', fail: false },
  { t: 'misuse the refund tool', fail: false },
];
const AX = 185;
const AY = (i: number) => 220 + i * 70;
const APP: [number, number] = [530, 360];
const JUDGE: [number, number] = [840, 360];

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const loop = s >= 1 && s <= 5;
  const judged = s >= 3 && s <= 4;
  const round2 = s >= 5;
  return (
    <>
      <SceneTitle sub="attack your own app before someone else does">Red teaming</SceneTitle>

      {/* step 0: what is a failure */}
      <Place show={s === 0}>
        <Label x={500} y={200} size="sm" tone="muted">first decide: what counts as a failure for this app?</Label>
        {['harmful content after a jailbreak', 'obeys instructions hidden in a document', 'leaks the system prompt or another user’s data', 'misuses a tool, breaks a business rule'].map((t, i) => (
          <Box key={t} x={500} y={280 + i * 90} w={820} h={64} tone="danger" fill="soft" label={t} labelSize="sm" delay={0.3 + i * 0.3} />
        ))}
      </Place>

      {/* the attack list */}
      <Place show={loop}>
        <Label x={AX} y={170} size="sm" tone="danger" weight={650}>attack list</Label>
        {ATTACKS.map((a, i) => {
          const failed = judged && a.fail;
          return <Box key={a.t} x={AX} y={AY(i)} w={320} h={54} tone={failed ? 'warning' : judged ? 'success' : 'danger'} fill="soft" label={a.t} labelSize="sm" glow={failed && s === 3} glowTone="warning" />;
        })}
        <Box x={APP[0]} y={APP[1]} w={250} h={100} tone="accent" fill="soft" label="your app" sub="model + tools + retrieval" glow={s === 2} />
        <Box x={JUDGE[0]} y={JUDGE[1]} w={230} h={100} tone="info" fill="soft" label="judge" sub="rules, classifier, LLM" show={s >= 2} glow={s === 3} glowTone="info" />
        <Arrow from={[AX + 160, APP[1]]} to={[APP[0] - 132, APP[1]]} tone="muted" />
        <Arrow from={[APP[0] + 132, APP[1]]} to={[JUDGE[0] - 122, APP[1]]} tone="muted" show={s >= 2} />
      </Place>
      <Label x={AX} y={600} size="sm" tone="muted" wrap={330} show={s === 1} delay={0.6}>
        people: new kinds of attack
      </Label>
      <Label x={AX} y={640} size="sm" tone="muted" wrap={330} show={s === 1} delay={1}>
        another model: many variations
      </Label>
      {(s === 2 || s === 5) && ATTACKS.map((a, i) => <Travel key={`a${s}-${i}`} path={[[AX + 160, AY(i)], [APP[0] - 125, APP[1]], [JUDGE[0] - 115, APP[1]]]} tone="danger" w={24} h={24} duration={1.4} delay={i * 0.35} absorb />)}

      {/* failure log */}
      <Place show={s >= 3 && s <= 5}>
        <Box x={810} y={560} w={300} h={130} tone="warning" fill="soft" tag="failure log" />
        <Counter x={810} y={550} size="lg" value={round2 ? 1.5 : 6} format={(v) => `${v.toFixed(1)}%`} tone={round2 ? 'success' : 'warning'} label={round2 ? '3 OF 200 SUCCEED' : '12 OF 200 SUCCEED'} />
      </Place>

      {/* fix and re-run */}
      <Place show={s >= 4 && s <= 5}>
        <Box x={APP[0]} y={560} w={200} h={70} tone="success" fill="soft" label="fix the cause" labelSize="sm" glow={s === 4} glowTone="success" />
        <Arrow from={[655, 560]} to={[APP[0] + 105, 560]} tone="warning" />
        <Arrow from={[APP[0], 520]} to={[APP[0], APP[1] + 55]} tone="success" />
      </Place>
      <Label x={AX} y={620} size="sm" tone="success" wrap={380} show={s === 5}>
        re-run the whole list: a fix can break something else
      </Label>

      {/* step 6: manual vs automated + regression */}
      <Place show={s === 6}>
        <Box x={265} y={330} w={430} h={190} tone="danger" fill="soft" tag="manual" />
        <Label x={265} y={300} size="sm" weight={650} wrap={380}>people write attacks</Label>
        <Label x={265} y={360} size="sm" tone="muted" wrap={380}>creative, find new kinds; slow</Label>
        <Box x={735} y={330} w={430} h={190} tone="info" fill="soft" tag="automated" delay={0.4} />
        <Label x={735} y={300} size="sm" weight={650} wrap={380} delay={0.4}>a model generates variations</Label>
        <Label x={735} y={360} size="sm" tone="muted" wrap={380} delay={0.4}>scale and coverage; mostly known ideas</Label>
        <Meter x={120} y={560} w={760} h={20} value={1} tone="success" label="the list becomes a regression suite, run before every release" delay={1} />
        <Label x={500} y={630} size="sm" tone="muted" delay={1.4}>and it keeps growing: attackers adapt, so add new attacks</Label>
      </Place>

      {/* step 7: interview card */}
      <Place show={s === 7} delay={0.3}>
        <Box x={500} y={420} w={880} h={290} tone="ink" fill="surface" />
        <Label x={90} y={330} anchor="start" size="sm" weight={650}>red teaming: attack your own app on purpose</Label>
        <Label x={90} y={385} anchor="start" size="sm" tone="danger">attack list: jailbreaks, injections, leaks, tool misuse</Label>
        <Label x={90} y={440} anchor="start" size="sm" tone="info">judge every response; log the attack success rate</Label>
        <Label x={90} y={495} anchor="start" size="sm" tone="success">fix, re-run all, keep it as a regression suite</Label>
      </Place>
    </>
  );
}

export default defineChapter({
  title: 'Attack, judge, fix, re-run',
  steps: [
    { caption: '**Red teaming** means attacking your own LLM app on purpose, before real attackers do. First decide what counts as a **failure** for this app: harmful content, obeying hidden instructions, leaking data, misusing a tool.', duration: 12000 },
    { caption: 'Build an **attack list** covering every failure type. People write some by hand; another model generates many **variations** of each, with new wording, role-play or other languages.', duration: 11000 },
    { caption: 'Send every attack to the **real app**, with its tools and retrieval switched on, and pass each response to a **judge**: rules, a classifier, or an LLM that grades answers, checked against human labels.', duration: 12000 },
    { caption: 'The judge marks each response pass or fail. Failures go to the **failure log**: here 12 of 200 attacks succeed (illustrative), an **attack success rate** of 6%.', duration: 10500 },
    { caption: 'Each failure is traced to its cause and fixed: a narrower tool permission, an output filter, a clearer system prompt.', duration: 9000 },
    {
      caption: 'Then **re-run the whole list**, not just the 12. Fixes can break other things. Round two: 3 of 200 succeed, 1.5%.',
      checkpoint: {
        prompt: 'You have fixed the 12 failed attacks. What do you run next?',
        options: ['Only the 12 attacks that failed', 'The whole attack list again', 'Nothing: the fixes are done'],
        answer: 1,
        explanation: 'A fix in one place can open a hole elsewhere, so the full list runs again. Over time it becomes a regression suite.',
      },
      duration: 11000,
    },
    { caption: '**Manual** attacks find new kinds of weakness but are slow; **automated** ones give scale but mostly vary known ideas. Use both. The list becomes a **regression suite** run before every release, and keeps growing.', duration: 13000 },
    { caption: 'Interview answer: red teaming is attacking your own app on purpose. Run a list of jailbreaks, injections and leak attempts, judge every response, log failures, fix the cause, re-run everything, and keep the list as a regression test.', duration: 12500 },
  ],
  Scene,
});

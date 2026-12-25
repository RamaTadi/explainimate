'use client';
import { Box, Label, LineChart, Meter, Place, SceneTitle, Table, Travel, defineChapter, useLessonClock } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   the model info · one long chain accent · the verifier warning
 *   chosen / correct success · wrong danger · context muted
 * Test counts, scores and the accuracy curves are illustrative.
 */

const CANDS = [
  { k: 'cand 1', passed: 2 },
  { k: 'cand 2', passed: 5 },
  { k: 'cand 3', passed: 3 },
  { k: 'cand 4', passed: 4 },
];
const BEST = 1;
const RY = (i: number) => 290 + i * 90;
const MODEL: [number, number] = [120, 425];
const CHAIN = 14;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const bon = s >= 2 && s <= 3;

  return (
    <>
      <SceneTitle sub="buy accuracy with extra work while answering">Test-time compute</SceneTitle>

      {/* the two dials */}
      <Place show={s === 0}>
        <Box x={500} y={220} w={600} h={70} label="Write is_prime(n)" mono tone="ink" fill="surface" />
        <Box x={500} y={360} w={220} h={90} label="model" sub="already trained" tone="info" fill="soft" />
        <Box x={280} y={540} w={380} h={110} label="think longer" sub="one chain, more tokens" tone="accent" fill="soft" delay={0.6} />
        <Box x={720} y={540} w={380} h={110} label="sample more" sub="n answers, pick the best" tone="warning" fill="soft" delay={0.9} />
      </Place>

      {/* 1. think longer: tokens come one after another */}
      <Place show={s === 1}>
        <Label x={70} y={250} anchor="start" size="sm" weight={650} tone="accent">
          one chain of thought, token after token
        </Label>
        {Array.from({ length: CHAIN }, (_, i) => (
          <Box key={i} x={95 + i * 62} y={330} w={50} h={50} tone="accent" fill="soft" delay={0.3 + i * 0.25} />
        ))}
        <Meter x={70} y={450} w={860} h={18} value={1} tone="accent" label="waiting time" valueLabel="grows with length" duration={3.8} delay={0.3} />
        <Label x={500} y={560} size="sm" wrap={860} delay={2}>
          it can notice a mistake and fix it, and needs no checker
        </Label>
      </Place>

      {/* 2-3. best-of-n with a verifier */}
      <Place show={bon}>
        <Box x={MODEL[0]} y={MODEL[1]} w={160} h={100} label="model" tone="info" fill="soft" />
        <Box x={680} y={425} w={190} h={360} tone="warning" fill="soft" label="verifier" sub="5 unit tests" />
      </Place>
      {CANDS.map((cd, i) => (
        <Place key={cd.k} show={bon} delay={s === 2 ? 0.6 + i * 0.1 : 0}>
          <Box x={410} y={RY(i)} w={200} h={64} label={cd.k} mono labelSize="sm" tone={s === 3 && i === BEST ? 'success' : 'info'} fill="surface" glow={s === 3 && i === BEST} glowTone="success" />
        </Place>
      ))}
      {s === 2 && CANDS.map((cd, i) => <Travel key={`t-${cd.k}`} path={[[MODEL[0] + 80, MODEL[1]], [300, RY(i)]]} tone="info" w={20} h={20} duration={0.6} absorb />)}
      <Label x={410} y={655} size="sm" tone="info" show={s === 2} delay={1}>
        sampled in parallel
      </Label>
      {s === 3 && CANDS.map((cd, i) => <Travel key={`v-${cd.k}`} path={[[515, RY(i)], [580, RY(i)]]} tone="info" w={20} h={20} duration={0.5} delay={i * 0.2} absorb />)}
      {CANDS.map((cd, i) => (
        <Place key={`p-${cd.k}`} show={s === 3} delay={0.9 + i * 0.2}>
          <Box x={880} y={RY(i)} w={130} h={64} label={`${cd.passed}/5 pass`} labelSize="sm" mono tone={i === BEST ? 'success' : 'muted'} fill={i === BEST ? 'soft' : 'surface'} />
        </Place>
      ))}

      {/* 4. diminishing returns */}
      <Place show={s === 4}>
        <LineChart
          x={110}
          y={220}
          w={640}
          h={360}
          xDomain={[0, 5]}
          yDomain={[0.3, 0.8]}
          xLabel="samples n: 1, 2, 4, 8, 16, 32"
          yLabel="accuracy (illustrative)"
          series={[
            { id: 'bon', tone: 'warning', label: 'best-of-n + verifier', points: [[0, 0.4], [1, 0.52], [2, 0.6], [3, 0.65], [4, 0.68], [5, 0.7]] },
            { id: 'vote', tone: 'muted', dashed: true, label: 'majority vote', points: [[0, 0.4], [1, 0.47], [2, 0.53], [3, 0.57], [4, 0.59], [5, 0.6]] },
          ]}
        />
        <Label x={500} y={665} size="sm" wrap={880} delay={1.2}>
          each doubling of n buys less accuracy, but costs as much as all before it
        </Label>
      </Place>

      {/* 5. the verifier is the ceiling */}
      <Place show={s === 5}>
        <Table
          x={70}
          y={220}
          columns={['candidate', 'scoring model', 'actually right?']}
          colW={[300, 280, 280]}
          rowH={64}
          rows={[
            ['confident, wrong', '0.95', '✗ no'],
            ['hedged, correct', '0.80', '✓ yes'],
          ]}
          highlightRows={{ 0: 'danger' }}
        />
        <Label x={500} y={520} size="sm" tone="danger" wrap={860} delay={0.8}>
          the verifier picks the convincing wrong answer
        </Label>
        <Label x={500} y={600} size="sm" wrap={860} delay={1.4}>
          bigger n only finds more convincing mistakes: best-of-n is capped by its verifier
        </Label>
      </Place>

      {/* 6. choosing */}
      <Place show={s === 6}>
        <Table
          x={50}
          y={200}
          columns={['', 'think longer', 'best-of-n']}
          colW={[260, 320, 320]}
          rowH={64}
          rows={[
            ['needs a verifier', 'no', 'yes'],
            ['latency', 'grows (sequential)', 'flat (parallel)'],
            ['beats a slip by', 'fixing it mid-chain', 'a cleaner sample'],
            ['cost', 'more tokens', 'n × tokens'],
          ]}
          highlightCols={{ 1: 'accent', 2: 'warning' }}
        />
        <Label x={500} y={600} size="sm" wrap={880} delay={0.8}>
          spend adaptively: easy questions get one quick answer, hard ones get more
        </Label>
      </Place>

      <Place show={s === 7} delay={0.3}>
        <Box x={500} y={420} w={860} h={250} tone="ink" fill="surface" />
        <Label x={100} y={335} anchor="start" size="sm" weight={650}>
          Test-time compute
        </Label>
        <Label x={100} y={390} anchor="start" size="sm" tone="accent">
          think longer: fixes slips, but slower
        </Label>
        <Label x={100} y={440} anchor="start" size="sm" tone="warning">
          best-of-n: parallel, needs a trustworthy verifier
        </Label>
        <Label x={100} y={490} anchor="start" size="sm" tone="muted">
          accuracy rises with diminishing returns
        </Label>
      </Place>
    </>
  );
}

export default defineChapter({
  title: 'Spend more when answering',
  steps: [
    { caption: 'The model is already trained. **Test-time compute** asks: can it answer better if we let it do **more work while answering**? There are two dials to turn.', duration: 9000 },
    { caption: 'Dial one: **think longer**. One chain of thought runs for more tokens. It can catch its own mistakes, but tokens come one after another, so the wait grows with the length.', duration: 10500 },
    { caption: 'Dial two: **best-of-n**. Sample n separate answers, here 4, at a temperature above 0. They can all be generated **in parallel**.', duration: 9000 },
    {
      caption: 'A **verifier** scores each candidate: here, 5 unit tests. Candidate 2 passes all five, so it is returned. A verifier can also be a calculator check or a trained scoring model (illustrative counts).',
      checkpoint: {
        prompt: 'The candidates pass 2, 5, 3 and 4 of the 5 tests. Which one does best-of-n return?',
        options: ['cand 1, the first one sampled', 'cand 2, the highest verifier score', 'whichever answer appears most often'],
        answer: 1,
        explanation: 'Best-of-n returns the candidate the verifier scores highest: cand 2 with 5 of 5 tests. A majority vote is the special case used when there is no verifier.',
      },
      duration: 11500,
    },
    { caption: 'More samples raise accuracy, but each doubling buys less: **diminishing returns**, while cost grows in step with n. A good verifier often beats a plain majority vote (illustrative curves).', duration: 11000 },
    { caption: 'The catch: **the verifier is the ceiling**. If a scoring model likes confident wrong answers, a bigger n just finds more convincing mistakes.', duration: 10000 },
    { caption: 'Choosing: think longer when no good verifier exists; use best-of-n when a cheap, trustworthy check exists and latency matters. Either way, spend more only on hard questions.', duration: 11000 },
    { caption: 'Interview answer: test-time compute buys accuracy with extra inference work. Think longer in one chain, or sample n answers and let a verifier choose. Gains shrink as you spend, and best-of-n is capped by its verifier.', duration: 11000 },
  ],
  Scene,
});

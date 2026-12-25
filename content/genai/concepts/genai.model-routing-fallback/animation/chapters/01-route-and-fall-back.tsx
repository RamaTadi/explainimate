'use client';
import { Arrow, Box, Label, Meter, NetNode, Place, SceneTitle, Travel, defineChapter, useLessonClock, type Point } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   requests in flight info · the router accent · small model success
 *   large model warning · backup provider muted→ink · failures danger
 * Traffic shares and costs are illustrative: 0.8 × 1 + 0.2 × 10 = 2.8.
 */

const ROUTER: Point = [400, 420];
const SMALL: Point = [790, 240];
const LARGE: Point = [790, 420];
const BACKUP: Point = [790, 600];
const QUERY: Point = [150, 420];
const toNode = (p: Point): Point[] => [
  [ROUTER[0] + 50, ROUTER[1]],
  [600, p[1]],
  [p[0] - 50, p[1]],
];

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const diagram = s <= 2 || s === 4 || s === 5;
  const query = c.pick<string>({ 0: 'every request', 1: 'What are your opening hours?', 2: 'Compare these two contracts and list the risks', 4: 'Summarise this email', 5: 'Compare these two contracts and list the risks' });

  return (
    <>
      <SceneTitle sub="the cheapest model that can do the job, and a backup">Routing and fallbacks</SceneTitle>

      <Place show={diagram}>
        <Box x={QUERY[0]} y={QUERY[1]} w={240} h={160} tone="info" fill="soft" />
        <Label key={query} x={QUERY[0]} y={QUERY[1]} size="sm" wrap={210}>
          {query}
        </Label>
        <Arrow from={[QUERY[0] + 120, QUERY[1]]} to={ROUTER} trim={[0, 52]} tone="muted" show={s >= 1} />
        <NetNode kind="lb" x={ROUTER[0]} y={ROUTER[1]} size={96} label="router" tone="accent" glow={s === 1 || s === 2} show={s >= 1} />
        <NetNode kind="cpu" x={SMALL[0]} y={SMALL[1]} size={90} label="small model" sub="cheap, fast" tone="success" show={s >= 1} glow={s === 1} />
        <NetNode kind="cpu" x={LARGE[0]} y={LARGE[1]} size={90} label="large model" sub="10× the cost" tone={s === 5 ? 'danger' : 'warning'} show={s >= 0} glow={s === 2} />
        <NetNode kind="cloud" x={BACKUP[0]} y={BACKUP[1]} size={90} label="backup provider" tone="ink" show={s === 5} glow={s === 5} />
      </Place>

      {/* step 0: everything goes to the large model */}
      {s === 0 && <Travel key="all" path={[[QUERY[0] + 120, QUERY[1]], [LARGE[0] - 50, LARGE[1]]]} tone="info" duration={1.2} />}
      <Label x={500} y={640} size="sm" wrap={860} show={s === 0} delay={1}>
        most requests are easy, yet every one pays the large-model price
      </Label>

      {/* 1-2: route by difficulty */}
      {s === 1 && <Travel key="easy" path={toNode(SMALL)} tone="info" duration={1.2} delay={0.4} absorb />}
      {s === 2 && <Travel key="hard" path={toNode(LARGE)} tone="info" duration={1.2} delay={0.4} absorb />}
      <Label x={400} y={600} size="sm" tone="muted" wrap={380} show={s === 1} delay={1.4}>
        decides by rules (length, keywords) or a small classifier
      </Label>

      {/* 3: cost */}
      <Place show={s === 3}>
        <Meter x={80} y={280} w={840} h={20} value={1} tone="warning" label="everything to the large model" valueLabel="cost 10" />
        <Meter x={80} y={400} w={840} h={20} value={0.28} tone="success" label="routed: 80% small, 20% large" valueLabel="cost 2.8" delay={0.6} />
        <Label x={500} y={510} size="md" tone="success" weight={650} delay={1.4}>
          0.8 × 1 + 0.2 × 10 = 2.8 → 72% cheaper
        </Label>
        <Label x={500} y={590} size="sm" tone="muted" delay={1.8}>
          illustrative traffic and prices
        </Label>
      </Place>

      {/* 4: cascade */}
      {s === 4 && <Travel key="c1" path={toNode(SMALL)} tone="info" duration={1.1} absorb />}
      {s === 4 && <Travel key="c2" path={[[SMALL[0] + 50, SMALL[1]], [920, SMALL[1]], [920, LARGE[1]], [LARGE[0] + 50, LARGE[1]]]} tone="danger" label="check ✗" duration={1.4} delay={1.8} absorb />}
      <Label x={560} y={600} size="sm" wrap={420} show={s === 4} delay={0.6}>
        cascade: small model first; a failed check on its answer escalates to the large model
      </Label>

      {/* 5: outage, circuit breaker, backup */}
      <Place show={s === 5}>
        <Label x={LARGE[0] + 85} y={LARGE[1]} anchor="start" size="sm" tone="danger" weight={650}>
          down
        </Label>
        <Box x={640} y={420} w={170} h={52} label="breaker: open" labelSize="sm" tone="danger" fill="soft" delay={0.4} />
        <Travel key="fb" path={toNode(BACKUP)} tone="info" duration={1.2} delay={1.2} absorb />
        <Label x={300} y={630} size="sm" wrap={360} delay={1.6}>
          skip the broken provider, no waiting for timeouts
        </Label>
      </Place>

      {/* 6: pitfalls */}
      <Place show={s === 6}>
        <Box x={500} y={250} w={860} h={100} tone="danger" fill="soft" />
        <Label x={500} y={250} size="sm" wrap={820}>
          the backup model behaves differently: test every prompt on every model in the chain
        </Label>
        <Box x={500} y={390} w={860} h={100} tone="warning" fill="soft" delay={0.5} />
        <Label x={500} y={390} size="sm" wrap={820} delay={0.5}>
          the router misroutes: measure quality per route on an evaluation set
        </Label>
        <Box x={500} y={530} w={860} h={100} tone="info" fill="soft" delay={1} />
        <Label x={500} y={530} size="sm" wrap={820} delay={1}>
          log the route and model that answered every request
        </Label>
      </Place>

      <Place show={s === 7} delay={0.3}>
        <Box x={500} y={420} w={860} h={250} tone="ink" fill="surface" />
        <Label x={100} y={335} anchor="start" size="sm" weight={650}>
          Routing and fallbacks
        </Label>
        <Label x={100} y={390} anchor="start" size="sm" tone="success">
          easy → small model, hard → large (rules, classifier, cascade)
        </Label>
        <Label x={100} y={440} anchor="start" size="sm" tone="danger">
          outage → circuit breaker → backup provider
        </Label>
        <Label x={100} y={490} anchor="start" size="sm" tone="warning">
          test prompts on every model; measure per route
        </Label>
      </Place>
    </>
  );
}

export default defineChapter({
  title: 'Pick a model, keep a backup',
  steps: [
    { caption: 'The simple setup sends **every** request to the large model. Most requests are easy, so most of that money and waiting is wasted.', duration: 8500 },
    { caption: 'A **router** decides, per request, which model answers. “What are your opening hours?” is easy, so it goes to the **small model**. Routers use rules (length, keywords) or a small classifier.', duration: 11000 },
    { caption: '“Compare these two contracts and list the risks” is hard, so the router sends it to the **large model**, which is slower and about ten times the price here.', duration: 9500 },
    {
      caption: 'If 80% of traffic is easy, the average cost falls from **10 to 2.8**: 72% cheaper, with the large model still answering the hard 20% (illustrative numbers).',
      checkpoint: {
        prompt: '80% of requests cost 1 on the small model, 20% cost 10 on the large one. What is the average cost per request?',
        options: ['5.5', '2.8', '1.0'],
        answer: 1,
        explanation: '0.8 × 1 + 0.2 × 10 = 0.8 + 2 = 2.8, compared with 10 if everything went to the large model.',
      },
      duration: 11000,
    },
    { caption: 'A **cascade** needs no up-front guess: the small model answers first, a check runs on the answer (valid format, a verifier, stated confidence), and only failures **escalate** to the large model.', duration: 11500 },
    { caption: 'Now the large model’s provider is down. After repeated failures a **circuit breaker** “opens”: requests skip the broken provider and go straight to the **backup provider**. It closes again once a test request succeeds.', duration: 12500 },
    { caption: 'What goes wrong: the backup model can break a prompt tuned for the primary, and the router can misroute hard questions. Test every prompt on every model, measure quality per route, and log each route.', duration: 11500 },
    { caption: 'Interview answer: route easy requests to a small model and hard ones to a large one, by rules, a classifier or a cascade. For outages, retry, then use a circuit breaker and a fallback chain, tested on the same prompts.', duration: 11000 },
  ],
  Scene,
});

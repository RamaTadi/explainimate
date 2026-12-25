'use client';
import { Box, Label, SceneTitle, Timeline, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   the step being worked on now accent · finished steps info · the whiteboard ink
 *   the "jump straight to boxes" mistake danger
 * Minutes per step are a rough, illustrative guide for a 45-minute interview.
 * Estimate (python3): 100M links/month / (30*86400 s) = 38.6/s ≈ 40 writes/s; 100 reads per write ≈ 4,000 reads/s.
 */

const PHASES = [
  { id: 'clarify', title: 'Clarify', body: 'features? users?\nscale? priorities?', start: 0, end: 5, seg: '1' },
  { id: 'estimate', title: 'Estimate', body: '40 writes/s\n4,000 reads/s', start: 5, end: 10, seg: '2' },
  { id: 'api', title: 'API', body: 'POST /links\nGET /{code}', start: 10, end: 15, seg: '3' },
  { id: 'data', title: 'Data model', body: 'code →\nlong URL', start: 15, end: 20, seg: '4' },
  { id: 'high', title: 'High-level', body: 'LB → app\n→ cache → DB', start: 20, end: 30, seg: '5' },
  { id: 'deep', title: 'Deep dive', body: 'unique codes?\nhot links?', start: 30, end: 40, seg: '6' },
  { id: 'wrap', title: 'Trade-offs', body: 'bottlenecks,\nfailures, next', start: 40, end: 45, seg: '7' },
];
const CARD_X = [160, 383, 606, 829];
const CARD_Y = [400, 610];
const cardPos = (i: number) => [CARD_X[i % 4]!, CARD_Y[Math.floor(i / 4)]!] as const;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const done = s >= 1 && s <= 7 ? s : s >= 8 ? 7 : 0; // number of phases on the board
  const current = s >= 1 && s <= 7 ? s - 1 : -1;
  const until = done === 0 ? 0.001 : PHASES[done - 1]!.end;
  const tone = (i: number): Tone => (i === current ? 'accent' : 'info');

  return (
    <>
      <SceneTitle sub={'prompt: "design a URL shortener", 45 minutes'}>A design interview, step by step</SceneTitle>

      <Timeline
        x={60}
        y={140}
        w={880}
        labelW={110}
        domain={[0, 45]}
        until={until}
        cursor={done > 0 ? until : 0}
        ticks={[0, 10, 20, 30, 40, 45]}
        tickFormat={(v) => `${v}'`}
        lanes={[{ id: 'time', label: 'time', segments: PHASES.map((p, i) => ({ start: p.start, end: p.end, label: p.seg, tone: tone(i) })) }]}
      />

      {/* the whiteboard */}
      <Box x={495} y={505} w={910} h={430} tone="ink" fill="none" dashed tag="whiteboard" show={s <= 7} />

      {/* step 0: the tempting mistake */}
      <Box x={330} y={470} w={170} h={70} label="server?" tone="danger" fill="soft" dashed show={s === 0} delay={0.6} />
      <Box x={620} y={470} w={170} h={70} label="database?" tone="danger" fill="soft" dashed show={s === 0} delay={0.9} />
      <Label x={475} y={600} size="sm" tone="danger" wrap={700} show={s === 0} delay={1.4}>
        Drawing boxes before knowing what the system must do means guessing.
      </Label>

      {PHASES.map((p, i) => {
        const [x, y] = cardPos(i);
        const on = i < done && s <= 7;
        return (
          <g key={p.id}>
            <Box x={x} y={y} w={205} h={180} tone={tone(i)} fill={i === current ? 'soft' : 'surface'} glow={i === current} show={on} delay={i === current ? 0.5 : 0} />
            <Label x={x} y={y - 56} size="sm" weight={650} tone={tone(i)} show={on} delay={i === current ? 0.6 : 0}>
              {`${i + 1}. ${p.title}`}
            </Label>
            <Label x={x} y={y + 22} size="sm" mono={i >= 1 && i <= 3} show={on} delay={i === current ? 0.9 : 0}>
              {p.body}
            </Label>
          </g>
        );
      })}

      <Label x={500} y={480} size="md" wrap={840} show={s === 8} delay={0.2}>
        Clarify, estimate, API, data model, a simple end-to-end design, a deep dive into the hardest part, then trade-offs. Check in with the interviewer and keep to time.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Fill the whiteboard',
  steps: [
    { caption: 'The interviewer says: "Design a URL shortener." You have 45 minutes and an empty whiteboard. The tempting move is to start drawing servers and databases straight away.', duration: 10000 },
    {
      caption: 'Step 1 is to **clarify requirements**: which features are in scope, who the users are, how many, and what matters most. **Functional** requirements say what it does; **non-functional** ones say how well: scale, speed, availability.',
      duration: 13500,
      checkpoint: {
        prompt: 'The interviewer has just said "Design a URL shortener". What should you do first?',
        options: ['Draw the servers and the database', 'Ask questions to pin down the requirements', 'Pick a database engine'],
        answer: 1,
        explanation: 'Every later choice depends on what the system must do and at what scale. Asking first turns guesses into decisions.',
      },
    },
    { caption: 'Step 2, **estimate** with rounded numbers. Say 100 million new links a month: about 40 new links per second, and about 100 redirects per link, so about 4,000 reads per second. It is read-heavy.', duration: 12000 },
    { caption: 'Step 3, the **API**: the requests the system accepts. `POST /links` creates a short code; `GET /{code}` redirects to the long address. This fixes what the system must do before you draw it.', duration: 11000 },
    { caption: 'Step 4, the **data model**: what you store and how you look it up. Here it is one mapping, short code to long URL, read by code on every redirect.', duration: 9500 },
    { caption: 'Step 5, a **high-level design** that works end to end, even if simple: a load balancer, stateless app servers, a cache for hot links and a database. Get the whole path on the board before polishing any part.', duration: 12000 },
    { caption: 'Step 6, the **deep dive**: go deep where the problem is hardest. How do you make short codes unique across many servers? How do you keep hot links fast? This is where your judgment shows.', duration: 11500 },
    { caption: 'Step 7, **trade-offs and wrap-up**: name the bottlenecks, what fails and what happens then, and what you would improve with more time. Each choice gains something and gives something up.', duration: 11000 },
    { caption: 'The interview answer: I clarify requirements first, estimate, define the API and data model, draw a simple end-to-end design, deep-dive into the hardest part and close with trade-offs, checking in and keeping to time.', duration: 11500 },
  ],
  Scene,
});

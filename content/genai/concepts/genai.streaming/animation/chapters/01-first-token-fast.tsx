'use client';
import { Box, CodeBlock, Dim, Label, Place, SceneTitle, Timeline, Travel, defineChapter, textWidth, useLessonClock, type Segment } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   the model generating info · waiting with nothing on screen danger
 *   text the user can read success · the key time (first token) accent · trade-offs warning
 * Timings are illustrative: a reply that takes about 8 seconds, first token after about half a second.
 */

const WORDS = ['Paris', 'is', 'the', 'capital', 'of', 'France,', 'on', 'the', 'Seine.'];
// x offsets so the streamed words sit like normal text on two lines
const LINE_BREAK = 5;
const WORD_X = WORDS.map((_, i) => {
  const start = i < LINE_BREAK ? 0 : LINE_BREAK;
  return WORDS.slice(start, i).reduce((acc, w) => acc + textWidth(`${w} `, 'sm', true), 0);
});
const FIRST = 0.5;
const END = 8;
const tokenSegs = (tone: 'info' | 'success'): Segment[] =>
  Array.from({ length: 15 }, (_, i) => {
    const a = FIRST + (i * (END - FIRST)) / 15;
    return { start: a, end: a + 0.32, tone };
  });

const CODE = `for chunk in stream:          # connection stays open
    screen.append(chunk)      # show it right away`;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const final = s === 7;

  const lanes = [
    { id: 'model', label: 'model', segments: tokenSegs('info') },
    { id: 'wait', label: 'no stream', segments: s >= 1 ? [{ start: 0, end: END, tone: 'danger' as const, label: 'blank screen', ghost: true }, { start: END, end: END + 0.4, tone: 'success' as const }] : [] },
    { id: 'stream', label: 'stream', segments: s >= 2 ? [{ start: 0, end: FIRST, tone: 'danger' as const, ghost: true }, ...tokenSegs('success')] : [] },
  ];
  const timeline = s <= 3;
  const screens = s <= 3 || s === 5;

  return (
    <>
      <SceneTitle sub="send each token the moment it is made">Streaming</SceneTitle>

      <Dim when={final} to={0.08}>
        {/* two chat screens */}
        <Place show={screens}>
          <Box x={270} y={240} w={440} h={130} tone={s >= 1 ? 'danger' : 'muted'} fill="soft" tag="no streaming" />
          <Label x={70} y={240} anchor="start" size="sm" tone="danger" show={(s >= 1 && s <= 2) || s === 5}>
            … waiting
          </Label>
          <Label x={70} y={240} anchor="start" size="sm" mono wrap={400} show={s === 3} delay={1.6}>
            {WORDS.join(' ')}
          </Label>
          <Box x={730} y={240} w={440} h={130} tone={s >= 2 ? 'success' : 'muted'} fill="soft" tag="streaming" />
          {WORDS.map((w, i) => (
            <Label key={`${w}${i}`} x={530 + WORD_X[i]!} y={i < LINE_BREAK ? 220 : 262} anchor="start" size="sm" mono show={s >= 2 && (s !== 5 || i < 4)} delay={s === 2 ? 0.4 + i * 0.35 : 0}>
              {w}
            </Label>
          ))}
          <Box x={880} y={320} w={130} h={40} tone="danger" fill="soft" label="■ stop" labelSize="sm" show={s === 5} glow />
        </Place>

        <Timeline lanes={lanes} x={40} y={400} w={920} laneH={70} labelW={170} domain={[0, 9]} ticks={[0, 1, 2, 3, 4, 5, 6, 7, 8, 9]} tickFormat={(v) => `${v}s`} cursor={s === 3 ? END + 0.4 : undefined} show={timeline} />
        <Label x={210 + (FIRST / 9) * 750} y={385} size="xs" tone="accent" weight={650} show={s === 3} delay={0.6}>
          first token
        </Label>
        <Label x={500} y={690} size="sm" tone="accent" wrap={880} show={s === 3} delay={1}>
          both finish together; only the time to first token changes
        </Label>

        {/* how it works */}
        <Place show={s === 4}>
          <Box x={150} y={420} w={180} h={80} tone="info" fill="soft" label="model service" labelSize="sm" />
          <Box x={850} y={420} w={180} h={80} tone="success" fill="soft" label="app screen" labelSize="sm" />
          <Box x={500} y={420} w={520} h={14} tone="muted" fill="soft" />
          {WORDS.slice(0, 5).map((w, i) => (
            <Travel key={w} path={[[250, 420], [750, 420]]} label={w} tone="info" w={100} h={36} delay={i * 0.6} duration={1.6} absorb />
          ))}
          <Label x={500} y={360} size="sm" tone="muted">
            one open connection, many small chunks
          </Label>
          <CodeBlock code={CODE} x={80} y={530} w={840} lineH={40} title="the app" />
        </Place>

        <Label x={500} y={420} size="sm" tone="danger" wrap={820} show={s === 5} delay={0.8}>
          the answer is going wrong: the user stops it early and no more tokens are paid for
        </Label>

        {/* trade-offs */}
        <Place show={s === 6}>
          {[
            ['partial JSON', 'cannot parse until complete'],
            ['safety checks', 'must handle partial text'],
            ['mid-answer errors', 'the stream can break halfway'],
          ].map(([a, b], i) => (
            <Place key={a} delay={0.3 + i * 0.4}>
              <Box x={200 + i * 300} y={330} w={270} h={150} tone="warning" fill="soft" />
              <Label x={200 + i * 300} y={300} size="sm" weight={650} tone="warning">
                {a}
              </Label>
              <Label x={200 + i * 300} y={355} size="xs" wrap={230}>
                {b}
              </Label>
            </Place>
          ))}
          <Label x={500} y={520} size="sm" tone="muted" wrap={860} delay={1.6}>
            stream user-facing chat; skip it for background jobs or when you need the whole JSON first
          </Label>
        </Place>
      </Dim>

      <Place show={final} delay={0.3}>
        <Box x={500} y={430} w={880} h={280} tone="ink" fill="surface" />
        <Label x={90} y={340} anchor="start" size="sm" weight={650}>
          Streaming: send tokens as they are made
        </Label>
        <Label x={90} y={395} anchor="start" size="sm" tone="accent">
          time to first token drops; total time stays the same
        </Label>
        <Label x={90} y={450} anchor="start" size="sm" tone="success">
          feels fast, and users can stop early
        </Label>
        <Label x={90} y={505} anchor="start" size="sm" tone="warning">
          cost: the app must handle partial output
        </Label>
      </Place>
    </>
  );
}

export default defineChapter({
  title: 'The first token, fast',
  steps: [
    { caption: 'A large language model (LLM) writes its reply **one token at a time**. Here a long answer takes about 8 seconds from the first token to the last (illustrative timings).', duration: 9000 },
    { caption: 'Without streaming, the service waits until the **last** token, then sends the whole reply at once. For 8 seconds the user sees a blank screen.', duration: 9000 },
    { caption: 'With **streaming**, each token is sent the moment it is generated, and the app adds it to the screen. Words start appearing after about half a second.', duration: 10000 },
    {
      caption: 'Both answers finish at the **same time**. Streaming does not make the model faster. What drops is the **time to first token** (TTFT): how long until something appears. That is what makes the app feel fast.',
      checkpoint: {
        prompt: 'The full answer takes 8 seconds to generate. With streaming, when is the last word on screen?',
        options: ['Much sooner, about 4 seconds', 'About the same time, around 8 seconds', 'Later, because streaming adds overhead'],
        answer: 1,
        explanation: 'The model still generates every token at the same speed. Streaming only shows each one earlier, so the first word appears at once but the last word arrives at about the same time.',
      },
      duration: 12500,
    },
    { caption: 'How it works: the request’s connection **stays open**, and the service pushes small chunks as they are made. On the web this is often **server-sent events**, a simple standard for pushing messages over one open connection.', duration: 12000 },
    { caption: 'A bonus: the user can see early that the answer is going wrong and press **stop**. Generation ends, and no more tokens are paid for.', duration: 9000 },
    { caption: 'The cost is **partial output**: JSON cannot be parsed until it is complete, safety checks must handle half-written text, and errors can arrive mid-answer. Stream user-facing chat; skip it for background jobs.', duration: 12000 },
    { caption: 'Interview answer: streaming sends tokens as they are generated. The total time is the same, but the time to first token drops, so the app feels fast and users can stop early. The trade-off is handling partial output.', duration: 11500 },
  ],
  Scene,
});

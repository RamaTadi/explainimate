'use client';
import { Arrow, Box, Label, Meter, NetNode, Place, SceneTitle, Travel, defineChapter, useLessonClock, type NetKind, type Point } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   our own parts (client, backend, builder, limiter) ink · the request in flight info
 *   the model provider accent · the answer success · failures danger
 *   retries and waiting warning · the fallback model success
 * Limits, waits and counts are illustrative.
 */

const Y = 280;
const NODES: { id: string; kind: NetKind; x: number; label: string }[] = [
  { id: 'client', kind: 'client', x: 100, label: 'client' },
  { id: 'backend', kind: 'server', x: 290, label: 'backend' },
  { id: 'builder', kind: 'function', x: 480, label: 'prompt builder' },
  { id: 'limiter', kind: 'queue', x: 670, label: 'rate limiter' },
  { id: 'llm', kind: 'cloud', x: 880, label: 'LLM API' },
];
const FALLBACK: Point = [880, 590];
const at = (i: number): Point => [NODES[i]!.x, Y];
const hop = (a: number, b: number): Point[] => [
  [NODES[a]!.x + 55, Y],
  [NODES[b]!.x - 55, Y],
];
const PARTS = ['system instructions', 'chat history', 'retrieved documents', 'user message'];
const TRIES = [
  { x: 110, wait: '1 s' },
  { x: 330, wait: '2 s' },
  { x: 550, wait: '4 s' },
];

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const hot = c.pick<string | null>({ 0: null, 1: 'backend', 2: 'builder', 3: 'limiter', 4: 'llm', 5: null, 6: null, 7: null });

  return (
    <>
      <SceneTitle sub="a request passes several parts before and after the model">LLM app architecture</SceneTitle>

      <Place show={s <= 6}>
        {NODES.map((n, i) => (
          <NetNode key={n.id} kind={n.kind} x={n.x} y={Y} size={100} label={n.label} tone={n.id === 'llm' ? 'accent' : 'ink'} glow={hot === n.id} show delay={s === 0 ? i * 0.3 : 0} />
        ))}
        {NODES.slice(1).map((n, i) => (
          <Arrow key={`a-${n.id}`} from={at(i)} to={at(i + 1)} trim={58} tone="muted" delay={s === 0 ? 0.3 + i * 0.3 : 0} />
        ))}
        <NetNode kind="cloud" x={FALLBACK[0]} y={FALLBACK[1]} size={90} label="fallback model" tone="success" show={s >= 5} glow={s === 6} />
      </Place>

      {/* the request hops along */}
      {s === 1 && <Travel key="r1" path={hop(0, 1)} tone="info" label="msg" duration={0.9} absorb />}
      {s === 2 && <Travel key="r2" path={hop(1, 2)} tone="info" label="msg" duration={0.9} absorb />}
      {s === 3 && <Travel key="r3" path={hop(2, 3)} tone="info" label="prompt" duration={0.9} absorb />}
      {s === 4 && <Travel key="r4" path={hop(3, 4)} tone="info" label="prompt" duration={0.9} absorb />}
      {s === 4 && <Travel key="ans" path={[[830, 195], [170, 195]]} tone="success" label="answer" duration={2.4} delay={1.4} />}

      {/* 1. backend keeps the key */}
      <Place show={s === 1} delay={0.9}>
        <Box x={300} y={540} w={480} h={150} tone="ink" fill="surface" />
        <Label x={300} y={540} size="sm" wrap={440}>
          checks who the user is and holds the secret API key: never ship the key inside the app
        </Label>
      </Place>

      {/* 2. prompt builder */}
      {PARTS.map((p, i) => (
        <Box key={p} x={480} y={470 + i * 58} w={330} h={48} label={p} labelSize="sm" tone={i === 3 ? 'info' : 'ink'} fill="soft" show={s === 2} delay={0.9 + i * 0.3} />
      ))}

      {/* 3. rate limiter */}
      <Place show={s === 3} delay={0.9}>
        <Meter x={420} y={500} w={500} h={18} value={0.7} tone="info" label="this user, this minute" valueLabel="42 / 60" />
        <Meter x={420} y={610} w={500} h={18} value={0.55} tone="accent" label="provider limit for your account" valueLabel="tokens / min" delay={0.5} />
      </Place>

      {/* 5. failure, retries with backoff */}
      <Place show={s === 5}>
        <Travel key="r5" path={hop(3, 4)} tone="info" label="prompt" duration={0.9} absorb />
        <Label x={880} y={170} size="md" mono weight={650} tone="danger" delay={1}>
          429
        </Label>
        {TRIES.map((t, i) => (
          <Place key={t.wait} delay={1.4 + i * 0.9}>
            <Box x={t.x} y={530} w={110} h={54} label={`try ${i + 1}`} labelSize="sm" tone="danger" fill="soft" />
            <Label x={t.x + 110} y={488} size="sm" tone="warning" mono>
              {`wait ${t.wait}`}
            </Label>
            <Arrow from={[t.x + 60, 530]} to={[t.x + 160, 530]} tone="warning" />
          </Place>
        ))}
        <Label x={380} y={620} size="sm" tone="warning" wrap={700} delay={4.2}>
          exponential backoff, plus a little random extra
        </Label>
      </Place>

      {/* 6. fallback */}
      <Place show={s === 6}>
        <Travel key="fb" path={[[670, 335], [670, 590], [825, 590]]} tone="info" label="prompt" duration={1.2} absorb />
        <Label x={350} y={560} size="sm" wrap={560} delay={1.2}>
          retries ran out: a second model or provider answers, or the user gets a polite “try again”
        </Label>
        <Label x={350} y={660} size="sm" tone="muted" wrap={560} delay={1.8}>
          log every retry and fallback
        </Label>
      </Place>

      <Place show={s === 7} delay={0.3}>
        <Box x={500} y={420} w={860} h={280} tone="ink" fill="surface" />
        <Label x={100} y={320} anchor="start" size="sm" weight={650}>
          client → backend → prompt builder → rate limiter → LLM
        </Label>
        <Label x={100} y={375} anchor="start" size="sm" tone="ink">
          backend hides the API key
        </Label>
        <Label x={100} y={425} anchor="start" size="sm" tone="accent">
          timeout on every model call
        </Label>
        <Label x={100} y={475} anchor="start" size="sm" tone="warning">
          temporary errors: retry with exponential backoff
        </Label>
        <Label x={100} y={525} anchor="start" size="sm" tone="success">
          retries exhausted: fall back to another model
        </Label>
      </Place>
    </>
  );
}

export default defineChapter({
  title: 'One request through the app',
  steps: [
    { caption: 'A production chatbot is not just “the app calls the model”. One message passes five parts: **client**, **backend**, **prompt builder**, **rate limiter** and the **LLM API** (application programming interface: the model service).', duration: 11000 },
    { caption: 'The client (browser or phone app) sends the message to **your backend**, never straight to the model. The backend checks the user and holds the **API key**, the secret that pays for every call.', duration: 10500 },
    { caption: 'The **prompt builder** assembles the real prompt: system instructions, recent chat history, any retrieved documents, and finally the user’s message.', duration: 9500 },
    { caption: 'The **rate limiter** caps requests per user per minute, so one user or bot cannot burn your budget. The provider also limits your whole account: its **rate limit**.', duration: 10500 },
    { caption: 'The backend calls the LLM with a **timeout**, so a stuck call cannot hang forever. The answer streams back to the client, token by token.', duration: 9500 },
    {
      caption: 'Sometimes the provider answers **429 “Too Many Requests”** or times out. These errors are usually temporary, so retry, waiting **1 s, then 2 s, then 4 s**: **exponential backoff**, plus random extra so clients do not all retry at once.',
      checkpoint: {
        prompt: 'The LLM API returns 429 “Too Many Requests”. What should the backend do?',
        options: ['Show the error to the user straight away', 'Retry immediately, as fast as possible', 'Wait, retry, and wait longer after each failure'],
        answer: 2,
        explanation: 'A 429 is usually temporary. Retrying instantly makes the overload worse; waiting longer after each failure (exponential backoff, with a little randomness) gives the provider room to recover.',
      },
      duration: 13500,
    },
    { caption: 'Retry only a few times. If the provider is still failing, switch to a **fallback**: another model or provider, or a polite “try again”. Test that the fallback really works, and log every retry.', duration: 11000 },
    { caption: 'Interview answer: route requests through a backend that hides the key, a prompt builder and a rate limiter; call the model with a timeout; retry temporary errors with exponential backoff; then fall back to another model.', duration: 11000 },
  ],
  Scene,
});

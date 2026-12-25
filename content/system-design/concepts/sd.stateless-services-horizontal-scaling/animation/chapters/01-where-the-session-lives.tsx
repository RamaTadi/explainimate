'use client';
import { Arrow, Box, Label, NetNode, SceneTitle, Travel, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   user Ana info · load balancer muted · servers ink · session data accent · shared store success
 *   requests in flight warning · lost session / crash danger
 */

const USER: [number, number] = [85, 380];
const LB: [number, number] = [245, 380];
const SRV_X = 470;
const SRV_Y = [220, 380, 540];
const NAMES = ['A', 'B', 'C'];
const MEM_X = 680;
const STORE: [number, number] = [830, 380];

// scene step -> which server Ana's request lands on
const TARGET: Record<number, number> = { 0: 0, 1: 1, 3: 0, 5: 1, 6: 2 };

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const diagram = s <= 6;
  const stateless = s >= 4;
  const crashedA = s === 2 || s === 6;
  const target = TARGET[s];
  const sticky = s === 3;
  const lost = s === 1 || s === 2;

  const srvTone = (i: number): Tone => (i === 0 && crashedA ? 'danger' : 'ink');
  // the session in server A's own memory (stateful steps)
  const memA = s <= 1 || s === 3;

  return (
    <>
      <SceneTitle sub="keep user data out of the server's own memory">Stateless servers</SceneTitle>

      <NetNode kind="user" x={USER[0]} y={USER[1]} size={80} label="Ana" tone={lost ? 'danger' : 'info'} glow={lost} show={diagram} />
      <NetNode kind="lb" x={LB[0]} y={LB[1]} size={85} label="load balancer" sub={sticky ? 'Ana -> A always' : undefined} tone="muted" show={diagram} />
      {SRV_Y.map((y, i) => (
        <NetNode key={i} kind="server" x={SRV_X} y={y} size={80} label={`server ${NAMES[i]}`} tone={srvTone(i)} glow={i === target && !lost} show={diagram} />
      ))}
      {SRV_Y.map((y, i) => (
        <Arrow key={`l${i}`} from={[LB[0] + 45, LB[1]]} to={[SRV_X - 45, y]} tone={sticky && i !== 0 ? 'faint' : 'muted'} dashed={i === 0 && crashedA} show={diagram} />
      ))}
      <Arrow from={[USER[0] + 42, USER[1]]} to={[LB[0] - 45, LB[1]]} tone="muted" show={diagram} />

      {/* the request of this step */}
      {diagram && target !== undefined && (
        <Travel key={`req-${s}`} path={[[USER[0] + 42, USER[1]], [LB[0], LB[1]], [SRV_X - 45, SRV_Y[target]!]]} label="sid=ana7" size="xs" tone="warning" absorb delay={0.5} duration={1.6} />
      )}

      {/* stateful: memory boxes beside each server */}
      {SRV_Y.map((y, i) => (
        <Box
          key={`m${i}`}
          x={MEM_X}
          y={y}
          w={240}
          h={64}
          label={i === 0 && memA ? 'ana7: cart [book]' : 'empty'}
          mono
          labelSize="xs"
          tag="own memory"
          tone={i === 0 && memA ? 'accent' : i === 0 && s === 2 ? 'danger' : 'faint'}
          fill={i === 0 && memA ? 'soft' : 'surface'}
          dashed={!(i === 0 && memA)}
          show={diagram && !stateless}
          delay={s === 0 && i === 0 ? 2 : 0}
        />
      ))}
      <Label x={MEM_X} y={SRV_Y[1]! + 52} size="xs" tone="danger" show={s === 1} delay={2.2}>
        B never saw Ana: logged out, cart empty
      </Label>
      <Label x={MEM_X} y={SRV_Y[0]! + 52} size="xs" tone="danger" show={s === 2} delay={0.6}>
        A crashed: the session is gone
      </Label>
      <Label x={SRV_X + 120} y={660} size="xs" tone="warning" wrap={520} show={sticky} delay={1.8}>
        works, but A gets every request from its users, and if A dies they are still logged out
      </Label>

      {/* stateless: one shared store */}
      <NetNode kind="cache" x={STORE[0]} y={STORE[1]} size={110} label="shared store" sub="ana7: cart [book]" tone="success" glow={s === 5 || s === 6} show={diagram && stateless} delay={0.3} />
      {SRV_Y.map((y, i) => (
        <Arrow key={`s${i}`} from={[SRV_X + 45, y]} to={[STORE[0] - 60, STORE[1]]} tone="success" dashed={i === 0 && crashedA} show={diagram && stateless} delay={0.5 + i * 0.15} />
      ))}
      {(s === 5 || s === 6) && target !== undefined && (
        <Travel key={`look-${s}`} path={[[SRV_X + 45, SRV_Y[target]!], [STORE[0] - 60, STORE[1]]]} label="ana7?" size="xs" tone="warning" absorb delay={2.2} duration={1} />
      )}
      <Label x={STORE[0]} y={575} size="xs" tone="success" wrap={300} show={s === 4} delay={1}>
        servers keep nothing between requests
      </Label>
      <Label x={STORE[0]} y={575} size="xs" tone="success" wrap={300} show={s === 5} delay={3.2}>
        B finds Ana's session: any server works
      </Label>
      <Label x={STORE[0]} y={575} size="xs" tone="success" wrap={300} show={s === 6} delay={3.2}>
        A is down, C answers, Ana notices nothing
      </Label>

      <Label x={500} y={420} size="md" wrap={820} show={s === 7} delay={0.2}>
        Stateless servers keep no user data between requests; sessions live in a shared store, so any server can answer and servers come and go freely.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Where the session lives',
  steps: [
    { caption: 'Three copies of a web server sit behind a load balancer. Ana logs in and adds a book to her cart. Server A keeps her **session**, the data about her visit, in its **own memory**.', duration: 11500 },
    {
      caption: 'Ana clicks again. The load balancer sends this request to **server B**, which has never seen her. She looks logged out and her cart is empty. A server that remembers users in its own memory is **stateful**.',
      duration: 12500,
      checkpoint: {
        prompt: 'Ana\'s session is stored only in server A\'s memory. Her next request lands on server B. What does B know about her?',
        options: ['Everything: servers share memory', 'Nothing: she looks logged out', 'Only her cart'],
        answer: 1,
        explanation: 'Each server\'s memory is its own. B never saw Ana\'s login, so to B she is a stranger.',
      },
    },
    { caption: 'Worse: server A crashes or restarts, and everything it remembered is gone. Stateful servers also make it risky to add or remove servers.', duration: 10000 },
    { caption: 'A common workaround is **sticky sessions**: the load balancer sends Ana back to the same server every time, often using a cookie. It works, but load gets uneven, and if A dies its users lose their sessions anyway.', duration: 13000 },
    { caption: 'The real fix: make the servers **stateless**. They keep nothing between requests. Sessions move to a **shared store** that every server can reach, and each request carries a **session id**.', duration: 12000 },
    { caption: 'Ana\'s request lands on B. B reads the session id, looks it up in the shared store, and knows exactly who she is. **Any server can answer any request.**', duration: 11000 },
    { caption: 'Server A crashes. The load balancer sends Ana to C, which looks her up and carries on. New servers are useful the moment they start. (The store itself needs a standby copy.)', duration: 12000 },
    { caption: 'The interview answer: web servers should be stateless so any server can answer any request. Sessions live in a shared store. Sticky sessions pin users to one server instead, which causes uneven load and lost sessions when it dies.', duration: 12500 },
  ],
  Scene,
});

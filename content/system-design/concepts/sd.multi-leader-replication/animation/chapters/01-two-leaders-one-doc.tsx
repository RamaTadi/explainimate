'use client';
import { Box, Flow, Label, Meter, NetNode, SceneTitle, Swimlane, Travel, defineChapter, useLessonClock, type Point, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   users ink · a server that accepts writes (leader) accent · a read-only copy (follower) info
 *   changes in flight warning · conflict / outage danger · agreement success
 */

const Y = 330;
const EU_U: Point = [130, Y];
const EU_L: Point = [345, Y];
const US_L: Point = [655, Y];
const US_U: Point = [870, Y];
const DOC_Y = 470;
const TOP = 228;

function Doc({ x, text, tone, delay = 0, glow, k }: { x: number; text: string; tone: Tone; delay?: number; glow?: boolean; k: string }) {
  return <Box key={k} x={x} y={DOC_Y} w={240} h={50} label={text} labelSize="sm" mono tone={tone} fill="surface" tag="doc 7 title" glow={glow} glowTone={tone} delay={delay} from="scale" />;
}

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const multi = s >= 1;
  const euDown = s === 2;
  const conflict = s >= 3 && s <= 5;

  // the doc title held by each leader, by step
  const eu = 'Q3 roadmap';
  const us = s === 3 ? 'Q3 plan' : 'Q3 roadmap';

  return (
    <>
      <SceneTitle sub="every data centre takes writes, and they sync with each other">Multi-leader replication</SceneTitle>

      <Swimlane x={30} y={150} w={440} h={450} title="Europe data centre" tone={euDown ? 'danger' : 'ink'} active={!euDown && s >= 1} dim={euDown} />
      <Swimlane x={530} y={150} w={440} h={450} title="US data centre" tone="ink" active={s >= 1} />

      <NetNode kind="user" x={EU_U[0]} y={EU_U[1]} size={84} label="Ana" tone="ink" />
      <NetNode kind="user" x={US_U[0]} y={US_U[1]} size={84} label="Bo" tone="ink" />
      <NetNode key={`eu-${euDown}`} kind="db" x={EU_L[0]} y={EU_L[1]} size={96} label={euDown ? 'down' : 'leader'} tone={euDown ? 'danger' : 'accent'} />
      <NetNode key={`us-${multi}`} kind="db" x={US_L[0]} y={US_L[1]} size={96} label={multi ? 'leader' : 'follower'} sub={s >= 3 ? undefined : multi ? 'accepts writes' : 'read-only copy'} tone={multi ? 'accent' : 'info'} glow={s === 1} />

      {/* step 0: one leader in Europe; Bo's writes cross the ocean */}
      {s === 0 && <Travel key="far" path={[[US_U[0], US_U[1] - 50], [US_U[0], TOP], [EU_L[0], TOP], [EU_L[0], EU_L[1] - 56]]} delay={0.4} duration={3.2} label="Bo's write" absorb />}
      {s === 0 && <Travel key="near" path={[[EU_U[0] + 48, EU_U[1]], [EU_L[0] - 54, EU_L[1]]]} delay={0.4} duration={0.8} label="Ana's write" absorb />}
      <Meter key={`m0-${s}`} x={50} y={650} w={400} value={s <= 1 ? 0.2 : 0} tone="success" label="Ana waits" valueLabel="short" duration={0.8} delay={0.4} show={s <= 1} />
      <Meter key={`m1-${s}`} x={550} y={650} w={400} value={s === 0 ? 1 : s === 1 ? 0.2 : 0} tone={s === 0 ? 'danger' : 'success'} label="Bo waits" valueLabel={s === 0 ? 'crosses the ocean' : 'short: local leader'} duration={s === 0 ? 3.2 : 0.8} delay={0.4} show={s <= 1} />

      {/* step 1: each region has its own leader; changes sync in the background */}
      {s === 1 && <Travel key="bo1" path={[[US_U[0] - 48, US_U[1]], [US_L[0] + 54, US_L[1]]]} delay={0.4} duration={0.8} label="Bo's write" absorb />}
      <Flow from={[EU_L[0] + 56, Y - 18]} to={[US_L[0] - 56, Y - 18]} tone="warning" show={multi && !euDown} delay={1.4} />
      <Flow from={[US_L[0] - 56, Y + 18]} to={[EU_L[0] + 56, Y + 18]} tone="warning" show={multi && !euDown} delay={1.4} />
      <Label x={500} y={Y + 70} size="xs" tone="warning" show={s === 1} delay={1.6}>
        sync in background
      </Label>

      {/* step 2: Europe is down, the US keeps writing */}
      {s === 2 && [0, 1].map((i) => <Travel key={`bo2-${i}`} path={[[US_U[0] - 48, US_U[1]], [US_L[0] + 54, US_L[1]]]} delay={0.6 + i * 1.3} duration={0.8} label="write" absorb />)}
      <Label x={750} y={560} size="sm" tone="success" weight={650} show={s === 2} delay={1.2}>
        still accepting writes
      </Label>

      {/* steps 3-5: one document, edited in both places at once */}
      {s >= 3 && <Doc k="eu-base" x={EU_L[0]} text={s === 3 ? 'Plan' : 'Q3 plan'} tone="accent" />}
      {s >= 3 && <Doc k="us-base" x={US_L[0]} text={s === 3 ? 'Plan' : 'Q3 roadmap'} tone="accent" />}
      {s >= 3 && <Doc k={`eu-doc-${s}`} x={EU_L[0]} text={eu} tone={s === 3 ? 'danger' : 'success'} delay={s === 3 ? 2.9 : s === 4 ? 1.8 : 0} glow={s === 3 || s === 4} />}
      {s >= 3 && <Doc k={`us-doc-${s}`} x={US_L[0]} text={us} tone={s === 3 ? 'danger' : 'success'} delay={s === 3 ? 2.9 : s === 4 ? 1.8 : 0} glow={s === 3 || s === 4} />}
      {s === 3 && (
        <>
          <Travel key="a3" path={[[EU_U[0], EU_U[1] + 50], [EU_U[0], DOC_Y], [EU_L[0] - 122, DOC_Y]]} delay={0.2} duration={0.9} label="Q3 plan" absorb />
          <Travel key="b3" path={[[US_U[0], US_U[1] + 50], [US_U[0], DOC_Y], [US_L[0] + 122, DOC_Y]]} delay={0.2} duration={0.9} label="Q3 roadmap" absorb />
          <Travel key="x1" path={[[EU_L[0] + 56, Y - 18], [US_L[0] - 56, Y - 18]]} delay={1.5} duration={1.3} label="Q3 plan" absorb />
          <Travel key="x2" path={[[US_L[0] - 56, Y + 18], [EU_L[0] + 56, Y + 18]]} delay={1.5} duration={1.3} label="Q3 roadmap" absorb />
        </>
      )}
      <Label x={500} y={552} size="sm" tone="danger" weight={650} show={s === 3} delay={3.2}>
        swapped: the copies disagree
      </Label>

      {/* step 4: last write wins */}
      <Label x={EU_L[0]} y={DOC_Y + 62} size="xs" tone="muted" show={s === 4} delay={0.3}>
        Q3 plan @ 10:00:01
      </Label>
      <Label x={US_L[0]} y={DOC_Y + 62} size="xs" tone="muted" show={s === 4} delay={0.3}>
        Q3 roadmap @ 10:00:02
      </Label>
      <Label x={500} y={650} size="sm" tone="danger" wrap={900} show={s === 4} delay={2.4}>
        both agree, but Ana's edit is silently thrown away
      </Label>

      {/* step 5: other strategies */}
      {[
        { x: 170, t: 'last write wins', d: 'simple; loses one edit' },
        { x: 500, t: 'home leader per record', d: 'conflicts cannot happen' },
        { x: 830, t: 'keep both, merge', d: 'app or user decides' },
      ].map((o, i) => (
        <Box key={o.t} x={o.x} y={672} w={310} h={70} label={o.t} sub={o.d} labelSize="sm" tone={i === 1 ? 'success' : 'ink'} fill="soft" show={s >= 5} delay={0.3 + i * 0.4} />
      ))}

      <Label x={500} y={690} size="sm" tone="muted" wrap={900} show={s === 2}>
        an outage in one region does not stop writes in the other
      </Label>
      <Label x={500} y={690} size="sm" tone="ink" wrap={900} show={s === 3} delay={3.4}>
        conflict: two leaders changed the same record before hearing from each other
      </Label>
      <Label x={500} y={DOC_Y + 80} size="sm" tone="muted" show={conflict && s === 5}>
        every multi-leader design needs one of these rules
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Two leaders, one document',
  steps: [
    {
      caption: 'One **leader** (the server that accepts writes) lives in Europe. The US data centre has only a read-only follower. Ana\'s writes are quick, but every write from Bo in the US must cross the ocean and back.',
      duration: 11000,
    },
    {
      caption: '**Multi-leader replication**: each data centre gets its own leader. Bo writes to the US leader, close by, and gets a fast answer. The two leaders copy their changes to each other in the background.',
      duration: 11000,
    },
    {
      caption: 'A second win: if the whole Europe data centre goes down, the US leader keeps accepting writes. Nothing waits for a failover across the ocean.',
      duration: 9000,
    },
    {
      caption: 'The catch. At the same moment Ana renames document 7 to `Q3 plan` and Bo renames it to `Q3 roadmap`. Each leader accepts its local edit, then applies the other\'s when it arrives. Europe ends with `Q3 roadmap`, the US with `Q3 plan`: a **write conflict**.',
      checkpoint: {
        prompt: 'Each leader applies its own edit first and then the other leader\'s edit when it arrives. What does each copy end up with?',
        options: ['Both: Q3 plan', 'Both: Q3 roadmap', 'Europe: Q3 roadmap, US: Q3 plan'],
        answer: 2,
        explanation: 'Each leader applies the other leader\'s edit last, so each ends with the other person\'s title. Without a rule, the copies stay different forever.',
      },
      duration: 14000,
    },
    {
      caption: 'The simplest rule is **last write wins**: every write carries a timestamp and every leader keeps the newest. Both copies now agree, but Ana\'s edit is silently lost, and clocks on different machines never agree exactly, so "newest" can be wrong.',
      duration: 13000,
    },
    {
      caption: 'Other rules: give each record a **home leader** so all its edits go to one place and conflicts cannot happen; or **keep both versions** and let the app or the user merge them, like a sync conflict prompt.',
      duration: 11500,
    },
    {
      caption: 'Interview answer: use multi-leader when users in several regions need fast local writes, when a region must survive alone, or for offline devices that sync later. The price is write conflicts, so you must choose how to avoid or resolve them.',
      duration: 12500,
    },
  ],
  Scene,
});

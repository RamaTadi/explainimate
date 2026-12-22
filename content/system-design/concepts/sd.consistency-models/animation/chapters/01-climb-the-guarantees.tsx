'use client';
import { Arrow, Box, Label, SceneTitle, Table, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   rungs not yet reached muted · the current rung accent · rungs below it (included) success
 *   what the user sees ink · an anomaly danger · a guarantee success
 */

/** Rungs from the bottom up: [name, guarantee]. */
const RUNGS: [string, string][] = [
  ['eventual', 'copies agree once writes stop'],
  ['read-your-writes', 'you see your own writes; never older data'],
  ['causal', 'a cause is always seen before its effect'],
  ['linearizable', 'acts like one copy: reads see every finished write'],
];
const RUNG_Y = [610, 490, 370, 250];

/** Per rung: the three-event story shown on the right, and whether its last event is an anomaly. */
const STORY: { events: [string, string][]; tag: string; bad: boolean }[] = [
  {
    tag: 'still allowed',
    bad: true,
    events: [
      ['Alice', 'posts "hi"'],
      ['Alice', 'refreshes (lagging copy)'],
      ['Alice sees', 'no "hi": her post vanished'],
    ],
  },
  {
    tag: 'still allowed',
    bad: true,
    events: [
      ['Alice', 'posts "I got the job!"'],
      ['Carol reads it,', 'replies "Congrats!"'],
      ['Bob sees', '"Congrats!" with no post'],
    ],
  },
  {
    tag: 'still allowed',
    bad: true,
    events: [
      ['Ann and Dev', 'post at once, unrelated'],
      ['Bob sees', 'Ann, then Dev'],
      ['Eve sees', 'Dev, then Ann'],
    ],
  },
  {
    tag: 'allowed: nothing',
    bad: false,
    events: [
      ['write', 'x = 5 finishes'],
      ['anyone, any copy', 'reads x'],
      ['always gets', '5'],
    ],
  },
];
const EV_Y = [330, 450, 570];

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const ladder = s <= 4;
  const cur = s >= 1 && s <= 4 ? s - 1 : -1;
  const story = cur >= 0 ? STORY[cur]! : null;
  const rungTone = (i: number): Tone => (i === cur ? 'accent' : i < cur ? 'success' : 'muted');

  return (
    <>
      <SceneTitle sub="each rung forbids one more surprise">Consistency models</SceneTitle>

      {/* the ladder */}
      <Arrow from={[60, 680]} to={[60, 195]} head="none" tone="muted" show={ladder} />
      <Arrow from={[380, 680]} to={[380, 195]} head="none" tone="muted" show={ladder} />
      {RUNGS.map(([name], i) => (
        <Box key={name} x={220} y={RUNG_Y[i]!} w={300} h={64} label={name} labelSize="sm" tone={rungTone(i)} fill={i === cur ? 'soft' : 'surface'} glow={i === cur} glowTone="accent" show={ladder} delay={s === 0 ? 0.2 * i : 0} />
      ))}
      <Label x={220} y={172} size="xs" tone="faint" show={ladder}>
        stronger: fewer surprises, more coordination
      </Label>
      <Label x={220} y={708} size="xs" tone="faint" show={ladder}>
        weaker: faster, stays up in failures
      </Label>

      {/* the guarantee and the story */}
      <Label key={`g-${cur}`} x={440} y={215} anchor="start" size="sm" tone="success" wrap={540} show={cur >= 0}>
        {cur >= 0 ? `guarantee: ${RUNGS[cur]![1]}` : ''}
      </Label>
      <Label key={`t-${cur}`} x={440} y={272} anchor="start" size="xs" tone={story?.bad ? 'danger' : 'success'} show={!!story} delay={0.5}>
        {story?.tag ?? ''}
      </Label>
      {story?.events.map(([who, what], i) => {
        const last = i === 2;
        const tone: Tone = last ? (story.bad ? 'danger' : 'success') : 'ink';
        return (
          <g key={`${cur}-${i}`}>
            <Box x={700} y={EV_Y[i]!} w={500} h={78} label={who} sub={what} labelSize="sm" tone={tone} fill={last ? 'soft' : 'surface'} glow={last} glowTone={tone} delay={0.7 + i * 0.6} />
            {i < 2 && <Arrow from={[700, EV_Y[i]! + 42]} to={[700, EV_Y[i + 1]! - 42]} tone="muted" delay={1 + i * 0.6} />}
          </g>
        );
      })}

      <Label x={680} y={420} size="md" wrap={480} show={s === 0} delay={0.8}>
        Between eventual and strong sit guarantees that each rule out one kind of surprise.
      </Label>

      <Table
        x={60}
        y={180}
        columns={['', 'about', 'promise']}
        colW={[230, 270, 380]}
        rowH={66}
        rows={[
          ['linearizable', 'one item, real time', 'reads see finished writes'],
          ['serializable', 'transactions', 'same as one at a time'],
        ]}
        highlightRows={{ 0: 'accent', 1: 'info' }}
        show={s === 5}
      />
      <Label x={500} y={470} size="sm" tone="muted" wrap={820} show={s === 5} delay={0.6}>
        Different axes: serializable allows a transaction order that ignores real time. Both together is called strictly serializable.
      </Label>
      <Label x={500} y={380} size="md" wrap={840} show={s === 6} delay={0.2}>
        Eventual promises only convergence. Read-your-writes adds your own writes, causal adds causes before effects, linearizable acts like one copy. Pick the weakest rung your feature can live with.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Climb the guarantees',
  steps: [
    { caption: '"Strong" and "eventual" are two ends of a ladder. Each rung up forbids one more kind of surprise, and costs more coordination between copies.', duration: 9000 },
    { caption: '**Eventual**: copies agree once writes stop, and nothing more. Alice posts "hi", refreshes, the refresh hits a lagging copy, and her own post is gone.', duration: 10500 },
    { caption: '**Read-your-writes**, usually with **monotonic reads**: you always see your own writes and never older data than you saw before. But Bob can still see Carol\'s "Congrats!" without Alice\'s post it answers.', duration: 12500 },
    {
      caption: '**Causal**: Carol wrote her reply after seeing the post, so the post is its **cause**, and everyone sees it first. What remains: unrelated posts may show in different orders to different readers.',
      duration: 12500,
      checkpoint: {
        prompt: 'Bob sees Carol\'s reply "Congrats!" but not Alice\'s post it answers. Which guarantee rules this out?',
        options: ['Read-your-writes', 'Causal consistency', 'Eventual consistency'],
        answer: 1,
        explanation: 'Read-your-writes only covers your own writes. Causal consistency makes everyone see a cause (the post) before its effect (the reply).',
      },
    },
    { caption: '**Linearizable**: the system behaves like one copy. Once a write finishes, every later read by anyone returns it. No anomalies, but every operation must coordinate, so it is the slowest and stops on one side of a partition.', duration: 13000 },
    { caption: 'Don\'t confuse it with **serializable**. Serializable is about transactions on many rows giving the same result as running one at a time; linearizable is about single items and real time.', duration: 11500 },
    { caption: 'The interview answer: eventual promises only convergence; read-your-writes adds your own writes; causal adds causes before effects; linearizable acts like one copy. Each rung forbids an anomaly and costs coordination.', duration: 12000 },
  ],
  Scene,
});

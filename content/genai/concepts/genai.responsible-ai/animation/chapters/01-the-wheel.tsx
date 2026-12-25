'use client';
import { Fragment } from 'react';
import { Arrow, Box, Dim, Label, Meter, Place, SceneTitle, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   the five areas ink, the one being checked accent · a problem found danger
 *   a safeguard success · the people affected info · the lifecycle loop warning
 * Scores are illustrative, not measured from a real model.
 */

const C: readonly [number, number] = [290, 450];
const AREAS = [
  { id: 'fair', label: 'fairness', x: 290, y: 255 },
  { id: 'transp', label: 'transparency', x: 475, y: 390 },
  { id: 'account', label: 'accountability', x: 405, y: 608 },
  { id: 'privacy', label: 'privacy', x: 175, y: 608 },
  { id: 'misuse', label: 'misuse', x: 105, y: 390 },
];
const PX = 770; // right-hand detail panel

const PANELS: Record<number, readonly [string, Tone][]> = {
  2: [
    ['tell applicants an AI is involved', 'success'],
    ['write down purpose and known limits', 'success'],
    ['explain the main reasons for a result', 'success'],
  ],
  3: [
    ['a named owner answers for it', 'success'],
    ['a human makes or can override the decision', 'success'],
    ['applicants can appeal; decisions are logged', 'success'],
  ],
  4: [
    ['only the data the task needs', 'success'],
    ['no health, religion or other sensitive details', 'success'],
    ['delete it when it is no longer needed', 'success'],
  ],
  5: [
    ['risk: thousands rejected, no human looks', 'danger'],
    ['limits on automatic decisions', 'success'],
    ['monitoring and clear rules of use', 'success'],
  ],
};

const LOOP = ['design', 'build', 'test before launch', 'launch', 'monitor'];

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const final = s === 7;
  const lit = s >= 1 && s <= 5 ? s - 1 : -1;
  const panel = PANELS[s];

  return (
    <>
      <SceneTitle sub="an LLM screens job applications: who could it hurt?">Responsible AI</SceneTitle>

      <Dim when={final} to={0.08}>
        {/* the wheel */}
        <Box x={C[0]} y={C[1]} w={170} h={70} label="responsible" sub="AI" labelSize="sm" tone="info" fill="soft" glow={s === 0 || s === 6} glowTone="info" />
        {AREAS.map((a, i) => (
          <Fragment key={a.id}>
            <Arrow from={C} to={[a.x, a.y]} tone="faint" head="none" trim={[50, 36]} width="hair" delay={0.2 + i * 0.15} />
            <Box
              x={a.x}
              y={a.y}
              w={180}
              h={56}
              label={a.label}
              labelSize="sm"
              tone={lit === i ? 'accent' : 'ink'}
              fill={lit === i ? 'soft' : 'surface'}
              glow={lit === i || s === 6}
              glowTone={s === 6 ? 'warning' : 'accent'}
              opacity={lit >= 0 && lit !== i ? 0.35 : 1}
              delay={s === 0 ? 0.2 + i * 0.15 : 0}
            />
          </Fragment>
        ))}

        {/* step 0: the people */}
        <Place show={s === 0}>
          <Label x={PX} y={300} size="sm" tone="info" wrap={360}>on the other side: real applicants</Label>
          <Label x={PX} y={420} size="sm" tone="muted" wrap={360} delay={0.5}>it works well on average; these five questions ask who it could still hurt</Label>
        </Place>

        {/* step 1: fairness test */}
        <Place show={s === 1}>
          <Label x={PX} y={240} size="sm" weight={650} tone="accent">same CV, only the name swapped</Label>
          <Meter x={600} y={330} w={340} h={20} value={0.82} tone="info" label="name A" valueLabel="0.82" delay={0.4} />
          <Meter x={600} y={420} w={340} h={20} value={0.64} tone="info" label="name B" valueLabel="0.64" delay={0.8} />
          <Label x={PX} y={510} size="sm" tone="danger" wrap={360} delay={1.8}>a gap: bias learned from the data</Label>
          <Label x={PX} y={590} size="sm" tone="success" wrap={360} delay={2.4}>fix it and re-test before launch</Label>
        </Place>

        {/* steps 2-5: one panel per area */}
        {panel &&
          panel.map(([t, tone], i) => (
            <Box key={`${s}-${t}`} x={PX} y={300 + i * 110} w={380} h={84} tone={tone} fill="soft" delay={0.3 + i * 0.35}>
              <Label size="sm" wrap={340}>{t}</Label>
            </Box>
          ))}

        {/* step 6: the lifecycle loop */}
        {LOOP.map((t, i) => (
          <Box key={t} x={PX} y={230 + i * 92} w={260} h={58} label={t} labelSize="sm" tone="warning" fill="soft" show={s === 6} delay={0.3 + i * 0.25} />
        ))}
        {LOOP.slice(0, -1).map((t, i) => (
          <Arrow key={`a-${t}`} from={[PX, 260 + i * 92]} to={[PX, 200 + (i + 1) * 92]} tone="faint" show={s === 6} delay={0.5 + i * 0.25} />
        ))}
        <Arrow from={[PX + 135, 598]} to={[PX + 135, 230]} bend={0.15} tone="warning" show={s === 6} delay={1.8} />
      </Dim>

      <Place show={final} delay={0.3}>
        <Box x={500} y={420} w={880} h={270} tone="ink" fill="surface" />
        <Label x={90} y={330} anchor="start" size="sm" weight={650}>Responsible AI: protect the people it affects</Label>
        <Label x={90} y={385} anchor="start" size="sm" tone="accent">fair · transparent · accountable</Label>
        <Label x={90} y={440} anchor="start" size="sm" tone="accent">careful with data · hard to misuse</Label>
        <Label x={90} y={495} anchor="start" size="sm" tone="warning">checked at design, before launch and after</Label>
      </Place>
    </>
  );
}

export default defineChapter({
  title: 'Five questions, every stage',
  steps: [
    { caption: 'A company uses a large language model to screen job applications. It works well on average. **Responsible AI** asks what could go wrong for the people on the other side, through five areas.', duration: 11000 },
    { caption: '**Fairness**: similar candidates should get similar results. Test it: the same CV twice, only the name changed. A score gap (illustrative here) means the model learned a bias from its data.', duration: 12000 },
    { caption: '**Transparency**: tell applicants an AI is involved, write down what the system is for and where it fails, and be able to explain the main reasons behind a result.', duration: 10500 },
    { caption: '**Accountability**: a named person or team owns the system. A human makes or can override the final decision, applicants can appeal, and decisions are logged for later checks.', duration: 11000 },
    { caption: '**Privacy**: use only the data the task needs, leave out sensitive details such as health or religion, and delete it when it is no longer needed.', duration: 10000 },
    { caption: '**Misuse and safety**: how could it be abused or fail badly? Here: rejecting thousands of people with no human ever looking. Add limits, monitoring and clear rules of use.', duration: 11000 },
    {
      caption: 'These are not ticked once. The same five questions come back at design, while building, in testing, at launch and in **monitoring**, because data, users and the model keep changing.',
      checkpoint: {
        prompt: 'The screening system passed its fairness test at launch. Is the fairness work done?',
        options: ['Yes: it passed, so it stays fair', 'No: it has to be monitored and re-tested as things change'],
        answer: 1,
        explanation: 'New applicants, new data and model updates can bring new gaps, so the checks repeat through the whole life of the system.',
      },
      duration: 11500,
    },
    { caption: 'Interview answer: responsible AI means the system is fair to the people it affects, transparent, owned by someone accountable, careful with personal data and hard to misuse, checked at design, before launch and continuously after.', duration: 12000 },
  ],
  Scene,
});

'use client';
import { Box, Dim, Label, Place, SceneTitle, Travel, defineChapter, useLessonClock } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   training data info · the knowledge cutoff accent · thin recent data warning
 *   time in use (today) muted · stale / invented answers danger · fresh context success
 * Timeline proportions and the match question are illustrative.
 */

const AXIS_Y = 450;
const BAR_X = (i: number) => 110 + i * 36;
const HEIGHTS = [70, 85, 95, 110, 120, 130, 135, 140, 130, 95, 60, 30];
const CUT_X = 560;
const REL_X = 680;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const final = s === 7;
  const todayX = s >= 3 ? 900 : REL_X;
  const asked = s >= 4 && s <= 6;

  return (
    <>
      <SceneTitle sub="a model knows the world only up to a date">Knowledge cutoff</SceneTitle>

      <Dim when={final} to={0.08}>
        {/* time axis */}
        <Box x={500} y={AXIS_Y} w={860} h={4} tone="muted" fill="solid" radius={2} />
        <Label x={860} y={AXIS_Y + 34} size="xs" tone="muted" anchor="end">
          time →
        </Label>

        {/* training data, thinning near the cutoff */}
        {HEIGHTS.map((h, i) => (
          <Box key={i} x={BAR_X(i)} y={AXIS_Y - 4 - h / 2} w={28} h={h} radius={4} tone={s === 2 && i >= 9 ? 'warning' : 'info'} fill="soft" delay={s === 0 ? i * 0.08 : 0} glow={s === 2 && i >= 9} glowTone="warning" />
        ))}
        <Label x={300} y={AXIS_Y + 34} size="sm" tone="info">
          training data
        </Label>
        <Label x={480} y={240} size="sm" tone="warning" wrap={220} show={s === 2}>
          little written yet about the last months
        </Label>

        {/* the cutoff */}
        <Place show={s >= 1}>
          <Box x={CUT_X} y={AXIS_Y - 110} w={4} h={240} radius={2} tone="accent" fill="solid" />
          <Label x={CUT_X} y={AXIS_Y + 34} size="sm" tone="accent" weight={650}>
            cutoff
          </Label>
          <Label x={CUT_X - 6} y={AXIS_Y - 250} size="sm" tone="accent" anchor="end" wrap={230} show={s === 1}>
            weights frozen: nothing new is learned
          </Label>
        </Place>

        {/* release and today */}
        <Place show={s >= 3}>
          <Box x={REL_X} y={AXIS_Y} w={16} h={16} radius={8} tone="ink" fill="solid" />
          <Label x={REL_X} y={AXIS_Y + 34} size="sm" tone="ink">
            release
          </Label>
          <Box x={(REL_X + 900) / 2} y={AXIS_Y - 40} w={200} h={40} tone="muted" fill="soft" label="in use: a year or more" labelSize="xs" delay={0.8} />
        </Place>
        <Place x={todayX} y={AXIS_Y} show={s >= 3}>
          <Box x={0} y={-50} w={4} h={100} radius={2} tone="muted" fill="solid" />
          <Label x={0} y={-120} size="sm" tone="muted" weight={650}>
            today
          </Label>
        </Place>
        <Label x={(CUT_X + 900) / 2} y={AXIS_Y + 80} size="sm" tone="danger" show={s === 3} delay={1}>
          the gap the model can’t see
        </Label>

        {/* a question about after the cutoff */}
        <Place show={asked}>
          <Box x={500} y={570} w={880} h={60} tone="ink" fill="surface" />
          <Label x={500} y={570} size="sm">
            {s === 5 ? '“What is today’s date?”' : '“Who won last week’s league final?”'}
          </Label>
        </Place>
        {s === 4 && <Travel key="q" path={[[900, 540], [900, 500], [CUT_X + 20, 500]]} tone="danger" label="?" duration={1} absorb />}
        <Place show={s === 4 || s === 5} delay={s === 4 ? 1 : 0.6}>
          <Box x={500} y={665} w={880} h={64} tone="danger" fill="soft" glow glowTone="danger" />
          <Label x={500} y={665} size="sm" wrap={840}>
            {s === 5 ? 'Guesses a date near its cutoff, as if no time had passed.' : '“The Rovers won it.” (the last final it saw: stale)'}
          </Label>
        </Place>

        {/* the fix: bring the present into the prompt */}
        <Place show={s === 6}>
          <Box x={500} y={665} w={880} h={64} tone="success" fill="soft" delay={1.6} glow glowTone="success" />
          <Label x={500} y={665} size="sm" wrap={840} delay={1.6}>
            “According to today’s results, the City won 2-1.”
          </Label>
          <Box x={760} y={235} w={280} h={80} tone="success" fill="surface" />
          <Label x={760} y={235} size="sm" wrap={250}>
            today’s date + fresh search results
          </Label>
        </Place>
        {s === 6 && <Travel key="ctx" path={[[760, 275], [760, 540]]} tone="success" label="into the prompt" duration={1.2} delay={0.3} absorb />}
      </Dim>

      <Place show={final} delay={0.3}>
        <Box x={500} y={430} w={860} h={250} tone="ink" fill="surface" />
        <Label x={100} y={345} anchor="start" size="sm" weight={650}>
          Knowledge cutoff
        </Label>
        <Label x={100} y={400} anchor="start" size="sm" tone="accent">
          knows only data up to the cutoff; weights then frozen
        </Label>
        <Label x={100} y={450} anchor="start" size="sm" tone="danger">
          later events: stale or invented answers
        </Label>
        <Label x={100} y={500} anchor="start" size="sm" tone="success">
          fix: today’s date + fresh facts in the prompt
        </Label>
      </Place>
    </>
  );
}

export default defineChapter({
  title: 'Frozen at the cutoff',
  steps: [
    { caption: 'Pretraining reads a huge collection of text: web pages, books, code. That collection was gathered up to some date and no further.', duration: 8500 },
    { caption: 'That last date is the model’s **knowledge cutoff**. When training ends, its **weights**, the learned numbers, are frozen. Answering questions teaches it nothing new.', duration: 10000 },
    { caption: 'Look at the last bars: when the data was gathered, little had been written yet about the final months. So even before the cutoff, recent events are known only **patchily**.', duration: 10000 },
    { caption: 'The model is released months later, then used for a year or more. Every day in use, the gap between what it knows and the real world **grows**.', duration: 9500 },
    {
      caption: 'Ask about last week’s final. The model rarely says it cannot know. It names the last winner it saw, a **stale answer**, or invents one, in the same confident tone (illustrative).',
      checkpoint: {
        prompt: 'The final was played long after the cutoff. What does a plain LLM most likely reply?',
        options: ['“I can’t know that: it is after my cutoff”', 'A stale or invented answer, said confidently', 'It looks up the result on the web by itself'],
        answer: 1,
        explanation: 'The model only predicts likely text from what it learned. A plain model has no web access, and its training text rarely says “I don’t know”, so it fills the gap with what it saw last.',
      },
      duration: 11000,
    },
    { caption: 'It may not even know **today’s date**. With nothing in the prompt to say otherwise, it can act as if it is still around its cutoff.', duration: 8500 },
    { caption: 'The fix: bring the present into the prompt. The app adds **today’s date** and **fresh facts** fetched from a search or database at question time. Retraining is costly and only moves the cutoff.', duration: 11500 },
    { caption: 'Interview answer: a model knows only its training data, collected up to its knowledge cutoff, and its weights are then frozen while it is used for months or years. Apps put today’s date and fresh retrieved facts into the prompt.', duration: 11500 },
  ],
  Scene,
});

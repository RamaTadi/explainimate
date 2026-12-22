'use client';
import { Box, Label, Meter, Place, SceneTitle, Table, defineChapter, useLessonClock } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   prompt versions ink · the pinned model info · the live pointer accent
 *   eval scores success · production failure danger · the moving "latest" alias warning
 * Scores and error rates are illustrative.
 */

const X = 40;
const Y = 180;
const RH = 58;
const rowY = (i: number) => Y + RH * (i + 1) + RH / 2;
const ROWS: [string, string, string, string][] = [
  ['v1', 'first draft', 'chat-m-2026-06', '81%'],
  ['v2', 'reply in JSON', 'chat-m-2026-06', '88%'],
  ['v3', 'one-line answers', 'chat-m-2026-06', '91%'],
];

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const nRows = c.pick<number>({ 0: 0, 1: 3 });
  const live = c.pick<number | null>({ 0: null, 3: 1, 4: 2, 5: 1 });
  const table = s >= 1 && s <= 5;

  return (
    <>
      <SceneTitle sub="every change is a new version you can go back to">Prompt versioning</SceneTitle>

      {/* 0: the problem */}
      <Place show={s === 0}>
        <Box x={500} y={300} w={700} h={110} tone="ink" fill="surface" />
        <Label x={500} y={300} size="sm" mono>
          {'# edited in place, no history\nPROMPT = "Answer in one line."'}
        </Label>
        <Label x={500} y={430} size="sm" tone="danger" wrap={820} delay={0.8}>
          answers got worse: what changed, and what was it before?
        </Label>
        <Label x={500} y={500} size="sm" tone="muted" wrap={820} delay={1.4}>
          nobody knows, and there is nothing to go back to
        </Label>
      </Place>

      {/* the registry */}
      <Table
        show={table}
        x={X}
        y={Y}
        columns={['version', 'change', 'model (pinned)', 'eval']}
        colW={[130, 290, 280, 110]}
        rowH={RH}
        rows={ROWS.slice(0, nRows)}
        rowKeys={ROWS.slice(0, nRows).map((r) => r[0])}
        highlightCols={s === 2 ? { 2: 'info' } : s === 4 ? { 3: 'success' } : {}}
        highlightRows={live === null ? {} : { [live]: s === 4 ? 'danger' : 'accent' }}
      />
      <Box x={920} y={live === null ? rowY(1) : rowY(live)} w={130} h={50} label="◀ live" labelSize="sm" tone="accent" fill="soft" show={table && live !== null} glow={s === 5} />

      <Label x={500} y={470} size="sm" wrap={860} show={s === 1} delay={1}>
        never edited after release: a change is a new version, stored outside the app code
      </Label>

      {/* 2: pin the model */}
      <Place show={s === 2} delay={0.6}>
        <Box x={300} y={520} w={420} h={120} tone="warning" fill="soft" />
        <Label x={300} y={500} size="sm" mono tone="warning">chat-m-latest</Label>
        <Label x={300} y={545} size="sm" wrap={380}>can move to a new model under you</Label>
        <Box x={730} y={520} w={380} h={120} tone="info" fill="soft" delay={0.4} />
        <Label x={730} y={500} size="sm" mono tone="info" delay={0.4}>chat-m-2026-06</Label>
        <Label x={730} y={545} size="sm" wrap={340} delay={0.4}>a fixed snapshot: same model every day</Label>
      </Place>

      {/* 3: live pointer and logs */}
      <Place show={s === 3} delay={0.8}>
        <Box x={500} y={520} w={860} h={70} tone="ink" fill="surface" label="log: req 4812 · prompt v2 · chat-m-2026-06 · 640 tokens" labelSize="sm" mono />
        <Label x={500} y={610} size="sm" tone="muted" wrap={860}>
          the app reads which version is live from configuration
        </Label>
      </Place>

      {/* 4: v3 goes live and breaks */}
      <Place show={s === 4} delay={0.8}>
        <Meter x={120} y={520} w={760} h={20} value={0.07} tone="success" label="JSON parse errors with v2" valueLabel="0.5%" />
        <Meter x={120} y={620} w={760} h={20} value={0.7} tone="danger" label="JSON parse errors with v3" valueLabel="7%" delay={0.6} duration={1.4} />
      </Place>

      {/* 5: rollback */}
      <Label x={500} y={540} size="md" tone="accent" weight={650} show={s === 5} delay={0.8}>
        rollback: point “live” back at v2
      </Label>
      <Label x={500} y={610} size="sm" tone="muted" wrap={860} show={s === 5} delay={1.2}>
        one configuration change, seconds, no code deploy
      </Label>

      {/* 6: practice */}
      <Place show={s === 6}>
        {['store versions in git or a prompt registry', 'pin a dated model snapshot', 'run the eval set before release', 'release to a small share of traffic first', 'log prompt and model version per request'].map((t, i) => (
          <Box key={t} x={500} y={210 + i * 95} w={820} h={72} label={t} labelSize="sm" tone={i === 1 ? 'info' : i === 2 ? 'success' : 'ink'} fill="soft" delay={i * 0.3} />
        ))}
      </Place>

      <Place show={s === 7} delay={0.3}>
        <Box x={500} y={420} w={860} h={250} tone="ink" fill="surface" />
        <Label x={100} y={335} anchor="start" size="sm" weight={650}>
          Prompt versioning
        </Label>
        <Label x={100} y={390} anchor="start" size="sm">
          immutable versions, stored outside the code
        </Label>
        <Label x={100} y={440} anchor="start" size="sm" tone="info">
          each pinned to a dated model snapshot, logged per request
        </Label>
        <Label x={100} y={490} anchor="start" size="sm" tone="accent">
          bad release → flip the live pointer back
        </Label>
      </Place>
    </>
  );
}

export default defineChapter({
  title: 'Versions, pins and a rollback switch',
  steps: [
    { caption: 'The prompt lives in the code and someone edits it in place. Answers get worse. What changed? What did it say before? Nobody knows, and there is nothing to go back to.', duration: 10000 },
    { caption: '**Version** every prompt like code: v1, v2, v3, each **never edited** after release. Store them outside the app code, in git files or a prompt registry, with a note of what changed.', duration: 10500 },
    { caption: '**Pin the model** too. An alias like “latest” can silently move to a newer model and change your outputs. A dated **snapshot** stays the same, so the pair prompt + model is what you test.', duration: 11000 },
    { caption: 'Production points at **one** version: here v2. Every request logs the prompt and model version, so any answer can be traced to what produced it.', duration: 9500 },
    { caption: 'v3 scores higher on the eval set and goes live. But it dropped the JSON instruction, and in production the parser starts failing: **7%** of replies instead of 0.5% (illustrative).', duration: 11000 },
    {
      caption: 'The fix is a **rollback**: point “live” back at v2. It still exists, unchanged, so this is one configuration change, done in seconds.',
      checkpoint: {
        prompt: 'v3 is breaking production. What is the fastest safe fix?',
        options: ['Edit the v3 text in place until it works', 'Point the live version back to v2', 'Switch to the “latest” model alias'],
        answer: 1,
        explanation: 'v2 is an unchanged, tested version, so flipping the live pointer back restores known behaviour at once. Editing v3 in place destroys the record; “latest” adds a second unknown change.',
      },
      duration: 11000,
    },
    { caption: 'Good practice: versions in git or a registry, pinned snapshots, the eval set before every release, a small share of traffic first, and the version in every log.', duration: 10000 },
    { caption: 'Interview answer: version prompts like code, immutable and outside the app, each pinned to a dated model snapshot, tested on an eval set and logged per request. Production points at one version, so rollback is flipping a pointer.', duration: 11000 },
  ],
  Scene,
});

'use client';
import { Arrow, Box, Dim, Label, Matrix, NetNode, Place, SceneTitle, Timeline, Travel, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   audio warning · text info · the LLM accent · silence / delay danger · the fix success
 * Spectrogram values and all timings are illustrative.
 */

const Y = 230;
const STAGES: readonly { id: string; label: string; x: number; tone: Tone; on: number }[] = [
  { id: 'stt', label: 'speech → text', x: 290, tone: 'warning', on: 1 },
  { id: 'llm', label: 'LLM', x: 510, tone: 'accent', on: 2 },
  { id: 'tts', label: 'text → speech', x: 730, tone: 'warning', on: 3 },
];

// loudness per pitch (rows) over time (columns), illustrative
const SPEC = [
  [1, 2, 7, 8, 3, 1],
  [2, 6, 9, 4, 6, 2],
  [5, 8, 3, 2, 7, 4],
];

const SEQUENTIAL = [
  { id: 'end', label: 'end?', segments: [{ start: 0, end: 0.5, tone: 'muted' as Tone }] },
  { id: 'stt', label: 'STT', segments: [{ start: 0.5, end: 1, tone: 'warning' as Tone }] },
  { id: 'llm', label: 'LLM', segments: [{ start: 1, end: 3.5, tone: 'accent' as Tone, label: 'whole reply' }] },
  { id: 'tts', label: 'TTS', segments: [{ start: 3.5, end: 4.5, tone: 'warning' as Tone, label: 'make audio' }] },
];
const STREAMING = [
  { id: 'end', label: 'end?', segments: [{ start: 0, end: 0.5, tone: 'muted' as Tone }] },
  { id: 'stt', label: 'STT', segments: [{ start: 0.5, end: 0.6, tone: 'warning' as Tone }] },
  { id: 'llm', label: 'LLM', segments: [{ start: 0.6, end: 3.1, tone: 'accent' as Tone, label: 'streams tokens' }] },
  { id: 'tts', label: 'TTS', segments: [{ start: 1.2, end: 4.2, tone: 'warning' as Tone, label: 'speaks as it goes' }] },
];
const TL = { x: 70, y: 350, w: 860, labelW: 110 };
const tx = (t: number) => TL.x + TL.labelW + (t / 5) * (TL.w - TL.labelW);

const LEVERS: readonly [string, Tone][] = [
  ['quick, well-tuned end-of-speech detection', 'success'],
  ['let the user interrupt; stop playback at once', 'success'],
  ['smaller, faster models where quality allows', 'success'],
  ['speech-to-speech model: audio in, audio out', 'accent'],
];

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const final = s === 7;
  const timeline = s === 4 || s === 5;

  return (
    <>
      <SceneTitle sub="three models in a loop, and the silence between them">Speech-to-text and text-to-speech</SceneTitle>

      <Dim when={final} to={0.08}>
        {/* the loop */}
        <Dim when={s >= 4} to={0.3}>
          <NetNode kind="user" x={80} y={Y} size={80} label="you speak" />
          {STAGES.map((st) => (
            <Box key={st.id} x={st.x} y={Y} w={180} h={70} label={st.label} labelSize="sm" tone={st.tone} fill="soft" glow={s === st.on} glowTone={st.tone} opacity={s >= 1 && s <= 3 && s !== st.on ? 0.4 : 1} />
          ))}
          <Box x={920} y={Y} w={120} h={70} label="you hear" labelSize="sm" tone="warning" fill="surface" />
          <Arrow from={[124, Y]} to={[198, Y]} tone="faint" />
          <Arrow from={[382, Y]} to={[418, Y]} tone="faint" />
          <Arrow from={[602, Y]} to={[638, Y]} tone="faint" />
          <Arrow from={[822, Y]} to={[858, Y]} tone="faint" />
        </Dim>
        {s === 0 && <Travel key="a0" path={[[80, Y - 60], [290, Y - 60]]} tone="warning" label="audio" w={80} duration={1} delay={0.3} />}
        {s === 0 && <Travel key="t0" path={[[290, Y - 60], [730, Y - 60]]} tone="info" label="text" w={70} duration={1.4} delay={1.4} />}
        {s === 0 && <Travel key="a1" path={[[730, Y - 60], [920, Y - 60]]} tone="warning" label="audio" w={80} duration={0.9} delay={2.9} />}

        {/* step 1: speech to text */}
        <Place show={s === 1}>
          <Box x={140} y={480} w={180} h={80} label="sound wave" labelSize="sm" tone="warning" fill="soft" />
          <Arrow from={[232, 480]} to={[290, 480]} tone="faint" />
          <Matrix data={SPEC} x={300} y={420} cell={44} label="spectrogram" delay={0.4} />
          <Label x={432} y={600} size="xs" tone="muted" delay={0.4}>pitch × time, illustrative</Label>
          <Arrow from={[580, 480]} to={[640, 480]} tone="faint" delay={0.8} />
          <Box x={800} y={480} w={300} h={70} label="“weather tomorrow?”" labelSize="sm" tone="info" fill="soft" delay={1.1} />
        </Place>

        {/* step 2: the LLM */}
        <Place show={s === 2}>
          <Box x={250} y={480} w={300} h={70} label="“weather tomorrow?”" labelSize="sm" tone="info" fill="soft" />
          <Arrow from={[402, 480]} to={[598, 480]} tone="accent" label="LLM" labelSize="sm" delay={0.3} />
          <Box x={760} y={480} w={300} h={70} label="“Sunny, 22 degrees.”" labelSize="sm" tone="info" fill="soft" delay={0.8} />
          <Label x={500} y={590} size="sm" tone="muted" delay={1.2}>text in, text out, as in any chat</Label>
        </Place>

        {/* step 3: text to speech */}
        <Place show={s === 3}>
          <Box x={170} y={480} w={280} h={70} label="“Sunny, 22 degrees.”" labelSize="sm" tone="info" fill="soft" />
          <Arrow from={[312, 480]} to={[380, 480]} tone="faint" />
          <Box x={500} y={480} w={220} h={90} label="sound features" sub="in a chosen voice" labelSize="sm" tone="warning" fill="surface" delay={0.4} />
          <Arrow from={[612, 480]} to={[680, 480]} tone="faint" delay={0.8} />
          <Box x={800} y={480} w={220} h={70} label="sound wave" labelSize="sm" tone="warning" fill="soft" delay={1.1} />
          <Label x={500} y={590} size="sm" tone="muted" delay={1.4}>rhythm and stress come from the model too</Label>
        </Place>

        {/* steps 4-5: the latency */}
        <Timeline lanes={s === 5 ? STREAMING : SEQUENTIAL} x={TL.x} y={TL.y} w={TL.w} labelW={TL.labelW} laneH={62} domain={[0, 5]} ticks={[0, 1, 2, 3, 4, 5]} tickFormat={(v) => `${v}s`} cursor={s === 5 ? 1.5 : 4.5} show={timeline} />
        <Label x={tx(0)} y={TL.y - 22} anchor="start" size="xs" tone="muted" show={timeline}>you stop talking</Label>
        <Label x={tx(s === 5 ? 1.5 : 4.5)} y={TL.y - 22} size="xs" tone="accent" show={timeline}>first sound</Label>
        <Label x={500} y={668} size="sm" tone="danger" show={s === 4} delay={1}>4.5 s of silence before the first sound (illustrative)</Label>
        <Label x={500} y={668} size="sm" tone="success" show={s === 5} delay={1}>first sound at 1.5 s: the same work, overlapped</Label>
        <Label x={500} y={712} size="sm" tone="muted" wrap={900} show={s === 5} delay={1.6}>the first sentence is spoken while the rest is still being written</Label>

        {/* step 6: other levers */}
        {LEVERS.map(([t, tone], i) => (
          <Box key={t} x={500} y={360 + i * 82} w={760} h={64} label={t} labelSize="sm" tone={tone} fill="soft" show={s === 6} delay={i * 0.3} />
        ))}
      </Dim>

      <Place show={final} delay={0.3}>
        <Box x={500} y={430} w={880} h={260} tone="ink" fill="surface" />
        <Label x={90} y={345} anchor="start" size="sm" weight={650}>Voice = speech-to-text → LLM → text-to-speech</Label>
        <Label x={90} y={400} anchor="start" size="sm" tone="danger">one after another, delays add up to seconds</Label>
        <Label x={90} y={455} anchor="start" size="sm" tone="success">stream each stage; speak the first sentence early</Label>
        <Label x={90} y={510} anchor="start" size="sm" tone="accent">or one speech-to-speech model</Label>
      </Place>
    </>
  );
}

export default defineChapter({
  title: 'The voice loop',
  steps: [
    { caption: 'A voice assistant is usually three models in a loop: **speech-to-text** turns your voice into text, an LLM writes the answer, and **text-to-speech** reads it aloud.', duration: 10000 },
    { caption: 'Speech-to-text first turns the sound wave into a **spectrogram**: how loud each pitch is at each moment. A transformer reads that picture and writes the matching text tokens.', duration: 11000 },
    { caption: 'The LLM in the middle does what it always does: text in, text out. It does not need to know the question was spoken.', duration: 8500 },
    { caption: 'Text-to-speech goes the other way: a model predicts the **sound features** of each word in a chosen voice, with natural rhythm, and a final step turns them into a playable sound wave.', duration: 11000 },
    { caption: 'Now time it. Wait to be sure you’ve stopped talking, transcribe, write the whole reply, then turn all of it into audio. The delays **add up**: 4.5 seconds of silence (illustrative).', duration: 11500 },
    {
      caption: 'The fix is to **stream**. Transcribe while you talk, stream the LLM’s tokens, and start speaking the **first sentence** as soon as it exists. Same work, overlapped: first sound at 1.5 seconds.',
      checkpoint: {
        prompt: 'Which change makes the user hear the reply sooner?',
        options: ['Wait for the whole reply, then speak it faster', 'Speak the first sentence while the rest is still being written', 'Use a longer pause before deciding the user stopped'],
        answer: 1,
        explanation: 'Overlapping the stages means the user hears audio after only the first sentence has been written, not after the whole reply.',
      },
      duration: 12500,
    },
    { caption: 'Other levers: quick end-of-speech detection that doesn’t cut people off, letting the user interrupt, smaller models, or a **speech-to-speech** model that takes audio in and gives audio out, skipping the hand-offs.', duration: 12000 },
    { caption: 'Interview answer: a voice assistant chains speech-to-text, an LLM and text-to-speech. Done one after another, their delays add up to seconds of silence, so each stage streams and the first sentence is spoken while the rest is still being written.', duration: 12000 },
  ],
  Scene,
});

'use client';
import { Arrow, BarChart, Box, Label, SceneTitle, Travel, defineChapter, useLessonClock, type Bar, type Point } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   text so far ink · the LLM accent · probabilities muted bars
 *   the picked token success · an alternative random pick info · stop marker warning
 * All probabilities are illustrative.
 */

const STRIP_Y = 205;
const STRIP_X = 70;
const tokW = (t: string) => 34 + t.length * 15;

function strip(tokens: readonly string[]) {
  let x = STRIP_X;
  return tokens.map((t) => {
    const w = tokW(t);
    const cx = x + w / 2;
    x += w + 8;
    return { t, w, cx };
  });
}

const CH = { x: 450, y: 330, w: 500, h: 220 };
const barX = (i: number, n = 4) => CH.x + (CH.w / n) * i + CH.w / n / 2;

const D1: Bar[] = [
  { label: 'blue', value: 0.62 },
  { label: 'clear', value: 0.15 },
  { label: 'dark', value: 0.1 },
  { label: 'falling', value: 0.05 },
];
const D2: Bar[] = [
  { label: '.', value: 0.45 },
  { label: 'and', value: 0.25 },
  { label: 'today', value: 0.15 },
  { label: ',', value: 0.1 },
];
const D3: Bar[] = [
  { label: '<end>', value: 0.88 },
  { label: 'It', value: 0.05 },
  { label: 'The', value: 0.03 },
  { label: 'And', value: 0.02 },
];
const D4: Bar[] = [
  { label: 'Paris', value: 0.9 },
  { label: 'a', value: 0.03 },
  { label: 'the', value: 0.02 },
  { label: 'located', value: 0.02 },
];

const tone = (bars: Bar[], pick: number, t: 'success' | 'info' | 'warning') => bars.map((b, i) => ({ ...b, tone: i === pick ? t : undefined }));

function Scene() {
  const c = useLessonClock();
  const s = c.step;

  const tokens = c.pick<string[]>({
    0: ['The', 'sky', 'is'],
    2: ['The', 'sky', 'is', 'blue'],
    3: ['The', 'sky', 'is', 'blue', '.'],
    5: ['The', 'sky', 'is', 'blue', '.', '<end>'],
    6: ['The', 'capital', 'of', 'France', 'is', 'Paris'],
  });
  const laid = strip(tokens);
  const last = laid[laid.length - 1]!;
  const newAt: Record<number, boolean> = { 2: true, 3: true, 5: true, 6: true };
  const isNew = newAt[s] === true;
  const promptLen = s >= 6 ? 5 : 3;

  const bars = c.pick<Bar[]>({
    1: tone(D1, -1, 'success'),
    2: tone(D1, 0, 'success'),
    3: tone(D2, 0, 'success'),
    4: tone(D1, 1, 'info'),
    5: tone(D3, 0, 'warning'),
    6: tone(D4, 0, 'success'),
  });
  const picked = s === 2 || s === 3 || s === 5 || s === 6 ? 0 : s === 4 ? 1 : -1;
  const chart = c.during(1, 6);
  const main = c.during(0, 6);

  const alt = strip(['The', 'sky', 'is', 'clear']);

  return (
    <>
      <SceneTitle sub="read everything so far, score every next token, pick one, repeat">One token at a time</SceneTitle>

      {/* the growing text */}
      <Label x={STRIP_X} y={STRIP_Y - 48} anchor="start" size="xs" tone="faint" show={main}>{s === 4 ? 'run 1' : 'text so far'}</Label>
      {main &&
        laid.map((k, i) => {
          const fresh = isNew && i === laid.length - 1;
          const gen = i >= promptLen;
          const end = k.t === '<end>';
          return (
            <Box
              key={`${s >= 6 ? 'q' : 'p'}-${i}-${k.t}`}
              x={k.cx}
              y={STRIP_Y}
              w={k.w}
              h={52}
              label={k.t}
              labelSize="sm"
              mono
              tone={end ? 'warning' : gen ? 'success' : 'ink'}
              fill={gen ? 'soft' : 'surface'}
              glow={fresh}
              glowTone={end ? 'warning' : 'success'}
              delay={fresh ? 1.3 : 0}
            />
          );
        })}

      {/* a second run that drew a different token */}
      <Label x={STRIP_X} y={290} anchor="start" size="xs" tone="faint" show={s === 4}>run 2</Label>
      {s === 4 &&
        alt.map((k, i) => (
          <Box key={`alt-${i}`} x={k.cx} y={330} w={k.w} h={52} label={k.t} labelSize="sm" mono tone={i === 3 ? 'info' : 'ink'} fill={i === 3 ? 'soft' : 'surface'} glow={i === 3} glowTone="info" delay={i === 3 ? 1.3 : 0} />
        ))}

      {/* the model */}
      <Box x={200} y={s === 4 ? 520 : 440} w={220} h={120} radius={16} label="LLM" tone="accent" fill="soft" glow={s === 0} show={main} />
      <Arrow from={[200, STRIP_Y + 30]} to={[200, s === 4 ? 455 : 375]} tone="faint" show={main && s !== 4} />
      <Arrow from={[315, s === 4 ? 520 : 440]} to={[CH.x - 10, s === 4 ? 520 : 440]} tone="faint" show={chart} />
      <Travel key={`read-${s}`} path={[[200, STRIP_Y + 30], [200, 375]]} label="all of it" tone="ink" show={s === 0 || s === 3 || s === 6} duration={0.8} absorb />

      {/* the probability distribution */}
      <BarChart key={`bars-${c.pick({ 1: 1, 3: 3, 4: 4, 5: 5, 6: 6 })}`} bars={bars} x={CH.x} y={s === 4 ? 420 : CH.y} w={CH.w} h={s === 4 ? 160 : CH.h} max={1} format={(v) => v.toFixed(2)} show={chart} />
      <Label x={CH.x + CH.w / 2} y={s === 4 ? 645 : 618} size="xs" tone="faint" show={chart}>top 4 of every possible token · illustrative</Label>

      {/* the pick travels up to the text */}
      {picked >= 0 && s !== 4 && (
        <Travel key={`pick-${s}`} path={[[barX(picked), CH.y + 20], [barX(picked), STRIP_Y + 70], [last.cx, STRIP_Y + 40]]} label={bars[picked]!.label} tone={s === 5 ? 'warning' : 'success'} duration={1.1} absorb />
      )}
      {s === 4 && <Travel key="pick-alt" path={[[barX(1), 420], [barX(1), 380], [alt[3]!.cx, 360]]} label="clear" tone="info" duration={1.1} absorb />}

      <Label x={500} y={680} size="sm" tone="muted" wrap={860} show={s === 2} delay={1.6}>the picked token is appended to the text</Label>
      <Label x={500} y={680} size="sm" tone="info" wrap={860} show={s === 4} delay={1.6}>a random pick: same prompt, different answer</Label>
      <Label x={500} y={680} size="sm" tone="warning" wrap={860} show={s === 5} delay={1.6}>the end token means stop</Label>
      <Label x={500} y={680} size="sm" tone="success" wrap={860} show={s === 6} delay={1.6}>predicting well needs knowledge: the fact is in the probabilities</Label>

      {/* summary */}
      <Box x={500} y={420} w={860} h={280} tone="accent" fill="soft" show={c.at(7)} />
      <Label x={500} y={335} size="md" weight={650} show={c.at(7)}>Predict, pick, append, repeat</Label>
      <Label x={500} y={440} size="sm" tone="muted" wrap={780} show={c.at(7)} delay={0.2}>
        Each step the LLM reads all the text so far, gives every possible next token a probability, picks one and appends it, until an end token.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'One token at a time',
  steps: [
    { caption: 'The prompt "The sky is" goes into an LLM. The text is split into **tokens**: small chunks, often a word, sometimes part of one. The model reads all of them.', duration: 10500 },
    { caption: 'Out comes a **probability distribution**: a number between 0 and 1 for every token the model knows, adding up to 1. Only the top four are shown.', duration: 11000 },
    { caption: 'One token is **picked**, here the most likely: `blue`. It is appended to the text. That is one full step of generation.', duration: 9500 },
    { caption: 'Now the whole text, "The sky is blue", goes back in and a new distribution comes out. `.` is picked and appended. The model re-reads everything each step.', duration: 11500 },
    {
      caption: 'Apps often pick by a **random draw** weighted by the probabilities. On another run `clear`, at 0.15, can win, and every later token follows from that choice.',
      checkpoint: {
        prompt: 'You run the same prompt "The sky is" again. Is the next token always `blue`?',
        options: ['Yes, the model is fixed so the output is fixed', 'Not necessarily: if the app draws at random, a less likely token can be picked'],
        answer: 1,
        explanation: 'The probabilities are the same every time, but a weighted random draw can land on `clear` (15% here). Always taking the top token would make it repeatable.',
      },
      duration: 11500,
    },
    { caption: 'When does it stop? When the pick is a special **end token**, a marker meaning "done", or when the app\'s length limit is reached. It never goes back to edit earlier tokens.', duration: 11000 },
    { caption: 'Is this just autocomplete? Same mechanism, vast scale. To give `Paris` 0.90 after "The capital of France is", the model must have learned the fact. Predicting well forces it to capture knowledge.', duration: 12500 },
    { caption: 'Interview answer: an LLM generates one token at a time. It reads all the text so far, gives every possible next token a probability, picks one, appends it and repeats until an end token.', duration: 11500 },
  ],
  Scene,
});

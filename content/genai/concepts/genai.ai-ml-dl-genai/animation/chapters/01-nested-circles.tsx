'use client';
import { Box, Label, SceneTitle, Travel, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson (one tone per ring):
 *   AI ink · ML info · deep learning warning · generative AI success
 *   the card that just landed glows in its ring's tone
 */

interface Ring {
  name: string;
  sub: string;
  tone: Tone;
  top: number;
  bottom: number;
  w: number;
}
const RINGS: readonly Ring[] = [
  { name: 'AI', sub: 'tasks that seem to need intelligence', tone: 'ink', top: 140, bottom: 730, w: 920 },
  { name: 'ML', sub: 'learns its rules from data', tone: 'info', top: 236, bottom: 716, w: 820 },
  { name: 'Deep learning', sub: 'many-layer neural networks', tone: 'warning', top: 332, bottom: 702, w: 720 },
  { name: 'Generative AI', sub: 'creates new content', tone: 'success', top: 428, bottom: 688, w: 620 },
];
const CX = 500;
const left = (r: Ring) => CX - r.w / 2;
const bandY = (r: Ring) => r.top + 48;

interface Card {
  text: string;
  ring: number;
  y: number;
}
const CARDS: readonly Card[] = [
  { text: 'chess program, hand-written rules', ring: 0, y: bandY(RINGS[0]!) },
  { text: 'spam filter learned from labels', ring: 1, y: bandY(RINGS[1]!) },
  { text: 'photo tagger: pixels → "cat"', ring: 2, y: bandY(RINGS[2]!) },
  { text: 'assistant writes a new email', ring: 3, y: 590 },
];
const CARD_X = 690;
const CARD_W = 380;
const appearAt = [0, 1, 3, 4]; // step at which each card lands
const ringAt = [0, 1, 2, 4]; // step at which each ring appears

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const chain = s === 5;
  const summary = c.at(6);

  return (
    <>
      <SceneTitle sub="each circle is a smaller part of the one around it">AI vs ML vs DL vs GenAI</SceneTitle>

      {!summary &&
        RINGS.map((r, i) => (
          <Box
            key={r.name}
            x={CX}
            y={(r.top + r.bottom) / 2}
            w={r.w}
            h={r.bottom - r.top}
            radius={44}
            tone={r.tone}
            fill="soft"
            strokeWidth={chain ? 'bold' : 'base'}
            show={c.at(ringAt[i]!)}
            delay={0.1}
          />
        ))}
      {!summary &&
        RINGS.map((r, i) => (
          <Label key={r.name} x={left(r) + 30} y={r.top + 30} anchor="start" size="sm" weight={650} tone={r.tone} show={c.at(ringAt[i]!)} delay={0.3}>
            {r.name}
          </Label>
        ))}
      {!summary &&
        RINGS.map((r, i) => (
          <Label key={r.name} x={left(r) + 30} y={r.top + 62} anchor="start" size="xs" tone="muted" show={c.at(ringAt[i]!) && !chain} delay={0.4}>
            {r.sub}
          </Label>
        ))}

      {/* task cards fall into their ring */}
      {!summary &&
        CARDS.map((k, i) => {
          const landing = s === appearAt[i];
          const tone = RINGS[k.ring]!.tone;
          return (
            <Box
              key={k.text}
              x={CARD_X}
              y={k.y}
              w={CARD_W}
              h={50}
              label={k.text}
              labelSize="xs"
              tone={tone}
              glow={landing}
              glowTone={tone}
              show={c.at(appearAt[i]!)}
              delay={landing ? 1.1 : 0}
            />
          );
        })}
      {CARDS.map((k, i) => (
        <Travel key={`t-${i}-${s}`} path={[[960, 110], [CARD_X + 120, k.y]]} label="task" tone={RINGS[k.ring]!.tone} show={s === appearAt[i]} duration={1} absorb />
      ))}
      <Label x={CARD_X} y={650} size="xs" tone="success" show={s === 4} delay={1.5}>large language models live here</Label>

      {/* inner implies outer */}
      <Label x={CX} y={520} size="md" weight={650} tone="success" show={chain} delay={0.2}>GenAI ⊂ DL ⊂ ML ⊂ AI</Label>

      {/* summary */}
      <Box x={500} y={420} w={860} h={300} tone="accent" fill="soft" show={summary} />
      <Label x={500} y={330} size="md" weight={650} wrap={780} show={summary}>Four nested circles</Label>
      <Label x={500} y={440} size="sm" tone="muted" wrap={760} show={summary} delay={0.2}>
        AI: any technique for tasks that seem to need intelligence. ML: learns rules from data. Deep learning: ML with many-layer neural networks. Generative AI: deep learning that creates new content.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Four nested circles',
  steps: [
    { caption: 'The widest circle is **AI** (artificial intelligence): any technique that makes a computer do a task that seems to need intelligence. A chess program that follows rules a person wrote by hand counts as AI.', duration: 12500 },
    { caption: 'Inside it sits **ML** (machine learning): AI that learns its rules from data instead of being told them. A spam filter trained on emails labelled spam or not spam lands here.', duration: 11500 },
    { caption: 'Inside ML sits **deep learning**: machine learning with neural networks that have many layers. These networks learn useful features straight from raw pixels, sound or text.', duration: 11000 },
    {
      caption: 'The photo tagger uses a deep network, so it belongs in deep learning. But its output is a label, not new content, so it stops short of the innermost circle.',
      checkpoint: {
        prompt: 'A deep neural network looks at a photo and outputs the label "cat". Which is the smallest circle it belongs to?',
        options: ['AI only', 'Machine learning', 'Deep learning', 'Generative AI'],
        answer: 2,
        explanation: 'It learns from data with a many-layer network (deep learning), but it only predicts a label, so it is not generative.',
      },
      duration: 11500,
    },
    { caption: 'The innermost circle is **generative AI**: deep-learning models that create new content. An assistant that writes a brand-new email lands here, and so do large language models.', duration: 11000 },
    { caption: 'Read the circles one way only. Every generative AI system is also deep learning, ML and AI. The reverse does not hold: plenty of deep learning, and most ML, is not generative.', duration: 11500 },
    { caption: 'Interview answer: they are nested. AI is the broad goal, even with hand-written rules. ML learns rules from data. Deep learning is ML with many-layer neural networks. Generative AI is deep learning that creates new content.', duration: 12500 },
  ],
  Scene,
});

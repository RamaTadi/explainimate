'use client';
import { Arrow, Box, Dim, Label, Place, SceneTitle, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   partial sentences ink · greedy's path warning · kept in the beam accent
 *   pruned (dropped) danger · the winning sentence success
 * Probabilities are illustrative; sentence scores are their products (computed below).
 */

interface N {
  id: string;
  word: string;
  parent?: string;
  p: number; // probability of this token given its parent
  x: number;
  y: number;
}
const NODES: N[] = [
  { id: 'The', word: 'The', p: 1, x: 110, y: 400 },
  { id: 'cat', word: 'cat', parent: 'The', p: 0.5, x: 400, y: 250 },
  { id: 'dog', word: 'dog', parent: 'The', p: 0.4, x: 400, y: 450 },
  { id: 'car', word: 'car', parent: 'The', p: 0.1, x: 400, y: 620 },
  { id: 'cat-is', word: 'is', parent: 'cat', p: 0.4, x: 640, y: 175 },
  { id: 'cat-sat', word: 'sat', parent: 'cat', p: 0.3, x: 640, y: 250 },
  { id: 'cat-ran', word: 'ran', parent: 'cat', p: 0.3, x: 640, y: 325 },
  { id: 'dog-barked', word: 'barked', parent: 'dog', p: 0.9, x: 640, y: 430 },
  { id: 'dog-sat', word: 'sat', parent: 'dog', p: 0.1, x: 640, y: 505 },
];
const byId = Object.fromEntries(NODES.map((n) => [n.id, n]));
const score = (id: string): number => {
  const n = byId[id]!;
  return n.parent ? n.p * score(n.parent) : 1;
};
const W = 120;
const H = 50;
const LEVEL2 = NODES.filter((n) => n.x === 640);

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const final = s === 7;
  const treePart = s <= 5;
  const greedyPath = s === 1 ? ['cat', 'cat-is'] : [];
  const kept = c.pick<string[]>({ 0: [], 2: ['cat', 'dog'], 4: ['dog-barked', 'cat-is'], 5: ['dog', 'dog-barked'] });
  const pruned = c.pick<string[]>({ 0: [], 2: ['car'], 4: ['car', 'cat-sat', 'cat-ran', 'dog-sat'], 5: ['car', 'cat-sat', 'cat-ran', 'dog-sat'] });
  const visible = (n: N) => n.x < 640 || (s === 1 && n.parent === 'cat') || s >= 3;
  const toneOf = (id: string): Tone =>
    s === 5 && kept.includes(id) ? 'success' : greedyPath.includes(id) ? 'warning' : pruned.includes(id) ? 'danger' : kept.includes(id) ? 'accent' : 'ink';

  return (
    <>
      <SceneTitle sub="keep the k best partial sentences at every step">Beam search</SceneTitle>

      <Dim when={final || s === 6} to={0.06}>
        <Place show={treePart}>
          {NODES.filter((n) => n.parent && visible(n)).map((n) => {
            const p = byId[n.parent!]!;
            return (
              <Arrow key={`e${n.id}`} from={[p.x + W / 2, p.y]} to={[n.x - W / 2, n.y]} tone={toneOf(n.id) === 'ink' ? 'muted' : toneOf(n.id)} dashed={pruned.includes(n.id)} label={n.p.toFixed(1)} labelSize="xs" labelOffset={16} />
            );
          })}
          {NODES.filter(visible).map((n) => (
            <Box key={n.id} x={n.x} y={n.y} w={W} h={H} label={n.word} labelSize="sm" mono tone={toneOf(n.id)} fill={pruned.includes(n.id) ? 'none' : 'soft'} dashed={pruned.includes(n.id)} glow={(s === 5 && n.id === 'dog-barked') || (s === 2 && kept.includes(n.id))} glowTone={s === 5 ? 'success' : 'accent'} opacity={pruned.includes(n.id) ? 0.45 : 1} />
          ))}
        </Place>

        {/* greedy's sentence score */}
        <Label x={720} y={175} anchor="start" size="sm" tone="warning" weight={650} show={s === 1} delay={0.6}>
          0.5 × 0.4 = 0.20
        </Label>
        <Label x={140} y={620} size="sm" tone="warning" wrap={220} show={s === 1} delay={1}>
          greedy: best word at each step
        </Label>

        {/* beam width */}
        <Label x={140} y={250} size="sm" tone="accent" weight={650} wrap={220} show={s >= 2 && s <= 4}>
          beam width k = 2
        </Label>
        <Label x={400} y={680} size="sm" tone="danger" show={s === 2} delay={0.6}>
          dropped
        </Label>

        {/* scores of every two-word extension */}
        {LEVEL2.map((n, i) => (
          <Label key={`sc${n.id}`} x={720} y={n.y} anchor="start" size="xs" mono tone={toneOf(n.id) === 'ink' ? 'muted' : toneOf(n.id)} show={s >= 3 && s <= 5} delay={s === 3 ? 0.3 + i * 0.25 : 0}>
            {`${byId[n.parent!]!.p} × ${n.p} = ${score(n.id).toFixed(2)}`}
          </Label>
        ))}
        <Label x={760} y={600} size="sm" tone="success" weight={650} wrap={400} show={s === 5} delay={0.5}>
          “The dog barked”: 0.36 beats greedy’s 0.20
        </Label>
      </Dim>

      {/* why chat rarely uses it */}
      {[
        { t: 'cost', d: 'about k times the work at every step' },
        { t: 'bland', d: 'the most probable text is often generic' },
        { t: 'no variety', d: 'same answer every time' },
      ].map((k, i) => (
        <Place key={k.t} show={s === 6} delay={i * 0.3} from="up">
          <Box x={200 + i * 300} y={390} w={270} h={200} tone="danger" fill="surface" />
          <Label x={200 + i * 300} y={330} size="md" weight={650} tone="danger">
            {k.t}
          </Label>
          <Label x={200 + i * 300} y={410} size="sm" wrap={240}>
            {k.d}
          </Label>
        </Place>
      ))}
      <Label x={500} y={570} size="sm" tone="success" wrap={860} show={s === 6} delay={1}>
        good fit: one best output, such as translation or speech-to-text
      </Label>

      <Place show={final} delay={0.3}>
        <Box x={500} y={420} w={860} h={250} tone="ink" fill="surface" />
        <Label x={100} y={340} anchor="start" size="sm" weight={650}>
          Beam search, width k:
        </Label>
        <Label x={100} y={395} anchor="start" size="sm" tone="accent">
          extend every kept sentence, score the whole sentence
        </Label>
        <Label x={100} y={450} anchor="start" size="sm" tone="danger">
          keep the top k, drop the rest, repeat
        </Label>
        <Label x={100} y={505} anchor="start" size="sm" tone="success">
          beats greedy on whole-sentence probability; chat samples
        </Label>
      </Place>
    </>
  );
}

export default defineChapter({
  title: 'Keep the best k sentences',
  steps: [
    { caption: 'The sentence so far is “The”. The model gives the next token a probability: “cat” 0.5, “dog” 0.4, “car” 0.1 (illustrative numbers).', duration: 8500 },
    { caption: '**Greedy decoding** takes “cat”, then the best word after it, “is”. The score of a whole sentence is the **product** of its token probabilities: 0.5 × 0.4 = 0.20.', duration: 10500 },
    { caption: '**Beam search** keeps several partial sentences instead of one. With **beam width k = 2**, it keeps the best two, “The cat” and “The dog”, and drops “The car”.', duration: 10000 },
    { caption: 'Next it extends **every** kept sentence by its likely next tokens and scores each whole sentence. “dog” was only second best, but “barked” after it has probability 0.9.', duration: 10500 },
    {
      caption: 'Keep the top 2 again: “The dog barked” at 0.36 and “The cat is” at 0.20. The other three are dropped.',
      checkpoint: {
        prompt: 'Five two-word extensions are scored: 0.20, 0.15, 0.15, 0.36 and 0.04. With k = 2, which two survive?',
        options: ['“The cat is” and “The cat sat”', '“The dog barked” and “The cat is”', 'Only the children of “cat”'],
        answer: 1,
        explanation: 'Beam search ranks whole-sentence scores, not single words: 0.36 (dog barked) and 0.20 (cat is) are the top two.',
      },
      duration: 9500,
    },
    { caption: 'The best finished sentence is “The dog barked” at 0.36, more probable than greedy’s “The cat is” at 0.20. Greedy never looked past “cat”; beam search kept “dog” alive.', duration: 10500 },
    { caption: 'So why do chat models rarely use it? It costs about **k times** the work, the most probable text is often **generic** and repetitive, and it gives the **same** answer every time. It shines on translation and speech-to-text.', duration: 12000 },
    { caption: 'Interview answer: beam search keeps the k most probable partial sentences, extends them, and keeps the top k again. It beats greedy on whole-sentence probability, but chat uses sampling because beam search is costlier and blander.', duration: 11500 },
  ],
  Scene,
});

'use client';
import { Arrow, Box, CodeBlock, Label, SceneTitle, defineChapter, useLessonClock, type Point, type Tone } from '@/lesson';

/*
 * Role tones: words reached in this step accent · reached earlier info · shortest ladder success · not reached yet muted
 */

const SEARCH = 'def word_ladder(start, end, words):\n    parent = {start: None}\n    queue = deque([start])\n    while queue:\n        word = queue.popleft()\n        for nxt in words:\n            if nxt not in parent and near(word, nxt):\n                parent[nxt] = word\n                queue.append(nxt)';
const BACK = '    # the search is done: rebuild the ladder\n    if end not in parent:\n        return []\n    path = [end]\n    while path[-1] != start:\n        path.append(parent[path[-1]])\n    return path[::-1]';
const POS: Record<string, Point> = { cold: [105, 575], cord: [295, 575], card: [495, 490], word: [495, 575], corn: [495, 660], ward: [700, 520], wood: [700, 635], warm: [895, 520] };
/** Number of changes from the start word. */
const LEVEL: Record<string, number> = { cold: 0, cord: 1, card: 2, corn: 2, word: 2, ward: 3, wood: 3, warm: 4 };
const EDGES: [string, string][] = [['cold', 'cord'], ['cord', 'card'], ['cord', 'word'], ['cord', 'corn'], ['card', 'ward'], ['word', 'ward'], ['word', 'wood'], ['ward', 'warm']];
const PARENT: Record<string, string> = { cord: 'cold', card: 'cord', corn: 'cord', word: 'cord', ward: 'card', wood: 'word', warm: 'ward' };
const LADDER = ['cold', 'cord', 'card', 'ward', 'warm'];
const W = 108;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const reached = c.pick({ 0: -1, 2: 0, 3: 1, 4: 2, 5: 3, 6: 4 });
  const searching = c.during(2, 6);
  const done = s >= 7;
  const fresh = (w: string) => searching && LEVEL[w] === reached;

  return (
    <>
      <SceneTitle sub="change one letter at a time, use only words from the list">Shortest word ladder</SceneTitle>
      <CodeBlock x={40} y={125} w={850} lineH={29} code={SEARCH} focus highlight={c.pick<number[]>({ 0: [], 1: [7], 2: [2, 3], 3: [5, 6, 7, 8, 9], 6: [7, 8] })} show={s < 7} />
      <CodeBlock x={40} y={125} w={850} lineH={34} code={BACK} focus highlight={c.pick<number[]>({ 0: [], 7: [4, 5, 6, 7], 8: [] })} highlightTone="success" show={done} />

      {EDGES.map(([a, b]) => {
        const p = POS[a]!;
        const q = POS[b]!;
        const used = PARENT[b] === a && LEVEL[b]! <= reached;
        const ladder = done && LADDER.includes(a) && LADDER.includes(b);
        const tone: Tone = ladder ? 'success' : used ? (fresh(b) ? 'accent' : 'info') : 'faint';
        const i = LADDER.indexOf(a);
        return (
          <g key={a + b}>
            <Arrow from={[p[0] + W / 2, p[1]]} to={[q[0] - W / 2, q[1]]} trim={[4, 6]} head="none" tone="faint" width="hair" show={s >= 1} delay={s === 1 ? 0.4 : 0} />
            {used && !ladder && <Arrow key={tone === 'accent' ? 'new' : 'old'} from={[p[0] + W / 2, p[1]]} to={[q[0] - W / 2, q[1]]} trim={[4, 6]} tone={tone} width="bold" delay={fresh(b) ? 0.6 : 0} />}
            {ladder && <Arrow from={[p[0] + W / 2, p[1]]} to={[q[0] - W / 2, q[1]]} trim={[4, 6]} tone="success" width="bold" delay={s === 7 ? 0.4 + (3 - i) * 0.6 : 0} />}
          </g>
        );
      })}
      {Object.entries(POS).map(([w, [x, y]]) => {
        const on = LEVEL[w]! <= reached;
        const good = done && LADDER.includes(w);
        const tone: Tone = good ? 'success' : fresh(w) ? 'accent' : 'info';
        const end = s < 2 && (w === 'cold' || w === 'warm');
        return (
          <g key={w}>
            <Box x={x} y={y} w={W} h={52} label={w} labelSize="sm" mono tone={end ? 'success' : 'muted'} />
            {good && s === 7 && <Box x={x} y={y} w={W} h={52} label={w} labelSize="sm" mono tone="info" fill="soft" from="none" />}
            <Box key={good ? 'g' : 'r'} x={x} y={y} w={W} h={52} label={w} labelSize="sm" mono tone={tone} fill="soft" show={on} delay={fresh(w) ? (s === 2 ? 0.3 : 1.2) : s === 7 && good ? (4 - LADDER.indexOf(w)) * 0.6 : 0} />
          </g>
        );
      })}
      <Label x={105} y={625} size="sm" tone="success" show={s < 2}>start</Label>
      <Label x={895} y={570} size="sm" tone="success" show={s < 2}>end</Label>

      <Label key={`q${s}`} x={50} y={450} anchor="start" size="sm" mono tone="accent" show={c.during(2, 6)} delay={s === 2 ? 0.5 : 1.7}>
        {`queue: ${c.pick({ 2: 'cold', 3: 'cord', 4: 'card corn word', 5: 'ward wood', 6: 'warm' })}`}
      </Label>
      <Label key={`n${s}`} x={50} y={722} anchor="start" size="sm" weight={650} tone={done ? 'success' : 'muted'} show={s >= 1} delay={c.during(3, 6) ? 1.7 : 0.8}>
        {c.pick({ 1: 'a line joins two words that differ in exactly one letter', 2: 'parent[cold] = None: nothing comes before it', 3: '1 change: cord, reached from cold', 4: '2 changes: card, corn and word, reached from cord', 5: '3 changes: ward from card, wood from word', 6: '4 changes: warm, reached from ward', 7: 'parent: warm → ward → card → cord → cold, then reverse', 8: 'big list: try 26 letters per position, look up in a set', 9: 'cold → cord → card → ward → warm' })}
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Find the shortest word ladder between two words',
  steps: [
    { caption: 'Turn "cold" into "warm", changing **one letter at a time**. Every word on the way must be in the list. What is the shortest sequence?', duration: 8000 },
    { caption: 'Draw it as a map. Each word is a place, and a line joins two words that are **one letter apart**. Now we need the shortest path from cold to warm.', duration: 9000 },
    { caption: 'Every move costs the same, so use **breadth-first search**: nearest words first. The `queue` holds words to look at, and `parent` remembers where each word was reached from.', duration: 10500 },
    { caption: 'Take "cold" from the queue. Only "cord" is one letter away, so its parent is "cold", and it joins the queue.', duration: 8000 },
    { caption: '"cord" has three neighbours not seen before: "card", "corn" and "word". All three are 2 changes from the start.', duration: 8000 },
    { caption: '"card" reaches "ward". "corn" reaches nothing new. "word" touches "ward" too, but "ward" already has a parent, so "word" only adds "wood".', duration: 10500 },
    {
      caption: '"ward" reaches "warm", the end word, after **4 changes**.',
      duration: 6500,
      checkpoint: {
        prompt: 'The next word in the queue is "ward". Which new word does it reach?',
        options: ['word', 'warm', 'wood'],
        answer: 1,
        explanation: 'ward → warm changes only the last letter. "word" is also one letter away, but it was reached before.',
      },
    },
    { caption: 'To get the ladder, start at "warm" and follow `parent` **back** to "cold". Then reverse the list.', duration: 8500 },
    { caption: 'Comparing each word with the whole list gets slow when the list is large. Then change each letter to all 26 letters, and look up the results in a **set** of words.', duration: 10000 },
    { caption: 'In the interview: words are places, one-letter changes are roads. **Breadth-first search** finds the fewest changes, and `parent` rebuilds the path.', duration: 9000 },
  ],
  Scene,
});

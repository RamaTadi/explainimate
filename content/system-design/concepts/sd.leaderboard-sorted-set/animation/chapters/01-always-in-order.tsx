'use client';
import { Box, CodeBlock, Counter, Label, SceneTitle, defineChapter, useLessonClock } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   members of the sorted set info · the member being changed or asked about accent
 *   the naive table scan danger · results returned success
 * Players and scores are illustrative; the command results are what Redis returns for them.
 */

const ROW_X = 830;
const ROW_Y0 = 220;
const ROW_GAP = 82;
type P = { id: string; score: number };
const BEFORE: P[] = [{ id: 'ana', score: 120 }, { id: 'bo', score: 95 }, { id: 'cy', score: 80 }, { id: 'di', score: 60 }, { id: 'ed', score: 40 }];
const AFTER: P[] = [{ id: 'bo', score: 125 }, { id: 'ana', score: 120 }, { id: 'cy', score: 80 }, { id: 'di', score: 60 }, { id: 'ed', score: 40 }];

const CODE = [
  'r.zadd("board", {"ana": 120, ...})',
  'r.zincrby("board", 30, "bo")',
  'r.zrevrange("board", 0, 2, withscores=True)',
  'r.zrevrank("board", "cy")   # 2, so 3rd',
].join('\n');

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const set = s >= 1 && s <= 5;
  const order = s >= 2 ? AFTER : BEFORE;
  const line = c.pick<number[]>({ 0: [], 1: [1], 2: [2], 3: [3], 4: [4], 5: [] });

  return (
    <>
      <SceneTitle sub="kept ordered by score on every write">Leaderboards with sorted sets</SceneTitle>

      {/* step 0: the naive table queries */}
      <CodeBlock
        x={60}
        y={200}
        w={880}
        lang="sql"
        lineNumbers={false}
        code={'SELECT name, score FROM scores\nORDER BY score DESC LIMIT 10;\n\nSELECT COUNT(*) FROM scores WHERE score > 80;'}
        highlight={[4]}
        highlightTone="danger"
        show={s === 0}
      />
      <Label x={500} y={500} size="sm" tone="danger" wrap={800} show={s === 0} delay={0.8}>
        Your rank = count everyone above you: work grows with every player, on every request.
      </Label>

      {/* steps 1-5: the sorted set */}
      <CodeBlock x={30} y={200} w={600} size="xs" lineH={46} code={CODE} highlight={line} reveal={c.pick({ 1: 1, 2: 2, 3: 3, 4: 4 })} show={set} />
      <Label x={ROW_X} y={170} size="sm" tone="info" show={set}>
        sorted set "board"
      </Label>
      {order.map((p, i) => {
        const hot = (s === 2 && p.id === 'bo') || (s === 4 && p.id === 'cy');
        const top = s === 3 && i < 3;
        return (
          <Box
            key={p.id}
            x={ROW_X}
            y={ROW_Y0 + 30 + i * ROW_GAP}
            w={220}
            h={62}
            label={`${p.id}  ${p.score}`}
            mono
            tone={hot ? 'accent' : top ? 'success' : 'info'}
            fill="soft"
            glow={hot}
            show={set}
            delay={s === 1 ? i * 0.12 : 0}
          />
        );
      })}
      {order.map((_, i) => (
        <Label key={`rk${i}`} x={ROW_X - 155} y={ROW_Y0 + 30 + i * ROW_GAP} size="sm" mono tone={s === 4 && i === 2 ? 'accent' : 'faint'} show={set}>
          {`#${i + 1}`}
        </Label>
      ))}
      <Label x={300} y={460} size="sm" tone="accent" wrap={500} show={s === 2} delay={1}>
        bo: 95 → 125. Only bo moves, in about log n steps.
      </Label>
      <Label x={300} y={460} size="sm" tone="success" wrap={500} show={s === 3} delay={0.6}>
        Already in order: read the first 3.
      </Label>
      <Label x={300} y={520} size="sm" mono tone="success" show={s === 3} delay={1}>
        bo 125 · ana 120 · cy 80
      </Label>
      <Label x={300} y={470} size="sm" tone="accent" wrap={500} show={s === 4} delay={1}>
        zrevrank returns 2: cy is 3rd, found without counting everyone above.
      </Label>
      <Counter x={300} y={520} value={s === 5 ? 20 : 0} size="xl" tone="accent" label="steps for 1,000,000 players (log₂ n ≈ 20)" show={s === 5} />

      <Label x={500} y={390} size="md" wrap={840} show={s === 6} delay={0.2}>
        Keep scores in a database as the source of truth, and the sorted set in memory as a fast copy you can rebuild.
      </Label>
      <Label x={500} y={390} size="md" wrap={840} show={s === 7} delay={0.2}>
        A sorted set keeps members ordered by score on every write, so updates, top N and a player's rank each take about log n steps.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Always in order',
  steps: [
    { caption: 'A leaderboard must update scores, show the top 10 and tell each player their rank, for millions of players. Asking a table works for the top 10 with an index, but a rank means **counting everyone above you**, and that grows with every player.', duration: 12500 },
    { caption: 'An in-memory key-value store such as Redis offers a **sorted set**: unique members, each with a numeric score, kept in score order at all times. `zadd` adds members with their scores.', duration: 11000 },
    {
      caption: 'Bo scores 30 points: `zincrby` raises 95 to 125. The store finds bo\'s new place in about **log n** steps, where n is the number of members, and moves only bo. Nothing else is re-sorted.',
      duration: 12000,
      checkpoint: {
        prompt: 'Bo goes from 95 to 125 while Ana has 120. Where is Bo after the update?',
        options: ['Still 2nd until the board is re-sorted', '1st, right away'],
        answer: 1,
        explanation: 'A sorted set places a member in order as part of the write itself, so the board is never stale.',
      },
    },
    { caption: 'Top N: `zrevrange` with 0 to 2 reads the three highest. The members are already in order, so the store simply reads the first three. No sorting at request time.', duration: 10000 },
    { caption: 'Rank: `zrevrank` returns 2 for cy, counting from 0, so cy is 3rd. The store knows how many members are ahead without counting them one by one, again in about log n steps.', duration: 11000 },
    { caption: 'What does log n mean in practice? Each step halves what is left to search, so a million players need only about 20 steps per update, top-N read or rank lookup.', duration: 10000 },
    { caption: 'The sorted set lives in memory: fast, but lost if the machine dies. So keep scores in a database as the **source of truth** and treat the sorted set as a fast copy that can be rebuilt from it.', duration: 10500 },
    { caption: 'The interview answer: a leaderboard is a sorted set. Members stay ordered by score on every write, so updating a score, reading the top N and finding a rank each take about log n steps.', duration: 10000 },
  ],
  Scene,
});

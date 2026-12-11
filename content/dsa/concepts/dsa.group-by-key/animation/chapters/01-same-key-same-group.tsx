'use client';
import { Box, CodeBlock, Label, SceneTitle, Travel, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   words ink · the word being processed accent · its computed key info (in flight)
 *   group keys in the map info · words placed in a group success · cost notes muted
 */

const WORDS = ['eat', 'tea', 'tan', 'ate', 'nat', 'bat'];
const KEYS = ['aet', 'aet', 'ant', 'aet', 'ant', 'abt'];
const GROUP_KEYS = ['aet', 'ant', 'abt'];
const WX = 110;
const wy = (i: number) => 195 + i * 74;
const KX = 672;
const gy = (g: number) => 250 + g * 150;
const mx = (j: number) => 768 + j * 82;
const CODE = 'from collections import defaultdict\ngroups = defaultdict(list)\nfor w in words:\n    key = "".join(sorted(w))\n    groups[key].append(w)\nprint(list(groups.values()))';

// How many words have been placed after each step.
const PLACED: Record<number, number> = { 0: 0, 1: 0, 2: 1, 3: 2, 4: 3, 5: 4, 6: 6 };
// Words processed during each step (their travel happens in that step).
const ACTIVE: Record<number, number[]> = { 1: [0], 2: [1], 3: [2], 4: [3], 5: [4, 5] };

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const placed = c.pick(PLACED);
  const active = ACTIVE[s] ?? [];
  const codeView = s >= 6;
  const shown = new Set(Array.from({ length: placed }, (_, i) => i));

  // members per group in order of arrival
  const members = (g: number, upto: number) => WORDS.map((w, i) => ({ w, i })).filter(({ i }) => i < upto && KEYS[i] === GROUP_KEYS[g]);
  const groupVisible = (g: number) => KEYS.slice(0, Math.max(placed, ...active.map((i) => i + 1))).includes(GROUP_KEYS[g]!);

  return (
    <>
      <SceneTitle sub="equal keys exactly when items belong together">Group by a canonical key</SceneTitle>

      {/* the input words */}
      {!codeView &&
        WORDS.map((w, i) => {
          const tone: Tone = active.includes(i) ? 'accent' : shown.has(i) ? 'faint' : 'ink';
          return <Box key={w} x={WX} y={wy(i)} w={110} h={54} label={w} mono tone={tone} />;
        })}
      {!codeView &&
        active.map((i, k) => (
          <g key={`k${s}${i}`}>
            <Label x={190} y={wy(i)} anchor="start" size="sm" mono tone="info" delay={0.3 + k * 0.9}>{`sorted → '${KEYS[i]}'`}</Label>
            <Travel path={[[420, wy(i)], [520, wy(i)], [520, gy(GROUP_KEYS.indexOf(KEYS[i]!))], [KX - 60, gy(GROUP_KEYS.indexOf(KEYS[i]!))]]} label={KEYS[i]} tone="info" delay={0.8 + k * 0.9} duration={1.2} absorb />
          </g>
        ))}
      <CodeBlock x={30} y={140} w={575} code={CODE} lineH={40} highlight={s === 6 ? [4, 5] : []} focus show={codeView} />

      {/* the map: key -> list */}
      <Label x={KX - 50} y={160} anchor="start" size="sm" mono tone="muted" show={s >= 1}>groups</Label>
      {GROUP_KEYS.map((k, g) => (
        <g key={k}>
          <Box x={KX} y={gy(g)} w={100} h={54} label={`'${k}'`} labelSize="sm" mono tone="info" show={groupVisible(g) || codeView} delay={1.6} />
          {members(g, codeView ? 6 : placed).map(({ w }, j) => (
            <Box key={w} x={mx(j)} y={gy(g)} w={76} h={54} label={w} labelSize="sm" mono tone="success" />
          ))}
          {active
            .filter((i) => KEYS[i] === k)
            .map((i) => (
              <Box key={`new${i}`} x={mx(members(g, placed).length + active.filter((a) => a < i && KEYS[a] === k).length)} y={gy(g)} w={76} h={54} label={WORDS[i]} labelSize="sm" mono tone="success" glow glowTone="success" delay={2.1 + active.indexOf(i) * 0.9} />
            ))}
        </g>
      ))}

      {/* cost */}
      <Label x={40} y={470} anchor="start" size="sm" tone="muted" wrap={580} show={s === 7}>sort each word: O(n · k log k)</Label>
      <Label x={40} y={540} anchor="start" size="sm" tone="muted" wrap={580} show={s === 7} delay={0.5}>26-count tuple key: O(n · k)</Label>
      <Label x={40} y={610} anchor="start" size="sm" tone="muted" wrap={580} show={s === 7} delay={1}>tuple, not list: keys must be hashable</Label>
      <Label x={40} y={470} anchor="start" size="sm" tone="info" wrap={580} show={s >= 8}>key equal exactly within a group</Label>
      <Label x={40} y={540} anchor="start" size="sm" tone="success" wrap={580} show={s >= 8}>one pass with a map of key → list</Label>
    </>
  );
}

export default defineChapter({
  title: 'Same key, same group',
  steps: [
    { caption: 'Group these words into **anagrams**: words that use the same letters the same number of times, in any order. "eat", "tea" and "ate" belong together.', duration: 8500 },
    { caption: 'Give every word a **canonical key** that throws the order away: sort its letters. "eat" becomes `\'aet\'`, and the map files "eat" in a new list under that key.', duration: 9500 },
    { caption: '"tea" sorts to `\'aet\'` too, so it lands in the same list as "eat". The map does the matching: equal keys, same bucket.', duration: 8500 },
    { caption: '"tan" sorts to `\'ant\'`, a key the map has not seen, so it starts a second group.', duration: 7000 },
    {
      caption: '"ate" sorts to `\'aet\'` and joins "eat" and "tea". Letter order never mattered, only which letters.',
      checkpoint: {
        prompt: 'The map has groups for \'aet\' and \'ant\'. Where does "ate" go?',
        options: ["Into the 'aet' group", 'Into a new group of its own', "Into the 'ant' group"],
        answer: 0,
        explanation: 'Sorting "ate" gives a, e, t: the key \'aet\'. Any arrangement of those three letters sorts to the same key.',
      },
      duration: 7500,
    },
    { caption: '"nat" sorts to `\'ant\'` and joins "tan"; "bat" sorts to `\'abt\'` and starts a third group. One pass, and the groups are done.', duration: 9000 },
    { caption: 'In Python: `defaultdict(list)` makes an empty list for each new key, the sorted letters are the key, and the map\'s values are the answer: `[[eat, tea, ate], [tan, nat], [bat]]`.', duration: 10000 },
    { caption: 'Cost: sorting each of n words of up to k letters gives **O(n · k log k)**. A tuple of 26 letter counts is also a valid key and avoids sorting: O(n · k). It must be a tuple, because map keys must be hashable.', duration: 11500 },
    { caption: 'Interview answer: map each item to a key that is equal exactly when items belong together, then append it to a hash map of key to list. For anagrams the key is the sorted letters or a 26-count tuple.', duration: 10000 },
  ],
  Scene,
});

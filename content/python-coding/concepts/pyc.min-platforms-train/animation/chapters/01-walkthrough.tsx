'use client';
import { CodeBlock, Label, SceneTitle, Table, Timeline, defineChapter, useLessonClock, type Lane, type Tone } from '@/lesson';

/*
 * Role tones: the arriving train accent · trains in the station info · the peak / answer success · the other tie rule danger
 */

const CODE = 'def min_platforms(arr, dep):\n    arr, dep = sorted(arr), sorted(dep)\n    here = best = j = 0\n    for a in arr:\n        while dep[j] < a:\n            here -= 1\n            j += 1\n        here += 1\n        best = max(best, here)\n    return best';
/** Name, minutes after 9:00 of arrival and departure, platform. */
const TRAINS: [string, number, number, number][] = [['A', 0, 20, 1], ['B', 10, 50, 2], ['C', 20, 45, 3], ['D', 55, 80, 1], ['E', 60, 75, 2]];
const clock = (m: number) => `${String(9 + Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;
const ARR = TRAINS.map((t) => t[1]);
const DEP = TRAINS.map((t) => t[2]);
const DEP_SORTED = [...DEP].sort((a, b) => a - b);
const TX = 700;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const sorted = s >= 1;
  const running = c.during(2, 7);
  /** Index of the arrival being handled. */
  const k = c.pick({ 0: -1, 2: 0, 3: 1, 4: 2, 5: 3, 7: 4, 8: -1 });
  /** Departures already passed. */
  const gone = c.pick({ 0: 0, 5: 3, 8: 0 });
  const here = c.pick({ 0: 0, 2: 1, 3: 2, 4: 3, 5: 0, 6: 1, 7: 2 });
  const best = c.pick({ 0: 0, 2: 1, 3: 2, 4: 3 });
  const now = c.pick({ 0: 80, 2: 2, 3: 12, 4: 21, 5: 54.5, 6: 57, 7: 62, 8: 80 });
  const arrTone: Record<number, Tone> = {};
  const peak = s === 4;
  if (running) arrTone[k] = 'accent';

  const early: Lane[] = TRAINS.map((t) => ({ id: t[0], label: `train ${t[0]}`, segments: [{ start: t[1], end: t[2], tone: 'info' as Tone }] }));
  const platforms: Lane[] = [1, 2, 3].map((p) => ({
    id: `p${p}`,
    label: `platform ${p}`,
    segments: TRAINS.filter((t) => t[3] === p).map((t) => ({ start: t[1], end: t[2], label: t[0], tone: 'info' as Tone })),
  }));

  return (
    <>
      <SceneTitle sub="how many trains stand in the station at once?">Minimum number of platforms</SceneTitle>
      <CodeBlock x={40} y={125} w={625} lineH={33} code={CODE} focus highlight={c.pick<number[]>({ 0: [], 1: [2], 2: [4, 8, 9], 4: [5, 8, 9], 5: [5, 6, 7], 6: [8, 9], 7: [4, 8, 9], 8: [5], 9: [10] })} highlightTone={s === 8 ? 'danger' : 'accent'} />

      <Table columns={['arr']} colW={[115]} rowH={42} x={TX} y={125} rows={ARR.map((a) => [clock(a)])} highlightRows={arrTone} dimRows={running ? ARR.map((_, i) => i).filter((i) => i < k) : []} />
      <Table columns={['dep']} colW={[115]} rowH={42} x={TX + 145} y={125} rows={(sorted ? DEP_SORTED : DEP).map((d) => [clock(d)])} rowKeys={sorted ? DEP_SORTED : DEP} highlightRows={s === 1 ? { 1: 'accent', 2: 'accent', 3: 'accent', 4: 'accent' } : s === 4 || s === 8 ? { 0: 'warning' } : {}} dimRows={running ? DEP.map((_, i) => i).filter((i) => i < gone) : []} />

      <Label x={TX} y={425} anchor="start" size="sm" mono tone="muted" show={running}>here =</Label>
      <Label key={`h${s}`} x={TX + 115} y={425} size="lg" mono weight={700} tone={peak ? 'success' : 'accent'} show={running} delay={1.3}>{String(here)}</Label>
      <Label x={TX + 145} y={425} anchor="start" size="sm" mono tone="muted" show={running}>best =</Label>
      <Label key={`b${best}`} x={TX + 260} y={425} size="lg" mono weight={700} tone={best === 3 ? 'success' : 'ink'} show={running} delay={1.5}>{String(best)}</Label>
      <Label x={TX} y={425} anchor="start" size="md" weight={700} tone={s === 8 ? 'danger' : 'success'} show={s >= 8} delay={s === 8 ? 0.8 : 0}>{s === 8 ? 'with <= : 2' : 'answer: 3'}</Label>

      <Timeline lanes={early} x={40} y={492} w={915} laneH={40} domain={[0, 80]} ticks={[0, 20, 40, 60, 80]} tickFormat={clock} labelW={165} show={s <= 1} />
      <Timeline lanes={platforms} x={40} y={500} w={915} laneH={58} domain={[0, 80]} until={now} cursor={running ? now : undefined} ticks={[0, 20, 40, 60, 80]} tickFormat={clock} labelW={165} show={s >= 2} />
    </>
  );
}

export default defineChapter({
  title: 'Minimum number of train platforms',
  steps: [
    { caption: 'Five trains, each standing in the station from its arrival to its departure. We need as many platforms as there are trains **at the busiest moment**.' },
    { caption: 'Sort arrivals and departures **separately**. The rows no longer belong to one train, and that is fine: we only need to know **how many** have left.', duration: 8500 },
    { caption: 'Go through the arrivals. At 09:00 nobody has left, so train A comes in: `here` is 1.', duration: 6000 },
    { caption: 'At 09:10 the first departure, 09:20, is still ahead. B needs a second platform.', duration: 6000 },
    {
      caption: 'At 09:20 C arrives in the same minute that A departs. `09:20 < 09:20` is false, so A still counts: **3 trains** at once.',
      duration: 9000,
      checkpoint: {
        prompt: 'A departs at 09:20 and C arrives at 09:20. The test is dep[j] < a. How many platforms are in use now?',
        options: ['2, A has left', '3, A still counts', '1, only C'],
        answer: 1,
        explanation: '"09:20" < "09:20" is False, so A is not removed before C is added.',
      },
    },
    { caption: 'The next arrival is 09:55. Three departures are earlier than that, so the `while` loop removes three trains. `here` drops to 0.', duration: 8000 },
    { caption: 'Now D comes in and reuses platform 1. `best` keeps its highest value, 3.', duration: 5500 },
    { caption: 'E arrives at 10:00 while D is there: `here` is 2. That was the last arrival, so `best` stays 3.', duration: 6500 },
    { caption: 'One detail to ask about: may C use the platform in the **same minute** A leaves? Then the test is `<=`, and only 2 platforms are needed.', duration: 8500 },
    { caption: 'In the interview: sort both lists, remove trains that have left, add the new one, keep the maximum. **O(n log n)** for n trains, because of the sorting.' },
  ],
  Scene,
});

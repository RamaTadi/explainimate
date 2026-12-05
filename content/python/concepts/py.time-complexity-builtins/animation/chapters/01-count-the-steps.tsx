'use client';
import { Arrow, BarChart, Cells, Label, SceneTitle, Table, cellX, defineChapter, useLessonClock } from '@/lesson';
import type { Tone } from '@/lesson';

const LIST = [7, 3, 9, 4, 8, 2, 6, 5];
const SLOTS = [null, null, 2, 3, 4, 5, 6, 7, 8, 9];
const LX = 180;
const SX = 110;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const summary = c.at(8);
  const search = c.during(0, 3);
  const ends = c.during(5, 6);

  const checked = c.pick<number>({ 0: 0, 1: 4, 2: 8 });
  const listHl: Record<number, Tone> = {};
  if (s === 1 || s === 2) {
    if (s === 2) listHl[7] = 'success';
    if (s === 1) listHl[3] = 'accent';
  }
  const listDim = s === 1 || s === 2 ? Array.from({ length: checked - 1 }, (_, i) => i) : [];
  const setOn = c.at(3);

  const endVals = c.pick<number[]>({ 5: [7, 3, 9, 4, 1], 6: [0, 7, 3, 9, 4, 1] });
  const endKeys = c.pick<string[]>({ 5: ['a', 'b', 'c', 'd', 'e'], 6: ['z', 'a', 'b', 'c', 'd', 'e'] });
  const endHl: Record<number, Tone> = s === 5 ? { 4: 'success' } : { 0: 'accent', 1: 'warning', 2: 'warning', 3: 'warning', 4: 'warning', 5: 'warning' };

  return (
    <>
      <SceneTitle sub="how the work grows with the number of items, n">Time complexity</SceneTitle>

      {/* list search */}
      <Cells values={LIST} keys={LIST.map((v) => `l${v}`)} x={LX} y={290} highlight={listHl} dim={listDim} label="nums (a list)" show={search} />
      <Label x={880} y={290} size="sm" mono weight={650} tone={s === 2 ? 'warning' : 'accent'} anchor="start" show={search && (s === 1 || s === 2)}>
        {`${checked} steps`}
      </Label>
      <Arrow from={[cellX(LX, Math.max(0, checked - 1)), 205]} to={[cellX(LX, Math.max(0, checked - 1)), 245]} tone="accent" show={s === 1 || s === 2} />
      <Label x={500} y={170} size="sm" mono weight={620} tone="accent" show={search}>
        5 in nums?
      </Label>

      {/* set lookup */}
      <Cells values={SLOTS} x={SX} y={560} highlight={setOn ? { 5: 'success' } : {}} label="fast (a set): its slots" show={setOn && search} />
      <Arrow from={[cellX(SX, 5), 420]} to={[cellX(SX, 5), 515]} tone="success" show={setOn && search} />
      <Label x={cellX(SX, 5) + 20} y={450} size="sm" mono tone="success" anchor="start" show={setOn && search}>
        hash(5) → slot 5
      </Label>
      <Label x={500} y={690} size="sm" mono weight={650} tone="success" show={setOn && search}>
        1 step, whatever the size
      </Label>

      {/* growth */}
      <BarChart
        x={140}
        y={220}
        w={720}
        h={360}
        max={1000}
        yLabel="steps for x in ..."
        bars={[
          { label: 'list 10', value: 10, tone: 'warning' },
          { label: 'list 100', value: 100, tone: 'warning' },
          { label: 'list 1000', value: 1000, tone: 'warning' },
          { label: 'set 10', value: 1, tone: 'success' },
          { label: 'set 100', value: 1, tone: 'success' },
          { label: 'set 1000', value: 1, tone: 'success' },
        ]}
        show={s === 4}
      />
      <Label x={500} y={690} size="sm" weight={620} tone="muted" show={s === 4}>
        list: O(n), grows with n · set: O(1), stays flat
      </Label>

      {/* the ends of a list */}
      <Cells values={endVals} keys={endKeys} x={230} y={360} highlight={endHl} label={s === 5 ? 'nums.append(1)' : 'nums.insert(0, 0)'} show={ends} />
      <Label x={500} y={520} size="sm" weight={650} tone={s === 5 ? 'success' : 'danger'} show={ends}>
        {s === 5 ? 'append: write after the last item, O(1)' : 'insert(0, x): every item shifts right, O(n)'}
      </Label>

      {/* cheat sheet */}
      <Table
        x={110}
        y={200}
        colW={[380, 200, 200]}
        rowH={62}
        columns={['operation', 'list', 'set / dict']}
        rows={[
          ['x in ...', 'O(n)', 'O(1)'],
          ['add at the end / add', 'O(1)', 'O(1)'],
          ['insert or pop at front', 'O(n)', '—'],
          ['get by position [i]', 'O(1)', '—'],
        ]}
        highlightRows={{ 0: 'accent' }}
        show={s === 7}
      />
      <Label x={500} y={560} size="sm" tone="muted" wrap={820} show={s === 7}>
        need both ends fast? collections.deque
      </Label>

      {/* summary */}
      <Label x={500} y={250} size="lg" weight={650} show={summary}>
        Count the steps
      </Label>
      <Label x={500} y={350} size="md" tone="warning" wrap={820} show={summary} delay={0.2}>
        list search scans item by item: O(n)
      </Label>
      <Label x={500} y={450} size="md" tone="success" wrap={820} show={summary} delay={0.4}>
        set and dict jump to one slot by hash: O(1)
      </Label>
      <Label x={500} y={550} size="sm" tone="muted" wrap={780} show={summary} delay={0.6}>
        append is O(1); insert(0, x) and pop(0) are O(n)
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Count the steps',
  steps: [
    { caption: '**Time complexity** is how the work grows as a collection gets bigger. We call the number of items **n**. Question: is 5 in this list of 8 numbers?' },
    { caption: 'A list keeps items in order, and nothing says where 5 is. So `5 in nums` compares item by item: 7, 3, 9, 4… four steps so far.' },
    { caption: '5 is the last item, so it took **8 steps**, one per item. The steps grow with n: this is **O(n)**, "linear time".' },
    {
      caption: 'A set works differently. It computes the **hash** of 5, a number worked out from the value that says which slot it belongs in, and checks that one slot. **1 step**: **O(1)**, "constant time".',
      duration: 10500,
      notes: 'Slot layout is simplified for teaching: real sets use a larger power-of-two table and handle two values landing on the same slot. Lookup is O(1) on average.',
    },
    {
      caption: 'Now grow n from 10 to 100 to 1,000. The list\'s steps grow with it; the set\'s stay at about one. That gap is why big membership checks belong in a set.',
      duration: 9500,
      checkpoint: {
        prompt: 'A list needs up to 1,000 steps for `x in ...` with 1,000 items. About how many does a set with 1,000 items need?',
        options: ['About 1,000', 'About 500', 'About 1'],
        answer: 2,
        explanation: 'The hash points straight to one slot, so the work stays about the same however big the set is.',
      },
    },
    { caption: 'The ends of a list behave differently too. `append(1)` writes after the last item. Nothing else moves: **O(1)**.' },
    { caption: '`insert(0, 0)` puts a value at the **front**, so every existing item must shift one place right. With n items, that is n moves: **O(n)**. `pop(0)` shifts them all back left.', duration: 9500 },
    { caption: 'The cheat sheet. Dict keys behave like a set. Reading `nums[i]` by position is O(1). For fast adds and removes at both ends, use `collections.deque`.', duration: 9000 },
    { caption: 'Remember: `in` on a list is O(n) because it scans; on a set or dict it is O(1) because the hash points to a slot. `append` is O(1); `insert(0, x)` is O(n).', duration: 9000 },
  ],
  Scene,
});

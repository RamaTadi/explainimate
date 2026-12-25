'use client';
import { Arrow, Box, Cells, Label, SceneTitle, defineChapter, useLessonClock } from '@/lesson';
import type { Tone } from '@/lesson';

const SLOTS = 6;
const slotX = (i: number) => 125 + i * 150;
const SLOT_Y = 520;

interface Frame {
  code: string;
  key?: string;
  slot?: number;
  drawers: Record<number, string>;
  hit?: Tone;
  note?: string;
  noteTone?: Tone;
}

const BASE = { 1: 'Bo: 25', 4: 'Ada: 36' };
const WITH_CY = { 1: 'Bo: 25', 2: 'Cy: 41', 4: 'Ada: 36' };
const BO_26 = { 1: 'Bo: 26', 2: 'Cy: 41', 4: 'Ada: 36' };

const FRAMES: Record<number, Frame> = {
  0: { code: 'ages = {"Ada": 36, "Bo": 25}', drawers: BASE, note: 'pairs of key → value', noteTone: 'muted' },
  1: { code: '"Cy" in names   (a list)', drawers: BASE },
  2: { code: 'ages["Ada"]', key: '"Ada"', slot: 4, drawers: BASE, note: 'the hash points straight to one drawer' },
  3: { code: 'ages["Ada"]  →  36', key: '"Ada"', slot: 4, drawers: BASE, hit: 'success', note: 'no searching: fast with 10 pairs or 10 million', noteTone: 'success' },
  4: { code: 'ages["Cy"] = 41', key: '"Cy"', slot: 2, drawers: WITH_CY, hit: 'accent', note: 'new key: its hash picks an empty drawer' },
  5: { code: 'ages["Bo"] = 26', key: '"Bo"', slot: 1, drawers: WITH_CY },
  6: { code: 'ages["Bo"] = 26', key: '"Bo"', slot: 1, drawers: BO_26, hit: 'success', note: 'same key, same drawer: the old value is replaced', noteTone: 'success' },
  7: { code: 'ages["Zed"]  →  KeyError', key: '"Zed"', slot: 5, drawers: BO_26, hit: 'danger', note: 'the drawer is empty: KeyError', noteTone: 'danger' },
  8: { code: '{[1, 2]: "x"}  →  TypeError', key: '[1, 2]', drawers: BO_26, note: 'a list can change, so it cannot be a key: use a tuple (1, 2)', noteTone: 'danger' },
  9: { code: 'key → value', drawers: BO_26 },
};

function Scene() {
  const c = useLessonClock();
  const f = c.pick(FRAMES);
  const listScan = c.during(1, 1);
  const rejected = c.during(8, 8);
  return (
    <>
      <SceneTitle sub="look a value up by its key">Dictionaries</SceneTitle>
      <Label x={500} y={165} size="md" mono weight={620} tone={rejected || c.during(7, 7) ? 'danger' : 'accent'}>
        {f.code}
      </Label>

      <Cells values={['"Ada"', '"Bo"', '"Cy"']} x={290} y={320} cell={130} gap={10} indices={false} highlight={{ 0: 'faint', 1: 'faint', 2: 'accent' }} show={listScan} />
      <Label x={500} y={470} size="sm" tone="muted" wrap={800} show={listScan}>
        a list is checked one item at a time: longer list, longer search
      </Label>

      <Box x={150} y={300} w={170} h={74} mono label={f.key ?? ''} tone={rejected ? 'danger' : 'accent'} fill="solid" show={!!f.key} />
      <Box x={460} y={300} w={220} h={74} mono label="hash(key)" tone={rejected ? 'danger' : 'info'} fill="soft" dashed={rejected} show={!!f.key} />
      <Arrow from={[240, 300]} to={[345, 300]} trim={0} tone="faint" show={!!f.key} />
      <Arrow from={[575, 300]} to={[690, 300]} trim={0} tone="faint" show={!!f.key && !rejected} />
      <Label x={780} y={300} size="md" mono weight={620} tone="info" show={f.slot !== undefined}>
        {`slot ${f.slot ?? ''}`}
      </Label>
      <Label x={780} y={340} size="xs" tone="faint" show={c.during(2, 2)}>
        (slot numbers illustrative)
      </Label>
      <Arrow from={[780, 330]} to={[slotX(f.slot ?? 0), SLOT_Y - 70]} trim={0} tone="info" show={f.slot !== undefined} />
      <Label x={460} y={370} size="sm" weight={620} tone="danger" show={rejected}>
        unhashable type: 'list'
      </Label>

      {Array.from({ length: SLOTS }, (_, i) => (
        <Box
          key={i}
          x={slotX(i)}
          y={SLOT_Y}
          w={136}
          h={100}
          mono
          labelSize="sm"
          label={f.drawers[i] ?? ''}
          tag={String(i)}
          tone={f.slot === i ? (f.hit ?? 'info') : f.drawers[i] ? 'ink' : 'faint'}
          fill={f.slot === i && f.hit ? 'soft' : 'surface'}
          glow={f.slot === i && f.hit === 'success'}
          dashed={!f.drawers[i]}
          show={!listScan}
        />
      ))}
      <Label x={500} y={660} size="sm" weight={620} tone={f.noteTone ?? 'muted'} wrap={900} show={!!f.note}>
        {f.note ?? ''}
      </Label>
      <Label x={500} y={700} size="sm" tone="success" wrap={900} show={c.at(9)}>
        unique, unchanging keys → values, found in one jump
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Labelled drawers',
  steps: [
    { caption: 'A **dictionary** (dict) stores pairs: a **key** and its **value**. `ages = {"Ada": 36, "Bo": 25}` means "Ada is 36, Bo is 25". You look values up by key, not by position.' },
    { caption: 'First, how a **list** finds something: `"Cy" in names` checks the items one by one until it hits a match. The longer the list, the longer the search.' },
    { caption: 'A dict does not search. It feeds the key to a **hash function**, which turns `"Ada"` into a number. That number points straight to one slot, like a labelled drawer.' },
    { caption: '`ages["Ada"]` jumps to that drawer and finds 36. No searching, so it stays fast whether the dict holds ten pairs or ten million. That is why dicts are everywhere: counting, caching, finding records by ID.', duration: 8500 },
    { caption: 'Adding works the same way: `ages["Cy"] = 41` hashes `"Cy"` to a slot and stores the new pair there.' },
    {
      caption: 'Now `ages["Bo"] = 26`. The key `"Bo"` is already in the dict.',
      checkpoint: {
        prompt: '"Bo" is already a key. What does ages["Bo"] = 26 do?',
        options: ['Adds a second "Bo" pair', 'Replaces Bo\'s value with 26', 'Raises an error'],
        answer: 1,
        explanation: 'Keys are unique. The same key hashes to the same drawer, so the assignment replaces the old value instead of adding a pair.',
      },
    },
    { caption: 'Keys are **unique**. The same key always hashes to the same drawer, so assigning to it **replaces** the old value. The dict still has three pairs.' },
    { caption: '`ages["Zed"]` hashes to a drawer with nothing in it, so Python raises a `KeyError`. The next lesson shows `get`, which returns a default instead.' },
    { caption: 'Why can a list not be a key? The drawer is chosen from the key\'s hash. If the key could change later, its pair would sit in the wrong drawer and be lost. Lists can change, so `{[1, 2]: "x"}` raises `TypeError: unhashable type`. Use a tuple `(1, 2)`.', duration: 9500 },
    { caption: 'A dict maps unique, unchanging keys to values. Use a list when position matters; use a dict when you want to find something by a name or ID.' },
  ],
  Scene,
});

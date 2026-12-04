'use client';
import { Arrow, Box, Label, SceneTitle, Table, defineChapter, useLessonClock } from '@/lesson';
import type { Tone } from '@/lesson';

type Row = [string, string];

interface Frame {
  code: string;
  rows: Row[];
  hl: Record<number, Tone>;
  result?: string;
  resultTone?: Tone;
  note?: string;
  noteTone?: Tone;
  other?: Row[];
}

const AGES: Row[] = [
  ['"Ada"', '36'],
  ['"Bo"', '25'],
];
const MERGED: Row[] = [
  ['"Ada"', '36'],
  ['"Bo"', '26'],
  ['"Cy"', '41'],
];
const OTHER: Row[] = [
  ['"Bo"', '26'],
  ['"Cy"', '41'],
];

const FRAMES: Record<number, Frame> = {
  0: { code: 'ages = {"Ada": 36, "Bo": 25}', rows: AGES, hl: {} },
  1: { code: 'ages["Zed"]', rows: AGES, hl: {}, result: 'KeyError: \'Zed\'', resultTone: 'danger', note: 'square brackets: a missing key is an error' },
  2: { code: 'ages.get("Zed", 0)', rows: AGES, hl: {}, result: '0', resultTone: 'success', note: 'get returns None, or your default; the dict is NOT changed', noteTone: 'success' },
  3: { code: 'missing is a bug → d[k]      missing is normal → d.get(k, default)', rows: AGES, hl: {}, note: 'get everywhere can hide a misspelled key as a silent None', noteTone: 'warning' },
  4: { code: 'for name, age in ages.items():', rows: AGES, hl: { 0: 'accent', 1: 'accent' }, result: 'Ada 36   Bo 25', resultTone: 'accent', note: '.items() gives (key, value) pairs; the loop unpacks each one' },
  5: { code: 'ages.update({"Bo": 26, "Cy": 41})', rows: AGES, hl: {}, other: OTHER },
  6: { code: 'ages.update({"Bo": 26, "Cy": 41})', rows: MERGED, hl: { 1: 'success', 2: 'accent' }, other: OTHER, note: 'shared key "Bo": the right-hand value wins; "Cy" is added', noteTone: 'success' },
  7: { code: 'a | b', rows: MERGED, hl: {}, note: 'update changes ages in place; a | b builds a NEW dict and leaves both alone', noteTone: 'muted' },
  8: {
    code: 'groups.setdefault(w[0], []).append(w)',
    rows: [
      ['"a"', '["apple", "avocado"]'],
      ['"b"', '["bean"]'],
    ],
    hl: { 1: 'accent' },
    note: 'missing key? store the default first, then return it',
    noteTone: 'accent',
  },
};

function Scene() {
  const c = useLessonClock();
  const f = c.pick(FRAMES);
  const summary = c.at(9);
  const wide = c.during(8, 8);
  return (
    <>
      <SceneTitle sub="read safely, loop, merge, build up">Dict methods</SceneTitle>
      <Label x={500} y={165} size={c.during(3, 3) ? 'sm' : 'md'} mono weight={620} tone="accent" show={!summary}>
        {f.code}
      </Label>
      <Table columns={['key', 'value']} rows={f.rows} rowKeys={f.rows.map((r) => r[0])} x={f.other ? 80 : wide ? 210 : 290} y={230} colW={wide ? [180, 400] : [180, 240]} rowH={62} highlightRows={f.hl} label={wide ? 'groups' : 'ages'} show={!summary} />
      {f.other && <Table columns={['key', 'value']} rows={f.other} x={600} y={230} colW={[160, 160]} rowH={62} label="new pairs" />}
      <Arrow from={[590, 330]} to={[510, 330]} trim={0} tone="accent" show={c.during(5, 6)} />
      <Box x={500} y={500} w={420} h={70} mono labelSize="sm" label={f.result ?? ''} tone={f.resultTone ?? 'ink'} fill="soft" show={!!f.result && !summary} />
      <Label x={500} y={610} size="sm" weight={620} tone={f.noteTone ?? 'muted'} wrap={900} show={!!f.note && !summary}>
        {f.note ?? ''}
      </Label>

      <Table
        columns={['you want', 'write']}
        rows={[
          ['value, or an error', 'd[k]'],
          ['value, or a default', 'd.get(k, default)'],
          ['key-value pairs', 'd.items()'],
          ['merge in place / new', 'a.update(b) / a | b'],
          ['add default if missing', 'd.setdefault(k, v)'],
        ]}
        x={110}
        y={200}
        colW={[380, 400]}
        rowH={66}
        show={summary}
      />
    </>
  );
}

export default defineChapter({
  title: 'get, items, update, setdefault',
  steps: [
    { caption: 'Start with `ages = {"Ada": 36, "Bo": 25}`. A few methods cover the everyday jobs: reading safely, looping, merging and building up values.' },
    { caption: 'Square brackets with a missing key, `ages["Zed"]`, raise a `KeyError`.' },
    { caption: '`ages.get("Zed")` returns `None` instead, and `ages.get("Zed", 0)` returns your default, 0. Neither one changes the dict: no `"Zed"` is added.' },
    { caption: 'Which to use? If a missing key would be a **bug**, use `d[k]` so it fails loudly at the right line. If missing is **normal**, use `get` with a default. Using `get` everywhere can turn a misspelled key into a silent `None` that breaks something later.', duration: 9500 },
    { caption: 'Looping: `for k in ages` gives the keys. `ages.items()` gives `(key, value)` pairs, and the loop header unpacks each pair into `name` and `age`. That is the usual way to loop over a dict.', duration: 8000 },
    {
      caption: '`ages.update({"Bo": 26, "Cy": 41})` copies every pair of the second dict into `ages`. But `"Bo"` is in both.',
      checkpoint: {
        prompt: 'After the update, what is ages["Bo"]?',
        options: ['25 (the original stays)', '26 (the new value wins)', 'Both are kept'],
        answer: 1,
        explanation: 'Keys are unique. When a key is in both dicts, the value from the right-hand (incoming) dict replaces the old one.',
      },
    },
    { caption: 'On a shared key the **right-hand value wins**, so Bo becomes 26, and `"Cy"` is added. `update` changes `ages` **in place**.' },
    { caption: '`a | b` merges too, with the same "right side wins" rule, but it builds a **new** dict and leaves `a` and `b` unchanged. Pick by whether you want to keep the original.' },
    { caption: '`setdefault(k, default)` returns `d[k]` if the key exists; otherwise it first **stores** the default, then returns it. So `groups.setdefault(w[0], []).append(w)` groups words by first letter in one line. Unlike `get`, it adds the key.', duration: 9500 },
    { caption: 'The cheat sheet: `d[k]` or `get`, `.items()` for pairs, `update` or `|` to merge, `setdefault` to build up values.' },
  ],
  Scene,
});

'use client';
import { Arrow, Box, Label, SceneTitle, Table, defineChapter, useLessonClock } from '@/lesson';
import type { Tone } from '@/lesson';

const CHIPS: { id: string; text: string; x: number; w: number; dest: 'name' | 'args' | 'kwargs' }[] = [
  { id: 'ada', text: '"Ada"', x: 150, w: 120, dest: 'name' },
  { id: 'one', text: '1', x: 270, w: 80, dest: 'args' },
  { id: 'two', text: '2', x: 370, w: 80, dest: 'args' },
  { id: 'city', text: 'city="Oslo"', x: 570, w: 240, dest: 'kwargs' },
  { id: 'age', text: 'age=36', x: 810, w: 160, dest: 'kwargs' },
];
const DEST_X = { name: 170, args: 430, kwargs: 760 } as const;
const TONE: Record<'name' | 'args' | 'kwargs', Tone> = { name: 'accent', args: 'info', kwargs: 'warning' };

function Scene() {
  const c = useLessonClock();
  const main = c.during(0, 6);
  const nameOn = c.at(2);
  const argsOn = c.at(4);
  const kwOn = c.at(5);
  const empty = c.during(6, 6);
  const active = (d: 'name' | 'args' | 'kwargs') => (d === 'name' ? c.during(2, 2) : d === 'args' ? c.during(4, 4) : c.during(5, 5));
  return (
    <>
      <SceneTitle sub="extra values pour into a tuple and a dict">*args and **kwargs</SceneTitle>
      <Label x={500} y={170} size="sm" mono weight={620} tone="muted" show={main}>
        {'def describe(name, *args, **kwargs):'}
      </Label>
      <Label x={500} y={225} size="sm" mono weight={620} tone="accent" show={main && c.at(1)}>
        {empty ? 'describe("Bo")' : 'describe("Ada", 1, 2, city="Oslo", age=36)'}
      </Label>
      {CHIPS.map((ch) => (
        <Box key={ch.id} x={ch.x} y={310} w={ch.w} h={60} mono labelSize="sm" label={ch.text} tone={c.at(4) || (ch.dest === 'name' && nameOn) ? TONE[ch.dest] : 'ink'} fill="soft" show={main && c.during(1, 5)} />
      ))}
      {CHIPS.map((ch) => (
        <Arrow key={`a-${ch.id}`} from={[ch.x, 345]} to={[DEST_X[ch.dest], 445]} tone={TONE[ch.dest]} show={main && active(ch.dest)} />
      ))}

      <Box x={DEST_X.name} y={500} w={200} h={90} mono label={empty ? '"Bo"' : nameOn ? '"Ada"' : ''} tag="name" dashed={!nameOn} tone="accent" fill={nameOn ? 'soft' : 'none'} show={main} />
      <Box x={DEST_X.args} y={500} w={240} h={90} mono label={empty ? '()' : argsOn ? '(1, 2)' : ''} tag="*args → a tuple" dashed={!argsOn} tone="info" fill={argsOn ? 'soft' : 'none'} glow={c.during(4, 4)} show={main} />
      <Box x={DEST_X.kwargs} y={500} w={300} h={90} tag="**kwargs → a dict" dashed={!kwOn} tone="warning" fill={kwOn && !empty ? 'none' : kwOn ? 'soft' : 'none'} label={empty ? '{}' : ''} mono show={main} />
      <Table columns={['key', 'value']} rows={[['"city"', '"Oslo"'], ['"age"', '36']]} x={630} y={478} colW={[120, 140]} rowH={34} show={main && kwOn && !empty} />

      <Label x={500} y={640} size="sm" weight={620} tone="muted" wrap={900} show={c.during(0, 0)}>
        name is ordinary; the stars mark collectors for leftovers
      </Label>
      <Label x={500} y={640} size="sm" weight={620} tone="success" wrap={900} show={empty}>
        nothing left over → empty tuple and empty dict, never an error
      </Label>

      <Label x={500} y={230} size="md" mono tone="accent" show={c.during(7, 7)}>
        {'def total(*nums): return sum(nums)'}
      </Label>
      <Label x={500} y={310} size="md" mono tone="muted" show={c.during(7, 7)}>
        {'total(1, 2, 3) → 6        total() → 0'}
      </Label>
      <Label x={500} y={400} size="sm" weight={620} tone="muted" wrap={880} show={c.during(7, 7)}>
        the stars do the work; args and kwargs are just the usual names
      </Label>

      <Table
        columns={['', '']}
        rows={[
          ['order in a def', 'normal, *args, **kwargs'],
          ['in a def: *, **', 'collect into tuple / dict'],
          ['in a call: *, **', 'spread a list / dict out'],
        ]}
        x={100}
        y={220}
        colW={[340, 460]}
        rowH={70}
        show={c.at(8)}
      />
      <Label x={500} y={540} size="sm" mono tone="accent" show={c.at(8)}>
        {'def wrapper(*args, **kwargs):  return inner(*args, **kwargs)'}
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Leftovers pour into a tuple and a dict',
  steps: [
    { caption: '`def describe(name, *args, **kwargs):` has one ordinary parameter and two **collectors**. One star collects leftover positional values; two stars collect leftover keyword values.' },
    { caption: 'The call passes five arguments: `describe("Ada", 1, 2, city="Oslo", age=36)`. Only one of them has an ordinary socket.' },
    { caption: 'Ordinary parameters are filled first, as usual: "Ada" goes to `name`.' },
    {
      caption: 'Two positional values, 1 and 2, are left over.',
      checkpoint: {
        prompt: 'What is args?',
        options: ['[1, 2] (a list)', '(1, 2) (a tuple)', '1 (only the first)', 'An error: too many arguments'],
        answer: 1,
        explanation: 'A starred parameter collects all leftover positional values into a tuple.',
      },
    },
    { caption: 'They pour into `*args` as a **tuple**: `(1, 2)`.' },
    { caption: 'The keywords `city` and `age` match no parameter, so they pour into `**kwargs` as a **dict**, with their names as keys.' },
    { caption: 'With nothing left over, `describe("Bo")` gives `args = ()` and `kwargs = {}`. Empty collectors, never an error.' },
    { caption: 'That is how a function accepts any number of values: `total(*nums)` sums whatever it gets. The stars do the work; `args` and `kwargs` are just the usual names.' },
    { caption: 'Order in a definition: normal parameters, then `*args`, then `**kwargs` last. In a **call**, the same stars do the reverse and spread values out, so `inner(*args, **kwargs)` passes everything on unchanged.', duration: 9000 },
  ],
  Scene,
});

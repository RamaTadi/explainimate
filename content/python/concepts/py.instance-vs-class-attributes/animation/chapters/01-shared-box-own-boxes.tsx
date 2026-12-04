'use client';
import { Arrow, Box, Label, SceneTitle, defineChapter, useLessonClock } from '@/lesson';

function Scene() {
  const c = useLessonClock();
  const cats = c.during(4, 5);
  const fix = c.during(5, 5);
  const summary = c.at(6);
  const species = c.at(2) ? "'wolf'" : "'canine'";
  const rexOwn = c.during(3, 3);
  const cmd = c.pick<string>({
    0: '',
    1: 'rex.species',
    2: 'Dog.species = "wolf"',
    3: 'rex.species = "robot"',
    4: 'a.tricks.append("sit")',
    5: 'self.tricks = []   in __init__',
    6: '',
  });
  const leftName = cats ? 'a' : 'rex';
  const rightName = cats ? 'b' : 'fido';
  const leftRead = c.pick<string>({ 0: '', 1: "rex.species → 'canine'", 2: "rex.species → 'wolf'", 3: "rex.species → 'robot'", 4: "a.tricks → ['sit']", 5: "a.tricks → ['sit']", 6: '' });
  const rightRead = c.pick<string>({ 0: '', 2: "fido.species → 'wolf'", 4: "b.tricks → ['sit']", 5: 'b.tricks → []', 6: '' });
  return (
    <>
      <SceneTitle sub="shared by every object vs owned by one object">Class vs instance attributes</SceneTitle>

      <Label x={500} y={160} size="sm" mono weight={620} tone="accent" show={cmd !== ''}>
        {cmd}
      </Label>

      {/* the class */}
      <Box x={500} y={275} w={440} h={110} tone="info" fill="soft" tag={cats ? 'class Cat' : 'class Dog'} show={!summary} />
      <Box
        x={500}
        y={275}
        w={320}
        h={56}
        mono
        labelSize="sm"
        label={cats ? (c.at(4) && !fix ? "tricks = ['sit']" : '') : `species = ${species}`}
        tone={c.during(2, 2) ? 'accent' : cats ? 'danger' : 'ink'}
        glow={c.during(2, 2) || c.during(4, 4)}
        show={!summary && !fix}
      />
      <Label x={500} y={275} size="sm" tone="faint" show={fix}>
        no shared list any more
      </Label>
      <Label x={830} y={275} anchor="start" size="xs" tone="info" show={c.during(0, 0)}>
        shared
      </Label>

      {/* instances */}
      {[
        { x: 250, name: leftName, own: cats ? (fix ? "tricks = ['sit']" : '') : rexOwn ? "species = 'robot'" : '', label: cats ? '' : "name = 'Rex'", read: leftRead },
        { x: 750, name: rightName, own: fix ? 'tricks = []' : '', label: cats ? '' : "name = 'Fido'", read: rightRead },
      ].map((o) => (
        <g key={o.x}>
          <Box x={o.x} y={515} w={360} h={170} fill="surface" tag={o.name} show={!summary} />
          <Box x={o.x} y={485} w={290} h={52} mono labelSize="sm" label={o.label} show={!summary && o.label !== ''} />
          <Box x={o.x} y={c.at(4) ? 515 : 550} w={290} h={52} mono labelSize="sm" label={o.own} tone="success" fill="soft" glow={c.during(3, 3) || c.during(5, 5)} show={!summary && o.own !== ''} />
          <Label x={o.x} y={650} size="sm" mono tone={o.read.includes("'sit'") && cats && !fix && o.x === 750 ? 'danger' : 'ink'} show={o.read !== ''}>
            {o.read}
          </Label>
        </g>
      ))}
      <Arrow from={[300, 428]} to={[400, 335]} tone={c.during(1, 1) ? 'accent' : 'muted'} dashed show={!summary && !c.during(3, 3) && !fix} />
      <Arrow from={[700, 428]} to={[600, 335]} tone="muted" dashed show={!summary && !fix} />
      <Label x={500} y={710} size="sm" tone="muted" show={c.during(0, 1)}>
        not found on the object? look in its class
      </Label>
      <Label x={500} y={710} size="sm" weight={620} tone="success" show={c.during(3, 3)}>
        assigning via rex made rex its own copy; the class is unchanged
      </Label>
      <Label x={500} y={710} size="sm" weight={620} tone="danger" show={c.during(4, 4)}>
        append changed the ONE shared list: every cat sees it
      </Label>
      <Label x={500} y={710} size="sm" weight={620} tone="success" show={c.during(5, 5)}>
        each object gets its own list
      </Label>

      {/* rule */}
      <Box x={280} y={360} w={380} h={150} label="class attribute" sub="constants every object shares" tone="info" fill="soft" show={summary} />
      <Box x={720} y={360} w={380} h={150} label="instance attribute" sub="self.x = ... in __init__: per object" tone="success" fill="soft" show={summary} />
      <Label x={500} y={520} size="sm" weight={620} tone="ink" wrap={860} show={summary}>
        lookup: the object first, then its class
      </Label>
      <Label x={500} y={580} size="sm" tone="muted" wrap={860} show={summary}>
        lists and dicts always go in __init__
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'One shared box, many own boxes',
  steps: [
    { caption: '`species = "canine"` sits in the class body, so it is a **class attribute**: stored once, on the class. `self.name` is an **instance attribute**: each dog has its own.' },
    { caption: 'How Python reads `rex.species`: it looks in rex first. Rex has no `species` of its own, so Python follows the link to rex\'s class and finds `\'canine\'`.', duration: 8500 },
    { caption: '`Dog.species = "wolf"` changes the one shared box. Neither dog has its own copy, so **both** now read `\'wolf\'`.' },
    {
      caption: '`rex.species = "robot"` does **not** touch the class. Assigning through an object creates an instance attribute on rex that hides the class one.',
      duration: 8500,
      checkpoint: {
        prompt: 'After rex.species = "robot", what is fido.species?',
        options: ["'robot'", "'wolf'", "'canine'"],
        answer: 1,
        explanation: 'Assigning via rex only gave rex its own copy. Fido has none, so he still reads the class value, which is now wolf.',
      },
    },
    { caption: 'The trap: a **mutable** (changeable) class attribute such as `tricks = []` is shared too. `a.tricks.append("sit")` assigns nothing; it changes the one shared list, so cat `b` "knows" sit as well.', duration: 9500 },
    { caption: 'The fix: create per-object data in `__init__` with `self.tricks = []`. Now each cat owns its own list.' },
    { caption: 'Rule of thumb: class attributes for constants every object shares; everything that differs per object, and every list or dict, goes in `__init__` with `self.`.', duration: 8500 },
  ],
  Scene,
});

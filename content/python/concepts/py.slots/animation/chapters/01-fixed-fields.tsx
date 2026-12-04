'use client';
import { Arrow, Box, Label, SceneTitle, Split, defineChapter, useLessonClock } from '@/lesson';

function Scene() {
  const c = useLessonClock();
  const summary = c.at(8);
  const dictText = c.at(2) ? 'x: 1, y: 2, z: 3' : 'x: 1, y: 2';
  return (
    <>
      <SceneTitle sub="where an object keeps its attributes">__slots__</SceneTitle>
      {!summary && (
        <>
          <Split
            leftTitle="NORMAL CLASS"
            rightTitle="WITH __slots__ = ('x', 'y')"
            leftTone="muted"
            rightTone="accent"
            show={c.at(1)}
            left={
              <>
                <Box x={224} y={130} w={300} h={70} label="p" mono tone="ink" />
                <Arrow from={[224, 168]} to={[224, 252]} trim={0} />
                <Box x={224} y={320} w={360} h={130} tag="its own dict" label={dictText} mono labelSize="sm" tone={c.at(2) ? 'warning' : 'info'} fill="soft" glow={c.during(2, 2)} />
                <Label x={224} y={440} size="sm" tone="muted" wrap={380} show={c.during(1, 1)}>
                  every object carries a dict: extra memory
                </Label>
                <Label x={224} y={440} size="sm" tone="warning" wrap={380} show={c.at(2)}>
                  p.z = 3 is accepted: any name can be added, even a typo
                </Label>
              </>
            }
            right={
              c.at(3) ? (
                <>
                  <Box x={224} y={130} w={300} h={70} label="p" mono tone="ink" />
                  <Box x={140} y={290} w={150} h={90} tag="field" label="x: 1" mono tone="accent" fill="soft" />
                  <Box x={308} y={290} w={150} h={90} tag="field" label="y: 2" mono tone="accent" fill="soft" />
                  <Label x={224} y={420} size="sm" tone="muted" wrap={380} show={c.during(3, 4)}>
                    fixed fields inside the object, and no dict
                  </Label>
                  <Label x={224} y={440} size="md" mono weight={650} tone="danger" wrap={400} show={c.at(5) && !c.at(8)}>
                    p.z = 3  →  AttributeError
                  </Label>
                </>
              ) : null
            }
          />
          <Label x={500} y={705} size="sm" tone="success" wrap={860} show={c.during(5, 5)}>
            no field for z, and no dict to fall back on: a typo is caught immediately
          </Label>
          <Label x={500} y={705} size="sm" tone="muted" wrap={860} show={c.during(6, 6)}>
            smaller objects: it adds up when a program holds millions of them
          </Label>
          <Label x={500} y={705} size="sm" tone="warning" wrap={860} show={c.at(7)}>
            every class in the inheritance chain must declare __slots__, or the dict comes back
          </Label>
        </>
      )}
      {summary && (
        <>
          <Label x={500} y={250} size="lg" weight={650} tone="ink">
            __slots__ = fixed fields, no dict
          </Label>
          <Label x={500} y={350} size="md" tone="accent" wrap={820}>
            smaller objects, and undeclared attributes are rejected
          </Label>
          <Label x={500} y={460} size="sm" tone="muted" wrap={780}>
            use it for huge numbers of small objects with a fixed set of fields, such as points or tree nodes
          </Label>
        </>
      )}
    </>
  );
}

export default defineChapter({
  title: 'Fixed fields instead of a dict',
  steps: [
    { caption: 'Normally every object stores its attributes in its own small dictionary. `__slots__` is a way to store them differently.' },
    { caption: 'In a normal class, object `p` carries its own **dict** holding `x` and `y`. A dict for every object costs extra memory.', duration: 7500 },
    { caption: 'Because of the dict, `p.z = 3` is accepted: any new name can be added at any time. That also means a typo silently creates a new attribute.', duration: 8500 },
    { caption: 'With `__slots__ = (\'x\', \'y\')`, Python reserves **fixed fields** for exactly those two names inside the object. There is no dict at all.', duration: 8500 },
    {
      caption: 'Now we try `p.z = 3` on the slotted object.',
      checkpoint: {
        prompt: 'The class declared only the slots `x` and `y`. What does `p.z = 3` do?',
        options: ['Adds a new attribute `z`', 'Raises an `AttributeError`'],
        answer: 1,
        explanation: 'There is no field for z and no dict to put it in, so Python refuses.',
      },
    },
    { caption: 'It raises an **AttributeError**: no field for `z`, and no dict to fall back on. A typo is caught right away.', duration: 7500 },
    { caption: 'The saving is the dict you no longer carry. For one object it is tiny; for millions of small objects it adds up.', duration: 7000 },
    { caption: 'One rule: every class in the inheritance chain must declare `__slots__`. If a parent does not, objects get a dict from that parent and the benefit is gone.', duration: 8500 },
    { caption: 'Remember: `__slots__` stores fields in fixed places instead of a per-object dict, saving memory and rejecting undeclared attributes.', duration: 8500 },
  ],
  Scene,
});

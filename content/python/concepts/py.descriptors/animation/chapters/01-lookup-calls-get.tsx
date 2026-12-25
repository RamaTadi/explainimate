'use client';
import { Arrow, Box, Label, SceneTitle, defineChapter, useLessonClock } from '@/lesson';

function Scene() {
  const c = useLessonClock();
  const summary = c.at(7);
  const row = c.pick({ 0: 0, 2: 1, 3: 1, 4: 3, 5: 3, 6: 0 }) as number;
  const rows = [
    '1  a data descriptor on the class (has __get__ and __set__)',
    "2  the object's own dict",
    '3  other class attributes (a plain function is a non-data descriptor)',
  ];
  return (
    <>
      <SceneTitle sub="where does obj.name come from?">Attribute lookup and __get__</SceneTitle>
      {!summary && (
        <>
          <Box x={170} y={290} w={250} h={120} label="t" sub={c.at(3) ? 'own dict: {c: 99}' : 'own dict: { }'} mono tone="ink" show={c.at(1)} />
          <Arrow from={[300, 290]} to={[455, 290]} dashed label="its class" show={c.at(1)} trim={[0, 4]} labelOffset={-26} />
          <Box x={720} y={290} w={480} h={180} radius={16} fill="none" tone="muted" show={c.at(1)} />
          <Label x={500} y={222} size="xs" tone="faint" anchor="start" show={c.at(1)}>
            class Temp
          </Label>
          <Box x={720} y={262} w={420} h={52} label="c = property object" mono labelSize="sm" tone={c.during(2, 3) ? 'accent' : 'ink'} fill={c.during(2, 3) ? 'soft' : 'surface'} glow={c.during(2, 2)} show={c.at(1)} />
          <Box x={720} y={326} w={420} h={52} label="f = function" mono labelSize="sm" tone={c.during(4, 6) ? 'accent' : 'ink'} fill={c.during(4, 6) ? 'soft' : 'surface'} glow={c.during(4, 4)} show={c.at(1)} />
          <Box x={720} y={430} w={440} h={56} label="bound method: f + t" mono labelSize="sm" tone="success" fill="soft" show={c.at(5)} />
          {rows.map((t, i) => (
            <Label key={i} x={110} y={535 + i * 52} size="sm" anchor="start" tone={row === i + 1 ? 'accent' : 'muted'} weight={row === i + 1 ? 650 : 400} show={c.at(2)}>
              {t}
            </Label>
          ))}
          <Label x={500} y={705} size="md" mono weight={650} tone="success" show={c.during(2, 2)}>
            t.c  →  c.__get__(t)  →  21
          </Label>
          <Label x={500} y={705} size="sm" tone="info" wrap={860} show={c.during(3, 3)}>
            step 1 comes first, so the property wins over the object's own c
          </Label>
          <Label x={500} y={705} size="sm" tone="muted" wrap={860} show={c.during(4, 4)}>
            f is not a data descriptor, and the object's dict has no f, so step 3 finds it
          </Label>
          <Label x={500} y={705} size="sm" tone="success" wrap={860} show={c.during(5, 5)}>
            f.__get__(t) builds a bound method that remembers t
          </Label>
          <Label x={500} y={705} size="md" mono weight={650} tone="success" show={c.at(6)}>
            t.f()  →  f(t): t arrives as self
          </Label>
        </>
      )}
      {summary && (
        <>
          <Label x={500} y={250} size="lg" weight={650} tone="ink">
            A descriptor controls one name
          </Label>
          <Label x={500} y={350} size="md" tone="accent" wrap={820}>
            an object on the class with __get__ (and maybe __set__) takes over reading that name
          </Label>
          <Label x={500} y={470} size="sm" tone="muted" wrap={780}>
            property is a data descriptor; functions are non-data descriptors whose __get__ supplies self
          </Label>
        </>
      )}
    </>
  );
}

export default defineChapter({
  title: 'How attribute lookup calls __get__',
  steps: [
    { caption: 'When you write `obj.name`, Python searches several places in a fixed order. A **descriptor** is an object stored on a class that takes control of that lookup for one name.' },
    { caption: '`t` is an instance of `Temp`. The class holds two attributes: `c`, a **property**, and `f`, an ordinary function. The object also has its own dict of attributes, empty for now.', duration: 8500 },
    { caption: '`t.c`: first Python looks on the class for a **data descriptor**, an object with `__get__` and `__set__`. A property is one. So Python calls `c.__get__(t)`, which returns `21`.', duration: 9500 },
    { caption: 'Even if the object sneaks in its own `c = 99`, step 1 comes before the object\'s dict. The property wins.', duration: 8000 },
    {
      caption: '`t.f`: a plain function has only `__get__`, so it is a **non-data descriptor**. Step 1 finds nothing, step 2 (the object\'s dict) has no `f`, and step 3 finds `f` on the class.',
      duration: 9500,
      checkpoint: {
        prompt: 'Step 3 found the function `f` on the class. Does Python return the plain function?',
        options: ['Yes, exactly as stored', 'No, it calls the function\'s __get__ first'],
        answer: 1,
        explanation: 'Functions are descriptors. Python calls f.__get__(t), which returns a bound method with t attached.',
      },
    },
    { caption: 'Python calls `f.__get__(t)`. It returns a **bound method**: the function with `t` attached.', duration: 7500 },
    { caption: 'Calling `t.f()` runs the function and passes the attached `t` as the first argument. That is where **`self`** comes from.', duration: 8000 },
    { caption: 'Remember: a descriptor is a class attribute with `__get__` (and maybe `__set__`) that controls access to one name. `property` and methods both work this way.', duration: 9500 },
  ],
  Scene,
});

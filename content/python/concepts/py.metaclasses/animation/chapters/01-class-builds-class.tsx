'use client';
import { Arrow, Box, Label, SceneTitle, defineChapter, useLessonClock } from '@/lesson';

function Scene() {
  const c = useLessonClock();
  const summary = c.at(8);
  const custom = c.at(5);
  const card = c.pick({ 0: 0, 2: 1, 3: 2, 4: 3 }) as number;
  const cards = [
    { t: '1  run the body into a dict', s: '{x: 1}' },
    { t: "2  call type('Point', (object,), dict)", s: 'type builds the class' },
    { t: '3  bind the name Point to the result', s: 'Point = the new class' },
  ];
  return (
    <>
      <SceneTitle sub="classes are objects too, and something builds them">Who builds a class?</SceneTitle>
      {!summary && (
        <>
          <Box x={200} y={260} w={260} h={80} label={custom ? 'Registered' : 'type'} sub={custom ? 'your metaclass' : 'the metaclass'} mono labelSize="sm" tone={custom ? 'accent' : 'info'} fill="soft" glow={c.at(5) && !c.at(6)} show={c.at(1)} />
          <Box x={200} y={450} w={260} h={80} label="Point" sub="a class (an object)" mono labelSize="sm" tone={card === 3 ? 'success' : 'ink'} fill={card === 3 ? 'soft' : 'surface'} glow={card === 3} show={c.at(1)} />
          <Box x={200} y={640} w={260} h={80} label="p" sub="an instance" mono labelSize="sm" tone="ink" show={c.at(1)} />
          <Arrow from={[200, 302]} to={[200, 408]} label="builds" labelOffset={-40} show={c.at(1)} trim={0} />
          <Arrow from={[200, 492]} to={[200, 598]} label="builds" labelOffset={-40} show={c.at(1)} trim={0} />
          {cards.map((cd, i) => (
            <Box key={i} x={700} y={250 + i * 105} w={500} h={84} label={cd.t} sub={cd.s} mono labelSize="xs" tone={card === i + 1 ? 'accent' : 'muted'} fill={card === i + 1 ? 'soft' : 'surface'} glow={card === i + 1} show={c.at(2)} />
          ))}
          <Label x={700} y={175} size="sm" mono tone="muted" show={c.at(2)}>
            class Point:  x = 1
          </Label>
          <Label x={700} y={590} size="sm" tone="info" wrap={520} show={c.during(5, 6)}>
            its __new__ runs once for every class built with it: register it, or check it
          </Label>
          <Label x={700} y={680} size="sm" tone="success" wrap={520} show={c.at(6) && !c.at(7)}>
            when the class statement runs, not when instances are made
          </Label>
          <Label x={700} y={590} size="sm" tone="warning" wrap={520} show={c.at(7)}>
            usually simpler: __init_subclass__ or a class decorator
          </Label>
        </>
      )}
      {summary && (
        <>
          <Label x={500} y={250} size="lg" weight={650} tone="ink">
            A metaclass is the class of a class
          </Label>
          <Label x={500} y={350} size="md" tone="accent" wrap={820}>
            type is the default. A class statement runs its body into a dict, then asks the metaclass to build the class
          </Label>
          <Label x={500} y={470} size="sm" tone="muted" wrap={780}>
            for registering or checking subclasses, try __init_subclass__ or a class decorator first
          </Label>
        </>
      )}
    </>
  );
}

export default defineChapter({
  title: 'Who builds a class?',
  steps: [
    { caption: 'A class is an object too, and every object has a type. So what is the type of a class? It is called a **metaclass**.' },
    { caption: 'An instance `p` is built by its class `Point`. In the same way, the class `Point` is built by `type`, the default **metaclass**. Each arrow says "builds".', duration: 8500 },
    { caption: 'What does `class Point: x = 1` really do? Step 1: Python runs the class body and collects the names it defines into a **dict**.', duration: 8000 },
    { caption: 'Step 2: it calls the metaclass with the class name, the base classes and that dict: `type(\'Point\', (object,), {\'x\': 1})`. The metaclass builds the class.', duration: 9000 },
    { caption: 'Step 3: the new class object is bound to the name `Point`. The `class` statement is just a call to the metaclass.', duration: 8000 },
    {
      caption: 'You can supply your own metaclass, a class that inherits from `type`. Here `Registered` replaces `type`, and its `__new__` method runs when a class is built with it.',
      duration: 9000,
      checkpoint: {
        prompt: 'When does the metaclass\'s `__new__` run?',
        options: ['Every time an instance of the class is created', 'Once, when the class itself is created'],
        answer: 1,
        explanation: 'A metaclass builds classes. Its __new__ runs when a class statement executes, not when instances are made.',
      },
    },
    { caption: 'It runs once, when the class statement executes. That makes it a place to **register** every class automatically, or to check that each class follows a rule.', duration: 9000 },
    { caption: 'But metaclasses are hard to combine with other libraries. Usually something simpler works: `__init_subclass__` (a method Python calls for each new subclass) or a class decorator.', duration: 9500 },
    { caption: 'Remember: a metaclass is the class of a class, and `type` is the default. A `class` statement runs its body into a dict, then calls the metaclass to build the class.', duration: 9500 },
  ],
  Scene,
});

'use client';
import { Box, Label, SceneTitle, defineChapter, useLessonClock } from '@/lesson';

interface Card {
  v: string;
  step: number;
  truthy: boolean;
  slot: number;
}

const CARDS: Card[] = [
  { v: 'False', step: 1, truthy: false, slot: 0 },
  { v: 'True', step: 1, truthy: true, slot: 0 },
  { v: '0', step: 2, truthy: false, slot: 1 },
  { v: '5', step: 2, truthy: true, slot: 1 },
  { v: '""', step: 3, truthy: false, slot: 2 },
  { v: '"a"', step: 3, truthy: true, slot: 2 },
  { v: '[]', step: 4, truthy: false, slot: 3 },
  { v: 'None', step: 4, truthy: false, slot: 4 },
  { v: '[0]', step: 6, truthy: true, slot: 3 },
  { v: '" "', step: 6, truthy: true, slot: 4 },
];

const binX = (truthy: boolean) => (truthy ? 750 : 250);
const slotPos = (truthy: boolean, slot: number) => ({
  x: binX(truthy) + ((slot % 3) - 1) * 125,
  y: 530 + Math.floor(slot / 3) * 85,
});

function Scene() {
  const c = useLessonClock();
  const trap = c.at(7);
  return (
    <>
      <SceneTitle sub="any value can stand in for True or False">Truthiness</SceneTitle>

      <Label x={500} y={190} size="md" mono show={c.during(0, 0)}>
        if items:   ← items is a list, not a bool
      </Label>

      {CARDS.map((card, i) => {
        const sorted = c.at(card.step);
        const pos = sorted ? slotPos(card.truthy, card.slot) : { x: 86 + i * 92, y: 200 };
        const moving = c.during(card.step, card.step);
        return (
          <Box
            key={card.v}
            x={pos.x}
            y={pos.y}
            w={sorted ? 110 : 84}
            h={60}
            mono
            labelSize="sm"
            label={card.v}
            tone={moving ? 'accent' : sorted ? (card.truthy ? 'success' : 'muted') : 'ink'}
            glow={moving && card.step === 6}
            show={c.at(1)}
          />
        );
      })}

      <Box x={500} y={330} w={220} h={74} mono label="bool(x)" tone="accent" fill="soft" show={c.during(1, 6)} />
      <Box x={250} y={570} w={420} h={210} dashed tone="muted" fill="none" show={c.at(1)} />
      <Box x={750} y={570} w={420} h={210} dashed tone="success" fill="none" show={c.at(1)} />
      <Label x={250} y={445} size="md" weight={620} tone="muted" show={c.at(1)}>
        falsy
      </Label>
      <Label x={750} y={445} size="md" weight={620} tone="success" show={c.at(1)}>
        truthy
      </Label>

      <Label x={500} y={715} size="sm" tone="muted" wrap={880} show={c.during(2, 2)}>
        zero is falsy; every other number (even -1) is truthy
      </Label>
      <Label x={500} y={715} size="sm" tone="muted" wrap={880} show={c.during(3, 4)}>
        empty is falsy; None means "nothing", so it is falsy too
      </Label>
      <Label x={500} y={715} size="sm" tone="success" wrap={880} show={c.during(6, 6)}>
        [0] has one item; " " has one character: not empty → truthy
      </Label>

      <Label x={500} y={190} size="md" mono tone="danger" show={trap}>
        [] == False   →  False
      </Label>
      <Label x={500} y={250} size="md" mono tone="success" show={trap}>
        bool([])      →  False
      </Label>
      <Label x={500} y={315} size="sm" tone="muted" wrap={880} show={c.during(7, 7)}>
        == compares values; if asks for truthiness
      </Label>
      <Label x={500} y={315} size="sm" tone="muted" wrap={880} show={c.at(8)}>
        {'write if items:  — not if len(items) > 0 or if x == True'}
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'The truth gate',
  steps: [
    { caption: '`if` and `while` do not need a boolean. `if items:` works when `items` is a list. So how does Python decide whether a list counts as true? This is called **truthiness**.' },
    { caption: 'Picture a gate: `bool(x)`. Every value passes through it and comes out **falsy** (counts as false) or **truthy** (counts as true). The booleans go straight through: `False` left, `True` right.' },
    { caption: 'Numbers: **zero** is falsy. Every other number is truthy, including negative ones like -1.' },
    { caption: 'Strings: the **empty** string `""` is falsy. Any string with at least one character is truthy.' },
    { caption: 'The empty list `[]` is falsy, and so are the other empty containers: `()`, `{}`, `set()`. `None`, the "no value" value, is falsy too.' },
    {
      caption: 'The pattern: "nothing" or "empty" is falsy, everything else is truthy. Now two tricky ones: `[0]` and `" "`.',
      checkpoint: {
        prompt: 'Are [0] (a list holding zero) and " " (a string holding a space) truthy or falsy?',
        options: ['Both falsy', 'Both truthy', '[0] falsy, " " truthy'],
        answer: 1,
        explanation: 'Truthiness of a container depends only on whether it is empty. [0] has one item and " " has one character, so both are truthy. What is inside does not matter.',
      },
    },
    { caption: 'Both are **truthy**. A container is judged only by whether it is empty, not by what is inside. `[0]` has one item; `" "` has one character.', duration: 7000 },
    { caption: 'A classic trap: is `[]` equal to `False`? `[] == False` is **False**: `==` compares values, and a list is not the boolean False. But `bool([])` is False, so `if []:` skips its block. Equality and truthiness are different questions.', duration: 9000 },
    { caption: 'So write `if items:` rather than `if len(items) > 0:`, and never `if x == True:`. One warning: `if count:` treats a real count of 0 as "missing", so test `count is not None` when zero is valid.', duration: 8500 },
  ],
  Scene,
});

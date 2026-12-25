'use client';
import { Box, Cells, Label, Pointer, SceneTitle, defineChapter, useLessonClock } from '@/lesson';

const LAMP_Y = 290;
const lampX = (n: number, i: number) => 500 + (i - (n - 1) / 2) * 180;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const lamps: boolean[] = s <= 1 ? [false, true, false] : s === 2 ? [true, true, true] : [];
  const lampPhase = s <= 4;
  const listText = s <= 1 ? '[False, True, False]' : s === 2 ? '[True, True, True]' : '[]';
  const anyOut = s <= 2 ? 'True' : s === 3 ? '?' : 'False';
  const allOut = s === 0 ? '' : s <= 1 ? 'False' : s === 2 ? 'True' : s === 3 ? '?' : 'True';
  return (
    <>
      <SceneTitle sub="walk a collection, return one value">any, all, sum, min, max</SceneTitle>

      {/* lamps */}
      <Label x={500} y={190} size="sm" mono tone="muted" show={lampPhase}>
        {`checks = ${listText}`}
      </Label>
      {lamps.map((on, i) => (
        <Box
          key={`${s >= 2 ? 'b' : 'a'}${i}`}
          x={lampX(lamps.length, i)}
          y={LAMP_Y}
          w={150}
          h={84}
          radius={42}
          mono
          labelSize="sm"
          label={on ? 'True' : 'False'}
          sub={on ? 'on' : 'off'}
          tone={on ? 'warning' : 'faint'}
          fill={on ? 'soft' : 'surface'}
          glow={on && s <= 1}
        />
      ))}
      <Box x={500} y={LAMP_Y} w={300} h={84} dashed mono labelSize="sm" label="no lamps at all" tone="faint" fill="none" show={c.during(3, 4)} />

      <Pointer x={lampX(3, 1)} y={LAMP_Y + 50} dir="up" label="any stops here" tone="success" show={c.during(0, 0)} />
      <Pointer x={lampX(3, 0)} y={LAMP_Y + 50} dir="up" label="all stops here" tone="danger" show={c.during(1, 1)} />

      <Box x={300} y={540} w={330} h={84} mono labelSize="md" label={`any → ${anyOut}`} tone={anyOut === 'True' ? 'success' : anyOut === '?' ? 'accent' : 'danger'} fill="soft" glow={s === 4} show={lampPhase} />
      <Label x={300} y={610} size="xs" tone="faint" show={lampPhase}>
        at least one on?
      </Label>
      <Box x={700} y={540} w={330} h={84} mono labelSize="md" label={`all → ${allOut}`} tone={allOut === 'True' ? 'success' : allOut === '?' ? 'accent' : 'danger'} fill="soft" glow={s === 4} show={lampPhase && s >= 1} />
      <Label x={700} y={610} size="xs" tone="faint" show={lampPhase && s >= 1}>
        every one on?
      </Label>
      <Label x={500} y={680} size="sm" weight={620} tone="accent" wrap={900} show={s === 4}>
        any: no lamp is on. all: no lamp is off, so nothing breaks the rule
      </Label>

      {/* sum / min / max */}
      <Label x={500} y={190} size="sm" mono tone="muted" show={s >= 5}>
        {s >= 6 ? 'nums = []' : 'nums = [3, 8, 1]'}
      </Label>
      <Cells x={383} y={280} values={[3, 8, 1]} keys={['a', 'b', 'c']} highlight={{ 1: 'success', 2: 'info' }} show={s === 5} />
      <Box x={500} y={280} w={240} h={80} dashed mono labelSize="sm" label="empty" tone="faint" fill="none" show={s >= 6} />
      <Box x={210} y={460} w={260} h={80} mono labelSize="md" label={s >= 6 ? 'sum → 0' : 'sum → 12'} tone="ink" fill="soft" show={s >= 5} />
      <Box x={500} y={460} w={260} h={80} mono labelSize="md" label={s >= 6 ? 'min → error' : 'min → 1'} tone={s >= 6 ? 'danger' : 'info'} fill="soft" show={s >= 5} />
      <Box x={790} y={460} w={260} h={80} mono labelSize="md" label={s >= 6 ? 'max → error' : 'max → 8'} tone={s >= 6 ? 'danger' : 'success'} fill="soft" show={s >= 5} />
      <Label x={500} y={580} size="sm" mono tone="danger" show={s >= 6}>
        ValueError: nothing to compare
      </Label>
      <Label x={500} y={650} size="sm" mono weight={620} tone="success" show={s >= 6}>
        {'max([], default=0)  →  0'}
      </Label>
      <Label x={500} y={600} size="sm" mono tone="muted" show={s === 5}>
        {'max(words, key=len)  →  the longest word'}
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Boil a list down to one value',
  steps: [
    { caption: 'Think of each item as a lamp: on if it is true, off if it is false. `any` asks "is **at least one** lamp on?". It finds the second lamp on, answers `True` and stops looking.' },
    { caption: '`all` asks "is **every** lamp on?". The first lamp is already off, so it answers `False` and stops right there.' },
    { caption: 'With every lamp on, both agree: `any` is `True` and `all` is `True`. Items need not be booleans: `0`, `""`, `None` and empty collections count as off; most other values count as on.', duration: 9000 },
    {
      caption: 'Now the edge case interviewers love: an **empty** list. There are no lamps at all.',
      checkpoint: {
        prompt: 'What are any([]) and all([])?',
        options: ['False and False', 'False and True', 'True and True', 'Both raise an error'],
        answer: 1,
        explanation: 'any([]) is False because no lamp is on. all([]) is True because no lamp is off: there is no counterexample.',
      },
    },
    { caption: '`any([])` is `False`: no lamp is on. `all([])` is `True`: no lamp is **off**, so nothing breaks the rule. `all` only says False when it finds a counterexample.', duration: 9000 },
    { caption: 'Three more one-word loops: `sum` adds the items (12), `min` finds the smallest (1), `max` the largest (8). With `key=len`, `max` compares lengths instead.' },
    { caption: 'On an empty list `sum` is 0, but `min` and `max` have no answer and raise `ValueError`. Pass a fallback with `default=`: `max([], default=0)` returns 0.', duration: 8500 },
  ],
  Scene,
});

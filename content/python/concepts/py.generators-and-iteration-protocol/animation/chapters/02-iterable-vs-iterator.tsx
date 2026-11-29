'use client';
import { Arrow, Box, CodeBlock, Label, SceneTitle, Split, defineChapter, useLessonClock } from '@/lesson';

function Scene() {
  const c = useLessonClock();
  const twice = c.at(5);
  return (
    <>
      <SceneTitle sub="two roles, two special methods">Iterable vs iterator</SceneTitle>
      {!twice && (
        <Split
          y={150}
          h={520}
          leftTitle="ITERABLE"
          rightTitle="ITERATOR"
          leftTone="ink"
          rightTone="accent"
          left={
            <>
              <Box x={225} y={130} w={300} h={86} label="__iter__()" sub="returns a NEW iterator" mono labelSize="sm" />
              <Label x={225} y={240} size="sm" tone="muted" wrap={380}>
                list, tuple, dict, set, str, range, files — anything you can loop over
              </Label>
              <Box x={225} y={360} w={260} h={70} label="list" mono labelSize="sm" show={c.at(2)} />
              <Label x={225} y={440} size="xs" tone="faint" show={c.at(2)}>
                can be looped many times
              </Label>
            </>
          }
          right={
            <>
              <Box x={225} y={130} w={300} h={86} label="__next__()" sub="next item or StopIteration" mono labelSize="sm" tone="accent" show={c.at(1)} />
              <Box x={225} y={240} w={300} h={70} label="__iter__() → self" mono labelSize="sm" tone="accent" show={c.at(3)} />
              <Box x={225} y={360} w={260} h={70} label="iterator" mono labelSize="sm" tone="accent" show={c.at(2)} />
              <Label x={225} y={440} size="xs" tone="faint" show={c.at(2)}>
                one pass, then exhausted
              </Label>
            </>
          }
        />
      )}
      {!twice && <Arrow from={[400, 510]} to={[590, 510]} label="iter(list)" show={c.at(2)} tone="accent" trim={[0, 6]} />}
      {twice && (
        <>
          <CodeBlock x={60} y={150} w={620} code={`it = iter([1, 2, 3])\nprint(list(it))   # [1, 2, 3]\nprint(list(it))   # []`} highlight={c.pick({ 5: [1], 6: [2], 7: [3] })} focus />
          <Box x={500} y={480} w={380} h={90} label="iterator" sub={c.at(7) ? 'position = 3 → exhausted' : c.at(6) ? 'position = 3' : 'position = 0'} mono labelSize="sm" tone={c.at(7) ? 'danger' : 'accent'} fill="soft" />
          <Label x={500} y={620} size="sm" tone="muted" show={c.at(8)} wrap={820}>
            Iterators are one-shot. Loop over the ITERABLE again (call iter() again) to start over.
          </Label>
        </>
      )}
    </>
  );
}

export default defineChapter({
  title: 'Iterable vs iterator',
  steps: [
    { caption: 'An **iterable** is anything you can loop over. It has a special method, `__iter__()`, that hands out an iterator. Lists, dicts, strings, files, `range` — all iterables.' },
    { caption: 'An **iterator** is the thing that actually walks: `__next__()` returns the next item, or raises `StopIteration` when there is none.' },
    { caption: 'They are different objects. `iter(my_list)` creates a fresh iterator each time — which is why you can loop over the same list again and again.' },
    { caption: 'Iterators also have `__iter__`, returning **themselves**. That is what lets you pass an iterator straight into a `for` loop.' },
    { caption: 'Rule of thumb: an iterable is a **collection-like source**; an iterator is a **one-time cursor** over it.' },
    { caption: 'The consequence that trips people up: take one iterator and consume it twice.' },
    { caption: '`list(it)` drains it: `[1, 2, 3]`. The iterator’s position is now at the end.' },
    {
      caption: 'The second `list(it)` gives `[]`. Nothing errors — the iterator is simply exhausted and raises `StopIteration` immediately.',
      checkpoint: {
        prompt: '`it = iter([1, 2, 3])`; you call `list(it)` twice. What does the second call return?',
        options: ['`[1, 2, 3]` again', '`[]`', 'It raises `StopIteration` to the caller'],
        answer: 1,
        explanation: '`list()` catches `StopIteration` internally and returns what it collected — nothing. Exhausted iterators stay exhausted.',
      },
    },
    { caption: 'This is a classic bug with generators, `map`, `filter`, `zip` and file objects: they are **iterators**, so the second pass silently sees nothing.' },
  ],
  Scene,
});

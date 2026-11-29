'use client';
import { Box, Callout, CodeBlock, Dim, Label, SceneTitle, Table, defineChapter, useLessonClock } from '@/lesson';

function Scene() {
  const c = useLessonClock();
  const history = c.during(0, 1);
  return (
    <>
      <SceneTitle sub="iteration = walk the entries array, skip holes">Insertion order, guaranteed</SceneTitle>

      <Dim when={c.at(1)} to={0.3}>
        <Box x={200} y={230} w={260} h={96} label="≤ 3.5" sub="arbitrary order" tone="muted" show={history} />
        <Box x={500} y={230} w={260} h={96} label="3.6" sub="ordered: CPython detail" show={history} delay={0.15} />
        <Box x={800} y={230} w={260} h={96} label="3.7+" sub="ordered: language spec" tone="accent" fill="soft" glow={c.during(0, 0)} show={history} delay={0.3} />
      </Dim>

      <Table
        x={60}
        y={360}
        rowH={46}
        colW={[64, 130, 120, 120]}
        columns={['entry', 'hash', 'key', 'value']}
        rows={[
          ['0', '100', '100', "'a'"],
          ['1', 'NULL', 'NULL', 'NULL'],
          ['2', '15', '15', "'c'"],
          ['3', '7', '7', "'z'"],
        ]}
        highlightRows={{ 0: 'accent', 2: 'accent', 3: 'accent' }}
        dimRows={[1]}
        show={c.during(1, 1)}
        label="entries (after chapter 4)"
      />
      <Label x={760} y={440} size="sm" tone="muted" show={c.during(1, 1)}>
        for k in d:
      </Label>
      <Label x={760} y={500} size="lg" mono tone="accent" show={c.during(1, 1)}>
        100, 15, 7
      </Label>
      <Label x={760} y={560} size="xs" tone="faint" show={c.during(1, 1)}>
        hole at entry 1 skipped
      </Label>

      <CodeBlock x={60} y={170} w={880} show={c.during(2, 2)} highlight={[2, 3]} code={"d = {'a': 1, 'b': 2, 'c': 3}\nd['a'] = 9\nlist(d.items())   # [('a', 9), ('b', 2), ('c', 3)]"} />
      <Callout at={[500, 450]} width={760} show={c.during(2, 2)} text="Overwriting a value changes the row in place: the key keeps its position. Only delete + insert moves a key to the end." />

      <CodeBlock
        x={60}
        y={170}
        w={880}
        show={c.during(3, 4)}
        highlight={c.at(4) ? [1, 3] : []}
        code={
          c.at(4)
            ? "{'a': 1, 'b': 2} == {'b': 2, 'a': 1}      # True\nfrom collections import OrderedDict\nOrderedDict(a=1, b=2) == OrderedDict(b=2, a=1)  # False"
            : "{'a': 1, 'b': 2} == {'b': 2, 'a': 1}\nfrom collections import OrderedDict\nOrderedDict(a=1, b=2) == OrderedDict(b=2, a=1)"
        }
      />
      <Callout at={[500, 460]} width={760} show={c.during(4, 4)} tone="success" text="dict equality compares keys and values only. Order is for iteration; OrderedDict is the type whose == is order-sensitive (and it has move_to_end)." />

      <CodeBlock
        x={60}
        y={170}
        w={880}
        show={c.during(5, 5)}
        code={"d = {'a': 1, 'b': 2, 'c': 3}\nd.popitem()         # ('c', 3): the last entry\nlist(reversed(d))   # ['b', 'a']   (3.8+)"}
      />
      <Callout at={[500, 450]} width={760} show={c.during(5, 5)} text="Order is part of the API: popitem() is LIFO, reversed() walks the entries backwards, and **kwargs and class bodies keep their order too." />

      <CodeBlock x={60} y={170} w={880} show={c.at(6)} highlight={c.at(7) ? [2] : [3]} highlightTone={c.at(7) ? 'success' : 'danger'} code={c.at(7) ? 'd = {1: 1}\nfor k in list(d):    # iterate over a snapshot\n    d[k + 1] = 1' : 'd = {1: 1}\nfor k in d:\n    d[k + 1] = 1'} />
      <Label x={500} y={420} size="sm" mono tone="danger" show={c.during(6, 6)}>
        RuntimeError: dictionary changed size during iteration
      </Label>
      <Label x={500} y={420} size="sm" mono tone="success" show={c.at(7)}>
        {'{1: 1, 2: 1}'}
      </Label>
      <Callout at={[500, 560]} width={760} show={c.at(6)} tone={c.at(7) ? 'success' : 'warning'} text={c.at(7) ? 'Snapshot the keys with list(d) when the loop body inserts or deletes. Changing the value of an existing key during iteration is fine.' : 'Inserting during iteration could trigger a resize and rebuild the entries array under the iterator, so CPython detects size changes and raises.'} />
    </>
  );
}

export default defineChapter({
  title: 'Insertion order, guaranteed',
  steps: [
    {
      caption: 'Order has a history. Up to 3.5, dict order was arbitrary. In **3.6** the compact layout made dicts ordered as an implementation detail. In **3.7** it became part of the **language spec**: every Python must keep insertion order.',
      notes: 'The 3.7 guarantee was announced by Guido van Rossum on python-dev (Dec 2017) and documented in the 3.7 “What’s New”. PyPy had ordered dicts since 2015.',
    },
    {
      caption: 'Iteration is a simple loop over the entries array that **skips the NULL holes**. Our dict from chapter 4 iterates as `100, 15, 7`: 7 was deleted and re-inserted, so it is last.',
      notes: 'dictiter_iternextkey walks dk_entries from index 0 to dk_nentries, skipping rows whose value is NULL.',
    },
    {
      caption: 'Assigning to an **existing** key rewrites the value in its row. The key keeps its position: `a` stays first even after `d[\'a\'] = 9`.',
    },
    {
      caption: 'So two dicts with the same items inserted in different orders iterate differently. Are they still equal? And what about `OrderedDict`?',
    },
    {
      caption: '**True** for dicts: order affects iteration, not equality. `OrderedDict` compares order too, so its result is False. Use it when you need order-sensitive comparison or cheap `move_to_end`, e.g. for an LRU cache.',
      duration: 8000,
      checkpoint: {
        prompt: "What does `{'a': 1, 'b': 2} == {'b': 2, 'a': 1}` return?",
        options: ['True', 'False', 'It depends on the hash seed'],
        answer: 0,
        explanation: 'dict.__eq__ compares the (key, value) pairs; order plays no role. OrderedDict, by contrast, compares order too.',
      },
    },
    {
      caption: 'Order is now part of the dict API: `popitem()` removes the **last** entry (LIFO), `reversed(d)` works since 3.8, and `**kwargs` and class namespaces preserve definition order.',
      notes: 'PEP 468 (3.6): **kwargs order preserved. PEP 520 (3.6): class definition order preserved. reversed() on dict and dict views added in 3.8.',
    },
    {
      caption: 'One rule protects the layout: inserting or deleting while iterating could resize the table under the iterator, so CPython raises **RuntimeError: dictionary changed size during iteration**.',
      notes: 'The iterator records ma_used at creation and compares on each step. Deleting and inserting the same number of keys inside one loop can slip past the size check — on 3.12.3 the loop then silently visits only the original count of items. It is still a bug. (Some such cases raise “dictionary keys changed during iteration”, a check added in 3.8; not re-verified here.)',
    },
    {
      caption: 'The fix is to iterate over a **snapshot**, `list(d)`, when the body changes the dict’s size. Updating the value of an existing key is always safe.',
    },
  ],
  Scene,
});

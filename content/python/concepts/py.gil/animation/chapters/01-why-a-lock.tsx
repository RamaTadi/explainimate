'use client';
import { Arrow, Box, Callout, Label, SceneTitle, Split, Timeline, defineChapter, useLessonClock } from '@/lesson';

function Scene() {
  const c = useLessonClock();
  const rc = c.pick({ 0: 1, 1: 2, 2: 1, 6: 2 });
  const race = c.at(3);
  const until = c.pick({ 3: 1, 4: 2, 5: 3, 6: 3 });
  const options = c.at(8);
  return (
    <>
      <SceneTitle sub="every object carries a reference count">Why Python needs a lock</SceneTitle>
      {!options && (
        <>
          <Box x={500} y={230} w={340} h={120} tone={race && c.at(6) ? 'danger' : 'ink'} fill={c.at(6) ? 'soft' : 'surface'} tag="PyObject (a list)">
            <Label x={-90} y={-22} size="sm" tone="muted" anchor="start" mono>
              reference count
            </Label>
            <Label x={110} y={-22} size="lg" mono tone={c.during(1, 2) || c.at(6) ? 'accent' : 'ink'}>
              {String(rc)}
            </Label>
            <Label x={-90} y={26} size="sm" tone="muted" anchor="start" mono>
              ob_type → list
            </Label>
          </Box>
          <Label x={500} y={340} size="sm" tone="muted" show={c.during(1, 2)}>
            {c.at(2) ? 'name deleted → Py_DECREF → 1' : 'b = a → Py_INCREF → 2'}
          </Label>
          <Timeline
            x={60}
            y={410}
            w={880}
            laneH={70}
            domain={[0, 3]}
            show={race}
            until={until}
            ticks={[]}
            labelW={170}
            lanes={[
              { id: 't1', label: 'thread A', segments: [{ start: 0, end: 1, label: 'read 1', tone: 'info' }, { start: 1, end: 2, label: '1 + 1', ghost: true }, { start: 2, end: 3, label: 'write 2', tone: 'info' }] },
              { id: 't2', label: 'thread B', segments: [{ start: 0.15, end: 1.15, label: 'read 1', tone: 'accent' }, { start: 1.15, end: 2.15, label: '1 + 1', ghost: true }, { start: 2.15, end: 2.95, label: 'write 2', tone: 'accent' }] },
            ]}
          />
          <Label x={500} y={600} size="md" tone="danger" show={c.at(6)}>
            Two new references, but the count only went up by one.
          </Label>
          <Callout at={[500, 680]} text="Later, two decrefs reach 0 while one reference still exists → the object is freed under someone’s feet (use-after-free)." show={c.at(7)} tone="danger" width={760} />
        </>
      )}
      {options && (
        <Split
          y={150}
          h={520}
          leftTitle="A LOCK PER OBJECT"
          rightTitle="ONE GLOBAL LOCK"
          leftTone="muted"
          rightTone="accent"
          left={
            <>
              {[0, 1, 2, 3, 4, 5].map((i) => (
                <Box key={i} x={90 + (i % 3) * 130} y={140 + Math.floor(i / 3) * 120} w={100} h={70} label="obj" sub="+ lock" labelSize="sm" />
              ))}
              <Label x={225} y={400} size="sm" tone="muted" wrap={380}>
                Every incref/decref pays for a lock. Easy to deadlock. Slower single-threaded.
              </Label>
            </>
          }
          right={
            <>
              <Box x={225} y={160} w={200} h={80} label="GIL" tone="accent" fill="soft" glow={c.at(9)} />
              <Arrow from={[225, 200]} to={[225, 280]} tone="accent" trim={[0, 6]} />
              <Box x={225} y={320} w={300} h={70} label="all of Python’s objects" sub="and their reference counts" labelSize="sm" />
              <Label x={225} y={430} size="sm" tone="muted" wrap={380}>
                Simple and fast for one thread. Cost: only one thread runs Python at a time.
              </Label>
            </>
          }
        />
      )}
    </>
  );
}

export default defineChapter({
  title: 'Why Python needs a lock',
  steps: [
    { caption: 'Remember from the memory lesson: every object keeps a **reference count**, the number of references pointing at it. Here: one.' },
    { caption: 'Bind a second name, `b = a`, and the count becomes 2. Counts change constantly: on every assignment, function call and list insert.' },
    { caption: 'Delete a name and the count goes down again. When the count hits **0**, the object is freed **immediately**. That is Python’s primary memory management.' },
    { caption: 'Now add **threads**. A thread is a separate line of work inside one program, and the computer can run threads at the same time on different cores. Imagine two threads updating the same count with no lock. Adding 1 is not one step: it is **read, add, write**.', duration: 6000 },
    { caption: 'Thread A reads 1. Before A writes, thread B also reads 1. Both compute 2…' },
    { caption: '…and both write 2. Classic lost update.' },
    {
      caption: 'Two new references were created, but the count only went from 1 to 2. **The count is now wrong.**',
      checkpoint: {
        prompt: 'Two threads each add a reference to an object whose refcount is 1, without any locking. Which final counts are possible?',
        options: ['Only 3', '3 or 2 — an update can be lost', 'Only 2'],
        answer: 1,
        explanation: 'If the read-add-write sequences interleave, one increment is lost and the count ends at 2. If they don’t, it’s 3. Non-deterministic.',
      },
    },
    { caption: 'A count that is too low means the object will be freed while something still points to it: a crash, or silent memory corruption. Refcounts **must** be protected.' },
    { caption: 'Two designs. Lock **every object** — fine-grained, but every incref pays for a lock, deadlocks become possible, and single-threaded code slows down.' },
    {
      caption: 'Or one lock around the **whole interpreter**. That is the **Global Interpreter Lock**, the GIL. It made Python simple and fast for one thread — at the price we will see next.',
    },
  ],
  Scene,
});

'use client';
import { Label, Memory, SceneTitle, Table, defineChapter, useLessonClock, type MemFrame, type MemObject } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   original p1 ink · shallow copy p2 info · deep copy p3 success
 *   the shared list that changes unexpectedly danger · the current statement accent
 */

const PL_X = 430;
const LIST_X = 780;
const Y = { p1: 220, p2: 380, p3: 560, L1: 300, L2: 560 };

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const diagram = s <= 4;

  const l1 = s >= 2 ? '[intro,solo]' : '[intro]';
  const l2 = s >= 4 ? '[intro,solo,outro]' : '[intro,solo]';

  const vars: MemFrame['vars'] = [
    { name: 'p1', ref: 'o1', tone: s === 0 ? 'accent' : undefined },
    ...(s >= 1 ? [{ name: 'p2', ref: 'o2', tone: s === 1 || s === 2 ? ('info' as const) : undefined }] : []),
    ...(s >= 3 ? [{ name: 'p3', ref: 'o3', tone: s >= 3 ? ('success' as const) : undefined }] : []),
  ];
  const objects: MemObject[] = [
    { id: 'o1', x: PL_X, y: Y.p1, type: 'Playlist', value: 'songs •', w: 220, refs: [{ to: 'L1' }] },
    { id: 'L1', x: LIST_X, y: Y.L1, type: 'list', value: l1, w: 360, tone: s === 2 ? 'danger' : undefined },
    ...(s >= 1 ? [{ id: 'o2', x: PL_X, y: Y.p2, type: 'Playlist (copy)', value: 'songs •', w: 220, tone: s === 1 || s === 2 ? ('info' as const) : undefined, refs: [{ to: 'L1' }] }] : []),
    ...(s >= 3
      ? [
          { id: 'o3', x: PL_X, y: Y.p3, type: 'Playlist (deep)', value: 'songs •', w: 220, tone: 'success' as const, refs: [{ to: 'L2' }] },
          { id: 'L2', x: LIST_X, y: Y.L2, type: 'list (copied)', value: l2, w: 360, tone: s === 4 ? ('success' as const) : undefined },
        ]
      : []),
  ];

  const stmt = c.pick<string>({
    0: 'p1 = Playlist("mix", ["intro"])',
    1: 'p2 = copy.copy(p1)   # shallow',
    2: 'p2.songs.append("solo")',
    3: 'p3 = copy.deepcopy(p1)   # deep',
    4: 'p3.songs.append("outro")',
  });
  const result = c.pick<string>({ 0: '', 2: 'print(p1.songs) → [\'intro\', \'solo\']   original changed!', 3: '', 4: 'print(p1.songs) → [\'intro\', \'solo\']   original safe' });

  return (
    <>
      <SceneTitle sub="who gets their own inner objects?">Shallow vs deep copy</SceneTitle>

      <Memory top={190} frameX={60} frameW={190} frames={[{ id: 'names', name: 'names', vars }]} objects={objects} show={diagram} />

      <Label x={500} y={665} size="sm" mono tone="accent" show={diagram}>
        {stmt}
      </Label>
      <Label x={500} y={710} size="sm" mono tone={s === 2 ? 'danger' : 'success'} show={s === 2 || s === 4} delay={0.6}>
        {result}
      </Label>
      <Label x={LIST_X} y={Y.L1 + 70} size="xs" tone="danger" show={s === 1 || s === 2} delay={0.5}>
        one list, two playlists point to it
      </Label>

      <Table
        x={50}
        y={190}
        columns={['', 'new outer object?', 'new inner objects?']}
        colW={[320, 230, 350]}
        rowH={66}
        rows={[
          ['p2 = p1', 'no', 'no'],
          ['copy.copy (shallow)', 'yes', 'no: shared'],
          ['copy.deepcopy (deep)', 'yes', 'yes: all the way down'],
        ]}
        highlightRows={{ 1: 'info', 2: 'success' }}
        show={s === 5}
      />
      <Label x={500} y={500} size="sm" tone="muted" wrap={840} show={s === 5} delay={0.6}>
        Shallow is cheap and fine if inner objects never change. Deep is safe to edit but copies everything.
      </Label>

      <Label x={500} y={380} size="md" wrap={820} show={s === 6} delay={0.2}>
        A shallow copy duplicates the outer object but shares inner objects by reference. A deep copy duplicates everything, so the copy is fully independent.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Copying an object that holds a list',
  steps: [
    { caption: '`p1` refers to a `Playlist` object. Its `songs` field holds a **reference**, a link, to a separate list object `[\'intro\']`.', duration: 9500 },
    { caption: '`copy.copy(p1)` makes a **shallow copy**: a brand-new `Playlist` object. But its `songs` field is copied as a reference, so it points to the **same list** as `p1`.', duration: 11500 },
    {
      caption: 'Append through the copy: `p2.songs.append("solo")`. There is only one list, so `p1.songs` now shows `[\'intro\', \'solo\']` too. The "copy" changed the original.',
      duration: 12000,
      checkpoint: {
        prompt: 'p2 is a shallow copy of p1. After p2.songs.append("solo"), what is p1.songs?',
        options: ["['intro']", "['intro', 'solo']", 'an error'],
        answer: 1,
        explanation: 'A shallow copy shares the inner list. `p1.songs` and `p2.songs` are the same list object, so the append is visible through both.',
      },
    },
    { caption: '`copy.deepcopy(p1)` makes a **deep copy**: a new `Playlist` **and** a new list with the same items. Nothing that can change is shared any more.', duration: 10500 },
    { caption: '`p3.songs.append("outro")` changes only the copied list. `p1.songs` is still `[\'intro\', \'solo\']`: the deep copy is fully independent.', duration: 10000 },
    { caption: 'Three levels. Assignment copies nothing, it adds a name. A shallow copy makes a new outer object but shares the inner ones. A deep copy duplicates everything, at more time and memory.', duration: 11500 },
    { caption: 'The interview answer: a shallow copy duplicates the outer object but shares its inner objects by reference; a deep copy recursively duplicates everything, so changes to nested data never leak between them.', duration: 10000 },
  ],
  Scene,
});

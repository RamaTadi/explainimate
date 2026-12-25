'use client';
import { Arrow, Box, CodeBlock, Label, SceneTitle, defineChapter, useLessonClock } from '@/lesson';
import type { Tone } from '@/lesson';

const BARE = `class Playlist:
    def __init__(self, songs):
        self.songs = songs

p = Playlist(["Hey", "Yo", "Ok"])`;

const FULL = `class Playlist:
    def __init__(self, songs):
        self.songs = songs
    def __len__(self):
        return len(self.songs)
    def __getitem__(self, i):
        return self.songs[i]
    def __contains__(self, song):
        return song in self.songs

p = Playlist(["Hey", "Yo", "Ok"])`;

const RX = 790;

interface Row {
  step: number;
  y: number;
  expr: string;
  call: string;
  result: string;
  lines: number[];
}
const ROWS: Row[] = [
  { step: 1, y: 220, expr: 'len(p)', call: 'p.__len__()', result: '3', lines: [4, 5] },
  { step: 2, y: 370, expr: 'p[0]', call: 'p.__getitem__(0)', result: "'Hey'", lines: [6, 7] },
  { step: 3, y: 520, expr: '"Yo" in p', call: 'p.__contains__("Yo")', result: 'True', lines: [8, 9] },
];

function Scene() {
  const c = useLessonClock();
  const highlight = c.pick<number[]>({ 0: [5], 1: [4, 5], 2: [6, 7], 3: [8, 9], 4: [], 5: [4, 6, 8] });
  return (
    <>
      <SceneTitle sub="len(), [] and in call special methods on your object">Container protocols</SceneTitle>
      <CodeBlock x={30} y={150} w={540} lineH={38} code={c.at(1) ? FULL : BARE} highlight={highlight} focus={c.during(1, 3)} />

      {/* hook: a plain class */}
      <Label x={RX} y={240} size="md" mono tone="ink" show={c.during(0, 0)}>
        len(p)
      </Label>
      <Box x={RX} y={350} w={390} h={110} tone="danger" fill="soft" show={c.during(0, 0)} />
      <Label x={RX} y={350} size="sm" mono tone="danger" wrap={360} show={c.during(0, 0)}>
        {"TypeError: object of type 'Playlist' has no len()"}
      </Label>

      {/* the three routes */}
      {ROWS.map((r) => {
        const on = c.at(r.step);
        const current = c.during(r.step, r.step) || c.at(5);
        const tone: Tone = current ? 'accent' : 'muted';
        return (
          <g key={r.expr}>
            <Label x={600} y={r.y} size="md" mono weight={620} anchor="start" tone={current ? 'ink' : 'muted'} show={on && !c.during(4, 4)}>
              {r.expr}
            </Label>
            <Label x={990} y={r.y + 72} size="sm" mono weight={620} anchor="end" tone={c.at(5) ? 'success' : 'muted'} show={on && !c.during(4, 4)}>
              {`→ ${r.result}`}
            </Label>
            <Arrow from={[625, r.y + 22]} to={[625, r.y + 52]} tone={tone} show={on && !c.during(4, 4)} />
            <Label x={600} y={r.y + 72} size="sm" mono tone={tone} anchor="start" show={on && !c.during(4, 4)}>
              {r.call}
            </Label>
          </g>
        );
      })}

      {/* checkpoint step: for loop */}
      <Label x={RX} y={260} size="md" mono tone="ink" show={c.during(4, 4)}>
        {'"Zz" in p'}
      </Label>
      <Arrow from={[RX, 290]} to={[RX, 340]} tone="accent" show={c.during(4, 4)} />
      <Label x={RX} y={370} size="sm" mono tone="accent" show={c.during(4, 4)}>
        {'p.__contains__("Zz")'}
      </Label>
      <Label x={RX} y={440} size="md" mono weight={620} tone="success" show={c.during(4, 4)}>
        → False
      </Label>
      <Label x={RX} y={530} size="sm" tone="muted" wrap={380} show={c.during(4, 4)}>
        your method decides the answer: here, a plain list search
      </Label>

      <Label x={RX} y={660} size="sm" weight={620} tone="accent" wrap={400} show={c.at(5)}>
        the syntax only asks: does the object have the method?
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Syntax becomes method calls',
  steps: [
    { caption: 'A plain `Playlist` class keeps its songs in a list. But `len(p)` fails with a **TypeError**: Python does not know how to measure our object.' },
    { caption: 'Add `__len__`. Now `len(p)` works: Python **translates** it into the method call `p.__len__()`, which returns 3.', duration: 7500 },
    { caption: 'Add `__getitem__`. `p[0]` becomes `p.__getitem__(0)`. The index is passed through, so `p[-1]` and slices work too.' },
    { caption: 'Add `__contains__`. `"Yo" in p` becomes `p.__contains__("Yo")`, which returns `True`.' },
    {
      caption: '`"Zz" in p` calls the same method with `"Zz"`. Our method searches the list and finds nothing, so the answer is `False`.',
      checkpoint: {
        prompt: 'What does "Zz" in p give?',
        options: ['False: __contains__ searches the songs', 'TypeError: in only works on lists', 'True: any string is accepted'],
        answer: 0,
        explanation: 'in calls p.__contains__("Zz"), which runs song in self.songs on the list and returns False.',
      },
    },
    { caption: 'Each piece of syntax is routed to one **special method**. Together they are the **container protocol**. `len` never checks "is this a list?"; it only needs `__len__`. That is why your class can work just like a list.', duration: 9500 },
  ],
  Scene,
});

'use client';
import { Arrow, Box, Cells, Label, SceneTitle, Table, defineChapter, useLessonClock } from '@/lesson';
import type { Tone } from '@/lesson';

const SX = [230, 500, 770];
const PARAMS = ['name', 'nights', 'room'];

function Scene() {
  const c = useLessonClock();
  const listPart = c.during(0, 2);
  const dictPart = c.during(3, 4);
  const spread = listPart || dictPart;
  const wall = c.during(5, 8);
  const filled = (listPart && c.at(1)) || c.during(4, 4);
  const sockTone = (i: number): Tone => (dictPart ? (i === 0 ? 'accent' : 'warning') : 'accent');
  const vals = ['"Ada"', '3', '"twin"'];
  return (
    <>
      <SceneTitle sub="stars spread values in a call; a bare * walls off keywords">Spreading and keyword-only</SceneTitle>

      {/* spread a list */}
      <Label x={500} y={175} size="md" mono weight={620} tone="accent" show={spread}>
        {dictPart ? 'book("Ada", **opts)' : c.at(1) ? 'book(*args)' : 'args = ["Ada", 3, "twin"]'}
      </Label>
      <Cells values={vals} x={165} y={300} cell={130} gap={140} indices={false} label="args (one list)" show={listPart} />
      <Table columns={['key', 'value']} rows={[['"nights"', '3'], ['"room"', '"twin"']]} x={540} y={250} colW={[160, 160]} rowH={44} label="opts (one dict)" show={dictPart} />
      {PARAMS.map((p, i) => (
        <Box key={p} x={SX[i]!} y={470} w={220} h={100} mono label={filled ? (dictPart && i > 0 ? `${p}=${vals[i]}` : vals[i]!) : ''} labelSize={dictPart && i > 0 ? 'sm' : 'md'} tag={p} dashed={!filled} tone={filled ? sockTone(i) : 'faint'} fill={filled ? 'soft' : 'none'} show={spread} />
      ))}
      {PARAMS.map((p, i) => (
        <Arrow key={`l-${p}`} from={[SX[i]!, 370]} to={[SX[i]!, 415]} tone="accent" show={c.during(1, 1)} />
      ))}
      {PARAMS.slice(1).map((p, i) => (
        <Arrow key={`d-${p}`} from={[i === 0 ? 600 : 780, 386]} to={[SX[i + 1]!, 415]} tone="warning" show={c.during(4, 4)} />
      ))}
      <Label x={500} y={610} size="sm" weight={620} tone="muted" wrap={900} show={c.during(1, 1)}>
        same as typing book("Ada", 3, "twin"): one argument per item
      </Label>
      <Label x={500} y={610} size="sm" weight={620} tone="danger" wrap={900} show={c.during(2, 2)}>
        {"book(*[\"Ada\", 3])  →  TypeError: missing 1 required positional argument: 'room'"}
      </Label>
      <Label x={500} y={610} size="sm" weight={620} tone="muted" wrap={900} show={c.during(4, 4)}>
        each entry becomes key=value; keys must match parameter names
      </Label>

      {/* keyword-only */}
      <Label x={500} y={190} size="md" mono weight={620} tone="ink" show={wall}>
        {'def connect(host, *, timeout=10, retries=3):'}
      </Label>
      <Box x={200} y={330} w={200} h={90} mono label="host" tone="accent" fill="soft" tag="positional OK" show={wall} />
      <Box x={370} y={330} w={14} h={170} tone="danger" fill="solid" radius={4} glow={c.during(6, 6)} show={wall} />
      <Box x={560} y={330} w={240} h={90} mono label="timeout" tone="warning" fill="soft" tag="by name only" show={wall} />
      <Box x={830} y={330} w={240} h={90} mono label="retries" tone="warning" fill="soft" tag="by name only" show={wall} />
      <Label x={370} y={450} size="xs" tone="danger" show={wall}>
        bare *
      </Label>
      <Label x={500} y={530} size="md" mono tone={c.during(7, 7) ? 'danger' : 'muted'} show={c.during(6, 7)}>
        {'connect("db", 5)'}
      </Label>
      <Label x={500} y={590} size="sm" mono tone="danger" wrap={900} show={c.during(7, 7)}>
        TypeError: connect() takes 1 positional argument but 2 were given
      </Label>
      <Label x={500} y={530} size="md" mono tone="success" show={c.during(8, 8)}>
        {'connect("db", timeout=5, retries=2)'}
      </Label>
      <Label x={500} y={590} size="sm" tone="muted" wrap={900} show={c.during(8, 8)}>
        the call says which number is which, and stays valid if options are reordered
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Fan out, and wall off',
  steps: [
    { caption: 'Your values already sit in a list: `args = ["Ada", 3, "twin"]`. `book` wants three separate arguments, not one list.' },
    { caption: '`book(*args)`: the star **spreads** the list, one argument per item, in order. It is exactly the same as typing `book("Ada", 3, "twin")`.' },
    { caption: 'After spreading, the call is checked as usual. Spread a list that is one item short, and `room` is missing: `TypeError`.' },
    { caption: 'Two stars spread a **dict** into keyword arguments. `opts = {"nights": 3, "room": "twin"}` holds the options.' },
    { caption: '`book("Ada", **opts)` becomes `book("Ada", nights=3, room="twin")`. Each key must match a parameter name, or Python reports an unexpected keyword.' },
    { caption: 'Stars have one more job, in a **definition**. In `def connect(host, *, timeout=10, retries=3):` the lone `*` has no name. It is a wall.' },
    { caption: 'Everything right of the wall is **keyword-only**: it can be passed by name only. Someone calls `connect("db", 5)`.' },
    { caption: 'A `TypeError`: connect takes only 1 positional argument. The 5 has no socket it may fill by position.', checkpoint: {
          prompt: 'What happens?',
          options: ['timeout becomes 5', 'retries becomes 5', 'TypeError: too many positional arguments'],
          answer: 2,
          explanation: 'Only host accepts a positional value. timeout and retries sit behind the bare *, so they must be named.',
        } },
    { caption: '`connect("db", timeout=5, retries=2)` works and reads clearly. No swapped numbers, and the call keeps working if the author reorders or adds options. Put a bare `*` before options and flags.', duration: 9000 },
  ],
  Scene,
});

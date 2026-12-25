'use client';
import { Arrow, Box, Label, SceneTitle, Split, defineChapter, useLessonClock } from '@/lesson';
import type { Tone } from '@/lesson';

// A simplified picture of the byte stream: one box per piece of the recipe.
const TOKENS = ['dict', "'ada'", 'list', '90', '85', "'tags'", 'set', "'py'", "'sql'"];
const TOK_W = TOKENS.map((t) => t.length * 15 + 26);
const GAP = 8;
const TOTAL = TOK_W.reduce((a, b) => a + b, 0) + GAP * (TOKENS.length - 1);
const TOK_X = TOK_W.map((w, i) => 500 - TOTAL / 2 + TOK_W.slice(0, i).reduce((a, b) => a + b + GAP, 0) + w / 2);

function Graph({ x, tone, show, glow }: { x: number; tone: Tone; show: boolean; glow?: boolean }) {
  return (
    <>
      <Box x={x} y={250} w={150} h={64} mono labelSize="sm" label="dict" tone={tone} fill="soft" glow={glow} show={show} />
      <Arrow from={[x - 30, 282]} to={[x - 95, 350]} tone="muted" show={show} />
      <Arrow from={[x + 30, 282]} to={[x + 95, 350]} tone="muted" show={show} />
      <Box x={x - 105} y={385} w={150} h={64} mono labelSize="sm" label="[90, 85]" tag="list" show={show} />
      <Box x={x + 115} y={385} w={200} h={64} mono labelSize="sm" label="{'py','sql'}" tag="set" show={show} />
    </>
  );
}

function Scene() {
  const c = useLessonClock();
  const flow = c.during(0, 4);
  const stream = c.during(1, 4);
  return (
    <>
      <SceneTitle sub="flatten an object to bytes, store it, rebuild it later">Pickling</SceneTitle>

      <Label x={240} y={175} size="sm" weight={620} tone="muted" show={flow}>
        scores (in memory)
      </Label>
      <Graph x={240} tone="accent" show={flow} />

      {/* the byte stream */}
      <Label x={260} y={470} anchor="start" size="sm" mono tone="accent" show={c.during(1, 2)}>
        pickle.dumps(scores)
      </Label>
      <Arrow from={[240, 420]} to={[240, 520]} tone="accent" show={c.during(1, 1)} />
      {TOKENS.map((t, i) => (
        <Box key={t} x={TOK_X[i] ?? 0} y={570} w={TOK_W[i] ?? 0} h={56} mono labelSize="sm" label={t} tone={c.at(3) ? 'success' : 'ink'} show={stream} delay={i * 0.05} />
      ))}
      <Label x={500} y={640} size="sm" tone="faint" show={c.during(1, 1)}>
        bytes: a flat recipe for rebuilding (simplified)
      </Label>
      <Box x={500} y={575} w={TOTAL + 40} h={110} dashed tone="info" fill="none" tag="scores.pkl   open(..., 'wb')" show={c.during(2, 4)} />
      <Label x={500} y={665} size="sm" tone="info" show={c.during(2, 2)}>
        saved to disk; pickle.load(f) with 'rb' reads it back later
      </Label>

      {/* rebuilt */}
      <Label x={740} y={470} anchor="end" size="sm" mono tone="success" show={c.during(3, 4)}>
        pickle.loads(data)
      </Label>
      <Arrow from={[760, 520]} to={[760, 420]} tone="success" show={c.during(3, 3)} />
      <Label x={760} y={175} size="sm" weight={620} tone="muted" show={c.during(3, 4)}>
        back (a new object)
      </Label>
      <Graph x={760} tone="success" show={c.during(3, 4)} glow={c.during(4, 4)} />
      <Label x={500} y={200} size="sm" mono tone="success" show={c.during(4, 4)}>
        {'== → True'}
      </Label>
      <Label x={500} y={245} size="sm" mono tone="warning" show={c.during(4, 4)}>
        {'is → False'}
      </Label>

      {/* pickle vs json */}
      <Split x={60} y={200} w={880} h={340} leftTitle="pickle" rightTitle="JSON" leftTone="accent" rightTone="info" show={c.during(5, 5)} />
      <Label x={280} y={340} size="sm" tone="ink" wrap={380} show={c.during(5, 5)}>
        bytes; keeps sets, tuples and your own objects; only Python can read it
      </Label>
      <Label x={720} y={340} size="sm" tone="ink" wrap={380} show={c.during(5, 5)}>
        text; any language reads it; only dicts, lists, strings, numbers, booleans, null
      </Label>
      <Label x={500} y={610} size="sm" mono tone="danger" show={c.during(5, 5)}>
        {'json.dumps(scores)  →  TypeError (a set)'}
      </Label>

      {/* danger */}
      <Box x={170} y={330} w={220} h={90} mono labelSize="sm" label="evil.pkl" sub="downloaded" tone="warning" show={c.at(6)} />
      <Arrow from={[285, 330]} to={[595, 330]} tone="danger" show={c.at(6)} />
      <Label x={440} y={300} size="sm" mono tone="danger" show={c.at(6)}>
        pickle.load(f)
      </Label>
      <Box x={790} y={330} w={380} h={90} mono labelSize="sm" label="runs a shell command" sub="while loading" tone="danger" fill="soft" glow show={c.at(6)} />
      <Label x={500} y={470} size="sm" weight={620} tone="danger" wrap={860} show={c.during(6, 6)}>
        a pickle is instructions, not just data: it can call any function as it loads
      </Label>
      <Label x={500} y={480} size="sm" weight={620} tone="success" wrap={860} show={c.at(7)}>
        your own data (a local cache): pickle is fine
      </Label>
      <Label x={500} y={540} size="sm" weight={620} tone="danger" wrap={860} show={c.at(7)}>
        from users, the internet or another team: use JSON instead
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Flatten, store, rebuild',
  steps: [
    { caption: '`scores` is a dict that points to a list and a set. **Serialization** means turning objects like these into something you can store or send.' },
    { caption: '`pickle.dumps(scores)` walks the dict and everything it points to and writes them out, one after another, as a flat run of **bytes**: a recipe for rebuilding them.', duration: 8000 },
    { caption: 'Bytes can go to a file. `pickle.dump(scores, f)` writes them to a file opened with `"wb"` (write binary); `pickle.load(f)` reads them back from `"rb"`.' },
    { caption: '**Unpickling**: `pickle.loads(data)` follows the recipe and builds fresh objects with the same values and types. The set comes back as a set.' },
    {
      caption: 'The result is **equal** to the original but a **new object**: `back == scores` is True, `back is scores` is False.',
      checkpoint: {
        prompt: 'After back = pickle.loads(pickle.dumps(scores)), what are back == scores and back is scores?',
        options: ['True and True', 'True and False', 'False and False'],
        answer: 1,
        explanation: 'Unpickling builds brand-new objects with the same values: equal, but not the same object.',
      },
    },
    { caption: 'Pickle vs JSON. Pickle keeps Python types, even your own classes, but only Python can read it. JSON is text any language reads, but `json.dumps(scores)` fails on the set.', duration: 8500 },
    { caption: 'The danger. A pickle is **instructions**, and they can tell Python to call any function. A crafted file runs the attacker\'s command the moment you call `pickle.load`, before you see the result.', duration: 9000 },
    { caption: 'So the rule: pickle only data you created yourself, such as a local cache. Never unpickle data from users, the internet or another team; use JSON for that.' },
  ],
  Scene,
});

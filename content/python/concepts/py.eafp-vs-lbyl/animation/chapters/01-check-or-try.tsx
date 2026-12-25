'use client';
import { Arrow, Box, CodeBlock, Label, SceneTitle, defineChapter, useLessonClock } from '@/lesson';

const LBYL = `if "port" in config:
    port = config["port"]
else:
    port = 8080`;

const EAFP = `try:
    port = config["port"]
except KeyError:
    port = 8080`;

const RACE = `if os.path.exists(path):
    f = open(path)`;

const RACE_FIX = `try:
    f = open(path)
except FileNotFoundError:
    f = None`;

function Scene() {
  const c = useLessonClock();
  const dict = c.during(0, 3);
  const race = c.during(4, 6);
  const fix = c.during(7, 7);
  return (
    <>
      <SceneTitle sub="check first, or just try and handle the error">EAFP vs LBYL</SceneTitle>

      {/* ---- dict example ---- */}
      <Label x={260} y={150} size="sm" weight={650} tone={c.during(1, 1) ? 'accent' : 'muted'} show={dict}>
        LBYL: look before you leap
      </Label>
      <Label x={740} y={150} size="sm" weight={650} tone={c.during(2, 2) ? 'accent' : 'muted'} show={dict}>
        EAFP: ask forgiveness
      </Label>
      <CodeBlock x={30} y={175} w={460} lineH={38} code={LBYL} show={dict} highlight={c.during(1, 1) ? [1, 2] : []} focus={c.during(1, 1)} />
      <CodeBlock x={510} y={175} w={460} lineH={38} code={EAFP} show={dict} highlight={c.during(2, 2) ? [2, 3] : []} focus={c.during(2, 2)} />

      <Box x={260} y={420} w={320} h={64} label={'"port" in config?'} mono labelSize="sm" tone={c.during(1, 1) ? 'accent' : 'ink'} show={dict && c.at(1)} />
      <Box x={170} y={560} w={160} h={60} label="read it" labelSize="sm" tone="success" show={dict && c.at(1)} />
      <Box x={350} y={560} w={160} h={60} label="use 8080" labelSize="sm" tone="warning" show={dict && c.at(1)} />
      <Arrow from={[220, 452]} to={[180, 530]} tone="success" show={dict && c.at(1)} />
      <Label x={185} y={491} anchor="end" size="xs" tone="success" show={dict && c.at(1)}>yes</Label>
      <Arrow from={[300, 452]} to={[340, 530]} tone="warning" show={dict && c.at(1)} />
      <Label x={335} y={491} anchor="start" size="xs" tone="warning" show={dict && c.at(1)}>no</Label>

      <Box x={740} y={420} w={320} h={64} label={'read config["port"]'} mono labelSize="sm" tone={c.during(2, 2) ? 'accent' : 'ink'} show={dict && c.at(2)} />
      <Box x={650} y={560} w={160} h={60} label="got it" labelSize="sm" tone="success" show={dict && c.at(2)} />
      <Box x={830} y={560} w={160} h={60} label="use 8080" labelSize="sm" tone="warning" show={dict && c.at(2)} />
      <Arrow from={[700, 452]} to={[660, 530]} tone="success" show={dict && c.at(2)} />
      <Label x={665} y={491} anchor="end" size="xs" tone="success" show={dict && c.at(2)}>works</Label>
      <Arrow from={[780, 452]} to={[820, 530]} tone="danger" show={dict && c.at(2)} />
      <Label x={815} y={491} anchor="start" size="xs" tone="danger" show={dict && c.at(2)}>KeyError</Label>

      <Label x={260} y={650} size="sm" tone="muted" wrap={440} show={c.during(3, 3)}>
        two lookups: ask, then read
      </Label>
      <Label x={740} y={650} size="sm" weight={620} tone="success" wrap={440} show={c.during(3, 3)}>
        one lookup: the error is the &quot;no&quot;
      </Label>

      {/* ---- stale check ---- */}
      <CodeBlock x={180} y={150} w={640} lineH={40} code={race ? RACE : RACE_FIX} show={race || fix} highlight={c.pick({ 4: [1], 5: [1], 6: [2], 7: [1, 2, 3] })} highlightTone={c.during(6, 6) ? 'danger' : fix ? 'success' : 'accent'} />
      <Box x={180} y={440} w={260} h={100} label="check" sub="exists? yes" tone="success" fill="soft" show={race} />
      <Arrow from={[310, 440]} to={[370, 440]} tone="faint" show={race && c.at(5)} />
      <Box x={500} y={440} w={260} h={100} label="file deleted" sub="by another program" tone="info" fill="soft" glow={c.during(5, 5)} show={race && c.at(5)} />
      <Arrow from={[630, 440]} to={[690, 440]} tone="faint" show={race && c.at(6)} />
      <Box x={820} y={440} w={260} h={100} label="open(path)" sub="FileNotFoundError" mono tone="danger" fill="soft" glow={c.during(6, 6)} show={race && c.at(6)} />
      <Label x={500} y={540} size="sm" tone="faint" show={race}>
        time →
      </Label>
      <Label x={500} y={620} size="sm" weight={620} tone="danger" wrap={880} show={c.during(6, 6)}>
        the check went stale: it was true, then it was not
      </Label>
      <Box x={500} y={440} w={520} h={100} label="one step: open it" sub="the attempt itself is the check" tone="success" fill="soft" show={fix} />
      <Label x={500} y={570} size="sm" weight={620} tone="success" wrap={880} show={fix}>
        no gap between checking and acting
      </Label>
      <Label x={500} y={650} size="sm" tone="muted" wrap={880} show={fix}>
        LBYL is fine when the check is cheap and nothing can change in between
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Check first, or just try?',
  steps: [
    { caption: 'Same task, two styles: read `config["port"]`, or use 8080 if the key is missing. Left is **LBYL**, look before you leap. Right is **EAFP**, easier to ask forgiveness than permission.' },
    { caption: 'LBYL asks first: is `"port"` in the dictionary? Yes: read it. No: use the default. The check and the action are two separate steps.' },
    { caption: 'EAFP just reads the key inside `try`. If it works, done. If the key is missing, the `KeyError` **is** the "no", and `except` uses the default.' },
    { caption: 'Both give the same result. EAFP does the work once and the normal path reads straight through, so Python code usually prefers it.' },
    { caption: 'The bigger reason shows up when the world can change. `os.path.exists(path)` asks whether a file is there. The check says **yes**.' },
    { caption: 'But between the check and the next line, another program deletes the file. Nothing in your code notices.' },
    {
      caption: '`open(path)` raises `FileNotFoundError`, even though the check passed. The check went **stale**: it was true when asked and false when it mattered.',
      duration: 8500,
      checkpoint: {
        prompt: '`os.path.exists(path)` returned True on the line before. Can `open(path)` still fail?',
        options: ['No: the check proved the file is there', 'Yes: the file can change between the check and the open'],
        answer: 1,
        explanation: 'A check only describes the moment it ran. Another program can delete the file in the gap before open runs.',
      },
    },
    { caption: 'EAFP closes the gap: just `open` it inside `try` and handle `FileNotFoundError`. The attempt itself is the check. Use LBYL when the check is cheap and clear and nothing can change in between.' },
  ],
  Scene,
});

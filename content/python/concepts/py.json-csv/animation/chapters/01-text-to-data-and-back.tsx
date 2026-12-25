'use client';
import { Arrow, Box, Label, SceneTitle, Split, defineChapter, useLessonClock } from '@/lesson';

const JSON_TEXT = `'{"name": "Ada", "langs": ["py", "sql"], "admin": true}'`;

function Scene() {
  const c = useLessonClock();
  const jsonPart = c.during(0, 3);
  const tree = c.during(1, 3);
  const csvPart = c.during(4, 6);
  const dictRows = c.at(5);
  return (
    <>
      <SceneTitle sub="plain text in a file, plain Python values in memory">JSON and CSV</SceneTitle>

      {/* JSON text */}
      <Label x={500} y={170} size="sm" weight={620} tone="muted" show={jsonPart}>
        {c.at(3) ? 'json.dumps(data) gives text again' : 'JSON text: just characters'}
      </Label>
      <Box x={500} y={225} w={900} h={70} mono labelSize="sm" label={JSON_TEXT} tone={c.at(3) ? 'success' : 'ink'} fill="soft" glow={c.during(3, 3)} show={jsonPart} />

      <Arrow from={[420, 265]} to={[420, 345]} tone="accent" show={tree} />
      <Label x={400} y={305} anchor="end" size="sm" mono tone="accent" show={tree}>
        json.loads(text)
      </Label>
      <Arrow from={[580, 345]} to={[580, 265]} tone="success" show={c.during(3, 3)} />
      <Label x={600} y={305} anchor="start" size="sm" mono tone="success" show={c.during(3, 3)}>
        json.dumps(data)
      </Label>

      {/* parsed dict */}
      <Box x={420} y={520} w={600} h={300} dashed tone="accent" fill="none" tag="dict" show={tree} />
      {[
        ["'name'", 420],
        ["'langs'", 520],
        ["'admin'", 620],
      ].map(([k, y]) => (
        <Box key={k as string} x={250} y={y as number} w={180} h={64} mono labelSize="sm" label={k as string} tone="muted" show={tree} />
      ))}
      <Box x={520} y={420} w={200} h={64} mono labelSize="sm" label="'Ada'" show={tree} />
      <Box x={455} y={520} w={110} h={64} mono labelSize="sm" label="'py'" tone={c.at(2) && !c.at(3) ? 'accent' : 'ink'} glow={c.during(2, 2)} tag="list" show={tree} />
      <Box x={585} y={520} w={110} h={64} mono labelSize="sm" label="'sql'" show={tree} />
      <Box x={520} y={620} w={200} h={64} mono labelSize="sm" label="True" tone="info" show={tree} />

      <Label x={865} y={420} size="sm" tone="muted" show={c.during(1, 1)}>
        {'{ }  →  dict'}
      </Label>
      <Label x={865} y={480} size="sm" tone="muted" show={c.during(1, 1)}>
        {'[ ]  →  list'}
      </Label>
      <Label x={865} y={540} size="sm" tone="muted" show={c.during(1, 1)}>
        {'true  →  True'}
      </Label>
      <Label x={865} y={600} size="sm" tone="muted" show={c.during(1, 1)}>
        {'null  →  None'}
      </Label>
      <Label x={860} y={500} size="sm" mono tone="accent" show={c.during(2, 2)}>
        {'data["langs"][0]'}
      </Label>
      <Label x={860} y={550} size="sm" mono tone="accent" show={c.during(2, 2)}>
        {"→ 'py'"}
      </Label>
      <Label x={860} y={470} size="sm" mono tone="muted" show={c.during(3, 3)}>
        {'loads ← string'}
      </Label>
      <Label x={860} y={520} size="sm" mono tone="muted" show={c.during(3, 3)}>
        {'load  ← file'}
      </Label>
      <Label x={860} y={570} size="sm" mono tone="muted" show={c.during(3, 3)}>
        {'dump  → file'}
      </Label>

      {/* CSV */}
      <Label x={200} y={190} size="sm" weight={620} tone="muted" show={csvPart}>
        people.csv
      </Label>
      <Box x={200} y={330} w={260} h={220} fill="soft" show={csvPart} />
      <Label x={200} y={330} size="md" mono lineHeight={1.5} tone={dictRows ? 'ink' : 'ink'} show={csvPart}>
        {'name,age\nAda,36\nBo,25'}
      </Label>
      <Arrow from={[345, 330]} to={[445, 330]} tone="accent" show={csvPart} />
      <Label x={680} y={190} size="sm" mono weight={620} tone="accent" show={csvPart}>
        {dictRows ? 'csv.DictReader(f)' : 'csv.reader(f)'}
      </Label>
      <Label x={680} y={260} size="sm" mono tone="muted" show={c.during(4, 4)}>
        {"['name', 'age']"}
      </Label>
      <Label x={680} y={330} size="sm" mono show={c.during(4, 4)}>
        {"['Ada', '36']"}
      </Label>
      <Label x={680} y={400} size="sm" mono show={c.during(4, 4)}>
        {"['Bo', '25']"}
      </Label>
      <Label x={680} y={290} size="sm" mono show={c.during(5, 6)}>
        {"{'name': 'Ada', 'age': '36'}"}
      </Label>
      <Label x={680} y={370} size="sm" mono show={c.during(5, 6)}>
        {"{'name': 'Bo', 'age': '25'}"}
      </Label>
      <Label x={500} y={520} size="sm" weight={620} tone="muted" wrap={860} show={c.during(4, 4)}>
        each line becomes a list of strings
      </Label>
      <Label x={500} y={520} size="sm" weight={620} tone="muted" wrap={860} show={c.during(5, 5)}>
        the header line becomes the keys: one dict per row
      </Label>
      <Box x={500} y={530} w={520} h={70} mono labelSize="sm" label={"row['age']  is  '36'  (a str)"} tone="warning" fill="soft" glow show={c.during(6, 6)} />
      <Label x={500} y={620} size="sm" mono tone="success" show={c.during(6, 6)}>
        {"int(row['age'])  →  36"}
      </Label>

      {/* which one */}
      <Split x={60} y={200} w={880} h={360} leftTitle="JSON" rightTitle="CSV" leftTone="accent" rightTone="info" show={c.at(7)} />
      <Label x={280} y={330} size="sm" tone="ink" wrap={380} show={c.at(7)}>
        nested data: dicts inside lists inside dicts; keeps numbers, booleans and null
      </Label>
      <Label x={720} y={330} size="sm" tone="ink" wrap={380} show={c.at(7)}>
        flat rows and columns a spreadsheet opens; every value is text
      </Label>
      <Label x={500} y={620} size="sm" mono tone="muted" show={c.at(7)}>
        {'the s in loads / dumps means string'}
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Text to data and back',
  steps: [
    { caption: '**JSON** (JavaScript Object Notation) is a plain-text format. In a file or an API response it is just characters: you cannot index into it yet.' },
    { caption: '`json.loads(text)` **parses** it: reads the text and builds Python objects. A JSON object becomes a **dict**, an array becomes a **list**, `true` becomes `True` and `null` becomes `None`.', duration: 8500 },
    { caption: 'Nesting is kept, so you index into the result like any dict: `data["langs"][0]` is `\'py\'`.' },
    { caption: '`json.dumps(data)` reverses it and returns a JSON string. The `s` means string: `loads`/`dumps` work on strings, while `load`/`dump` read from and write to an open file.', duration: 8500 },
    { caption: '**CSV** (comma-separated values) is a flat table: one row per line, columns split by commas. `csv.reader(f)` turns each line into a **list of strings**.' },
    {
      caption: '`csv.DictReader(f)` uses the header line as keys and gives one dict per row.',
      checkpoint: {
        prompt: "What is row['age'] for Ada?",
        options: ['36, an int', "'36', a str", 'None'],
        answer: 1,
        explanation: 'CSV has no types: every value read from it is a string. Convert with int() before doing maths.',
      },
    },
    { caption: 'Every CSV value is a **string**: `\'36\'`, not `36`. Convert with `int(row["age"])` before doing maths with it.', duration: 8000 },
    { caption: 'Which to use? **JSON** for nested data such as a user with a list of skills. **CSV** for flat rows and columns that a spreadsheet will open.' },
  ],
  Scene,
});

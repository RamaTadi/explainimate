'use client';
import { Box, Brace, CodeBlock, Label, SceneTitle, Table, defineChapter, useLessonClock } from '@/lesson';

const STRINGY = `path = "data" + "/" + "2026" + "/" + "report.json"
ext = path[-3:]`;

const PATHLIB = `from pathlib import Path
p = Path("data") / "2026" / "report.csv"`;

const SEG_Y = 360;

interface Ask {
  code: string;
  result: string;
}

const ASKS: Record<number, Ask> = {
  2: { code: 'p.name', result: "'report.csv'" },
  3: { code: 'p.suffix', result: "'.csv'" },
  4: { code: 'p.parent', result: 'data/2026' },
  5: { code: 'p.exists()', result: 'True or False' },
};

function Scene() {
  const c = useLessonClock();
  const hook = c.during(0, 0);
  const built = c.during(1, 5);
  const table = c.at(6);
  const ask = c.pick<Ask | null>({ 0: null, 2: ASKS[2] ?? null, 3: ASKS[3] ?? null, 4: ASKS[4] ?? null, 5: ASKS[5] ?? null, 6: null });
  return (
    <>
      <SceneTitle sub="build a path from parts, then ask it questions">Paths: pathlib and os</SceneTitle>

      {/* hook: string gluing */}
      <CodeBlock x={60} y={150} w={880} lineH={42} code={STRINGY} show={hook} highlight={[2]} highlightTone="danger" />
      <Label x={500} y={340} size="md" mono weight={650} tone="danger" show={hook}>
        {"ext is 'son', not 'json'"}
      </Label>
      <Label x={500} y={420} size="sm" tone="muted" wrap={820} show={hook}>
        slicing by position breaks when the extension length changes
      </Label>
      <Label x={500} y={480} size="sm" tone="muted" wrap={820} show={hook}>
        and &quot;/&quot; hard-codes one separator: Windows uses \
      </Label>

      {/* pathlib */}
      <CodeBlock x={60} y={140} w={880} lineH={42} code={PATHLIB} show={built} highlight={c.during(1, 1) ? [2] : []} />
      <Box x={200} y={SEG_Y} w={150} h={70} label="data" mono tone={c.during(4, 4) ? 'accent' : 'ink'} show={built} />
      <Label x={312} y={SEG_Y} size="lg" mono weight={700} tone="accent" show={built}>
        /
      </Label>
      <Box x={425} y={SEG_Y} w={150} h={70} label="2026" mono tone={c.during(4, 4) ? 'accent' : 'ink'} show={built} />
      <Label x={537} y={SEG_Y} size="lg" mono weight={700} tone="accent" show={built}>
        /
      </Label>
      <Box x={710} y={SEG_Y} w={260} h={70} label="report.csv" mono tone={c.during(2, 3) ? 'accent' : 'ink'} glow={c.during(3, 3)} show={built} />
      <Label x={500} y={460} size="sm" tone="muted" wrap={860} show={c.during(1, 1)}>
        / joins parts with the right separator for this computer
      </Label>

      <Brace x1={585} x2={835} y={410} label="name" tone="accent" show={c.during(2, 2)} />
      <Brace x1={620} x2={725} y={410} label="stem" tone="muted" show={c.during(3, 3)} />
      <Brace x1={730} x2={800} y={410} label="suffix" tone="accent" show={c.during(3, 3)} />
      <Brace x1={125} x2={500} y={410} label="parent" tone="accent" show={c.during(4, 4)} />
      <Box x={500} y={SEG_Y} w={860} h={110} tag="checks the disk" tone="info" dashed fill="none" show={c.during(5, 5)} />

      <Label x={500} y={560} size="md" mono weight={650} tone="accent" show={ask !== null}>
        {ask ? `${ask.code}  →  ${ask.result}` : ''}
      </Label>
      <Label x={500} y={630} size="sm" tone="muted" wrap={860} show={c.during(3, 3)}>
        p.stem → &apos;report&apos;. The suffix works for .csv and .json alike
      </Label>
      <Label x={500} y={630} size="sm" tone="muted" wrap={860} show={c.during(5, 5)}>
        only exists() looks at the disk; the others just read the path
      </Label>

      {/* os.path comparison */}
      <Table
        x={140}
        y={170}
        columns={['pathlib (methods)', 'os.path (string functions)']}
        colW={[300, 420]}
        rowH={56}
        rows={[
          ['a / b', 'os.path.join(a, b)'],
          ['p.name', 'os.path.basename(s)'],
          ['p.suffix', 'os.path.splitext(s)[1]'],
          ['p.parent', 'os.path.dirname(s)'],
          ['p.exists()', 'os.path.exists(s)'],
        ]}
        show={table}
      />
      <Label x={500} y={560} size="sm" tone="muted" wrap={860} show={table}>
        same jobs; os.path is common in older code
      </Label>
      <Label x={500} y={620} size="md" weight={620} tone="accent" wrap={860} show={table}>
        new code: prefer pathlib
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'A path you can ask questions',
  steps: [
    { caption: 'The tempting way: glue strings with `"/"` and slice off the extension. For `report.json`, `path[-3:]` gives `\'son\'`. And Windows separates folders with `\\`, not `/`.' },
    { caption: '`pathlib` gives you a **`Path` object**. Start from `Path("data")` and join parts with the **`/` operator**. Here `/` does not divide: it joins, with the right separator for the computer it runs on.' },
    { caption: 'Now ask the path about itself. `p.name` is the last part, `\'report.csv\'`.' },
    {
      caption: '`p.suffix` is the extension, `\'.csv\'`, and `p.stem` is the name without it, `\'report\'`. The path knows where the extension starts, so no counting characters.',
      checkpoint: {
        prompt: 'For `Path("data/report.json")`, what is `.suffix`?',
        options: ["'son'", "'.json'", "'json'"],
        answer: 1,
        explanation: 'suffix is everything from the last dot of the final part, dot included, whatever its length.',
      },
    },
    { caption: '`p.parent` is the folder the file sits in: `data/2026`, itself another `Path`.' },
    { caption: '`p.exists()` is different: it actually **checks the disk** and returns True or False. The other questions only read the path, so they work for files that do not exist yet.' },
    { caption: 'The older **`os.path`** module does the same jobs with functions on plain strings. It is correct and common in existing code; for new code, `pathlib` is usually preferred.' },
  ],
  Scene,
});

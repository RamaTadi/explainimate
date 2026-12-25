'use client';
import { Arrow, Box, CodeBlock, Label, SceneTitle, Table, Travel, defineChapter, useLessonClock } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   high-level ReportService ink · the abstraction (interface) info · real MySQL database warning
 *   test fake success · hard-wiring problems danger · data coming back muted
 */

type Pt = [number, number];
const HARD = `class ReportService:
    def __init__(self):
        self.db = MySQLDatabase()
    def total(self):
        return sum(self.db.fetch_sales())`;

const INJECTED = `class ReportService:
    def __init__(self, db):
        self.db = db   # given, not built
    def total(self):
        return sum(self.db.fetch_sales())

app  = ReportService(MySQLDatabase())
test = ReportService(FakeDatabase())`;

const REPORT: Pt = [780, 230];
const DB: Pt = [780, 400];
const MYSQL_BEFORE: Pt = [780, 470];
const MYSQL_AFTER: Pt = [680, 580];
const FAKE: Pt = [880, 580];

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const diagram = s <= 4;
  const inverted = s >= 2;
  const mysql = inverted ? MYSQL_AFTER : MYSQL_BEFORE;

  return (
    <>
      <SceneTitle sub="depend on an abstraction; pass dependencies in">Dependency inversion and injection</SceneTitle>

      {/* code */}
      <CodeBlock x={30} y={160} w={560} size="xs" lineH={40} code={HARD} highlight={[3]} highlightTone="danger" show={s <= 1} />
      <CodeBlock x={30} y={160} w={560} size="xs" lineH={40} code={INJECTED} highlight={c.pick({ 3: [2, 3], 4: [8] })} highlightTone={s === 4 ? 'success' : 'info'} show={s === 3 || s === 4} />
      <Label x={310} y={430} size="sm" tone="danger" wrap={540} show={s === 1} delay={0.3}>
        Testing total() needs a running MySQL server with the right data.
      </Label>
      <Label x={310} y={520} size="sm" tone="danger" wrap={540} show={s === 1} delay={1.2}>
        Switching databases means editing ReportService itself.
      </Label>
      <Label x={310} y={330} size="sm" tone="muted" wrap={540} show={s === 2} delay={1.4}>
        MySQLDatabase now points up at the abstraction. That flip is the "inversion".
      </Label>

      {/* diagram */}
      <Box x={REPORT[0]} y={REPORT[1]} w={250} h={70} label="ReportService" sub="high-level: business logic" labelSize="sm" tone="ink" show={diagram} />
      <Box key="mysql" x={mysql[0]} y={mysql[1]} w={inverted ? 180 : 250} h={70} label={inverted ? 'MySQL' : 'MySQLDatabase'} sub="low-level detail" labelSize="sm" tone="warning" fill="soft" show={diagram} />
      <Arrow from={[REPORT[0], REPORT[1] + 35]} to={[MYSQL_BEFORE[0], MYSQL_BEFORE[1] - 35]} trim={4} tone="danger" label="builds it" labelOffset={-90} show={diagram && !inverted} />

      <Box x={DB[0]} y={DB[1]} w={250} h={70} label="Database" sub="interface: fetch_sales()" labelSize="sm" tone="info" fill="soft" glow={s === 2} glowTone="info" show={diagram && inverted} delay={s === 2 ? 0.4 : 0} />
      <Arrow from={[REPORT[0], REPORT[1] + 35]} to={[DB[0], DB[1] - 35]} trim={4} tone="info" show={diagram && inverted} delay={s === 2 ? 0.8 : 0} />
      <Arrow from={[MYSQL_AFTER[0], MYSQL_AFTER[1] - 35]} to={[DB[0] - 60, DB[1] + 35]} trim={4} tone="warning" label="implements" show={diagram && inverted} delay={s === 2 ? 1.2 : 0} />
      <Box x={FAKE[0]} y={FAKE[1]} w={180} h={70} label="Fake" sub="canned answers" labelSize="sm" tone="success" fill="soft" glow={s === 4} glowTone="success" show={diagram && s >= 3} delay={s === 3 ? 0.6 : 0} />
      <Arrow from={[FAKE[0], FAKE[1] - 35]} to={[DB[0] + 60, DB[1] + 35]} trim={4} tone="success" show={diagram && s >= 3} delay={s === 3 ? 0.9 : 0} />

      {s === 4 && <Travel key="call" path={[[REPORT[0] + 125, REPORT[1]], [960, REPORT[1]], [960, FAKE[1] - 60], [FAKE[0] + 40, FAKE[1] - 35]]} label="fetch_sales()" size="xs" tone="info" absorb duration={1.4} delay={0.3} />}
      {s === 4 && <Travel key="back" path={[[FAKE[0] - 90, FAKE[1]], [600, FAKE[1]], [600, REPORT[1]], [REPORT[0] - 125, REPORT[1]]]} label="[10, 20]" size="xs" tone="success" absorb duration={1.4} delay={1.9} />}
      <Label x={310} y={560} size="md" weight={650} tone="success" show={s === 4} delay={3.3}>total() == 30 ✓</Label>
      <Label x={310} y={620} size="sm" tone="success" wrap={540} show={s === 4} delay={3.5}>
        No server, and ReportService was never edited.
      </Label>

      <Table
        x={60}
        y={180}
        columns={['', 'inversion', 'injection']}
        colW={[200, 340, 340]}
        rowH={66}
        rows={[
          ['kind', 'principle', 'technique'],
          ['answers', 'what to depend on', 'how it arrives'],
          ['example', 'need a Database', 'pass db in'],
        ]}
        show={s === 5}
      />
      <Label x={500} y={510} size="sm" tone="muted" wrap={860} show={s === 5} delay={0.6}>
        Injection is the usual way to achieve inversion. Together they make code swappable and testable.
      </Label>

      <Label x={500} y={380} size="md" wrap={840} show={s === 6} delay={0.2}>
        Inversion: depend on abstractions, not details. Injection: pass dependencies in instead of building them.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Pass it in',
  steps: [
    { caption: 'A `ReportService` totals sales. Inside its constructor it **builds** its own `MySQLDatabase`. A **dependency** is anything a class needs to do its job; here the high-level business logic points straight at a low-level detail.', duration: 12500 },
    { caption: 'The cost: every test of `total()` needs a real MySQL server filled with the right data, and switching databases means editing `ReportService`. It is **hard-wired**.', duration: 11000 },
    { caption: '**Dependency inversion**: high-level code should depend on an **abstraction**. A `Database` interface promises `fetch_sales()`; `ReportService` depends on it, and MySQL implements it. The detail now points **up**.', duration: 13000 },
    { caption: '**Dependency injection**: the service **receives** its database as a constructor argument instead of building it. Production passes MySQL; a test passes a **fake**, a stand-in object with canned answers.', duration: 12500 },
    {
      caption: 'In the test, `fetch_sales()` goes to the fake, which returns `[10, 20]`, so `total()` is **30**. Fast, no server, and `ReportService` was never touched.',
      duration: 12000,
      checkpoint: {
        prompt: 'The test runs `ReportService(FakeDatabase()).total()`. Where does the `fetch_sales()` call go?',
        options: ['To MySQL, as before', 'To the FakeDatabase that was passed in', 'Nowhere: it raises an error', 'To the Database interface itself'],
        answer: 1,
        explanation: 'The service uses whatever object it was given. The fake answers [10, 20], so total() returns 30 with no database server at all.',
      },
    },
    { caption: 'Don\'t mix them up: **inversion** is a principle about *what* to depend on (an abstraction); **injection** is a technique for *how* the dependency arrives (passed in). Injection is the usual way to achieve inversion.', duration: 12000 },
    { caption: 'The interview answer: dependency inversion means high-level code depends on abstractions, not concrete details; dependency injection means passing dependencies in. Together they make code swappable and easy to test with fakes.', duration: 11000 },
  ],
  Scene,
});

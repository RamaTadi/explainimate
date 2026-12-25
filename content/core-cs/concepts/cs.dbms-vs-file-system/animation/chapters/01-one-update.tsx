'use client';
import { Arrow, Box, Dim, Label, SceneTitle, Swimlane, Table, Travel, defineChapter, useLessonClock } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   programs (apps) info · stored data ink · the DBMS accent
 *   an update in flight warning · inconsistency / problems danger · consistency success
 */

const L = { billing: [150, 240] as const, shipping: [370, 240] as const, cust: [150, 420] as const, addr: [370, 420] as const };
const R = { billing: [630, 240] as const, shipping: [850, 240] as const, dbms: [740, 400] as const, table: [740, 545] as const };

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const lanes = s <= 5;
  const right = s >= 4 && s <= 5;

  const custAddr = s >= 1 ? '9 Elm Rd' : '12 Oak St';
  const addrAddr = '12 Oak St';
  const broken = s >= 2 && s <= 3;

  return (
    <>
      <SceneTitle sub="the same customer update, done two ways">DBMS vs file system</SceneTitle>

      <Swimlane x={30} y={150} w={460} h={585} title="plain files" tone="ink" active={s <= 3} dim={right} show={lanes} />
      <Swimlane x={510} y={150} w={460} h={585} title="DBMS" tone="accent" active={right} show={right} />

      {/* left: each program keeps its own file */}
      <Dim when={right}>
      <Box x={L.billing[0]} y={L.billing[1]} w={180} h={60} label="billing app" labelSize="sm" tone="info" fill="soft" show={lanes} />
      <Box x={L.shipping[0]} y={L.shipping[1]} w={180} h={60} label="shipping app" labelSize="sm" tone="info" fill="soft" show={lanes} />
      <Arrow from={[L.billing[0], 272]} to={[L.cust[0], 372]} tone="faint" show={lanes} />
      <Arrow from={[L.shipping[0], 272]} to={[L.shipping[0], 372]} tone="faint" show={lanes} />
      <Box x={L.cust[0]} y={L.cust[1]} w={206} h={90} label="customers.csv" sub={`Asha: ${custAddr}`} mono labelSize="sm" tone={broken ? 'danger' : 'ink'} fill="soft" show={lanes} delay={s === 1 ? 1.4 : 0} glow={s === 1} glowTone="warning" />
      <Box x={L.addr[0]} y={L.addr[1]} w={206} h={90} label="addresses.csv" sub={`Asha: ${addrAddr}`} mono labelSize="sm" tone={broken ? 'danger' : 'ink'} fill="soft" show={lanes} />
      <Label x={260} y={505} size="xs" tone="muted" show={s === 0} delay={0.8}>
        the same fact, stored twice
      </Label>

      </Dim>

      {s === 1 && <Travel key="u1" path={[[150, 320], [150, 370]]} label="update" size="xs" tone="warning" absorb duration={1.1} delay={0.3} />}
      <Box x={370} y={530} w={190} h={56} label="✗ crash" labelSize="sm" tone="danger" fill="soft" show={s === 2} delay={0.4} />
      <Label x={260} y={610} size="sm" tone="danger" wrap={400} show={s === 2} delay={1.4}>
        billing and shipping now disagree, and nothing noticed
      </Label>

      {[
        'two writers: the last one erases the first',
        'every question needs new parsing code',
        'permissions are per file, not per row',
      ].map((t, i) => (
        <Box key={t} x={260} y={540 + i * 66} w={420} h={54} label={t} labelSize="xs" tone="danger" fill="soft" show={s === 3} delay={0.3 + i * 0.6} />
      ))}

      {/* right: one copy behind the DBMS */}
      <Box x={R.billing[0]} y={R.billing[1]} w={180} h={60} label="billing app" labelSize="sm" tone="info" fill="soft" show={right} />
      <Box x={R.shipping[0]} y={R.shipping[1]} w={180} h={60} label="shipping app" labelSize="sm" tone="info" fill="soft" show={right} />
      <Arrow from={[R.billing[0], 272]} to={[700, 365]} tone="faint" show={right} />
      <Arrow from={[R.shipping[0], 272]} to={[780, 365]} tone="faint" show={right} />
      <Box x={R.dbms[0]} y={R.dbms[1]} w={300} h={70} label="DBMS" sub="all access goes through it" labelSize="sm" tone="accent" fill="soft" show={right} glow={s === 5} />
      <Table x={560} y={490} columns={['customers', 'address']} colW={[170, 190]} rowH={48} rows={[['Asha', s === 5 ? '9 Elm Rd' : '12 Oak St']]} highlightRows={s === 5 ? { 0: 'success' } : {}} show={right} delay={s === 5 ? 2.6 : 0} />
      <Label x={740} y={620} size="xs" tone="muted" show={s === 4} delay={0.8}>
        stored once, used by both apps
      </Label>
      {s === 5 && <Travel key="tx" path={[[630, 272], [700, 365]]} label="BEGIN … COMMIT" size="xs" tone="warning" absorb duration={1.4} delay={0.3} />}
      <Label x={740} y={660} size="sm" tone="success" wrap={420} show={s === 5} delay={2.8}>
        all or nothing: a crash midway is undone on restart
      </Label>

      {/* step 6: what each gives you */}
      <Table
        x={55}
        y={170}
        columns={['', 'plain files', 'DBMS']}
        colW={[270, 300, 320]}
        rowH={58}
        rows={[
          ['duplicates', 'a copy per app', 'stored once'],
          ['crash mid-update', 'half-changed files', 'transaction undone'],
          ['two writers', 'last write wins', 'coordinated'],
          ['new question', 'new parsing code', 'a SQL query'],
          ['permissions', 'whole file', 'table/row/column'],
          ['cost', 'none', 'a server to run'],
        ]}
        highlightCols={{ 2: 'success' }}
        show={s === 6}
        stagger={0.25}
      />
      <Label x={500} y={640} size="sm" tone="muted" wrap={820} show={s === 6} delay={1.8}>
        plain files are still fine for logs, config, or data one simple program owns
      </Label>

      <Label x={500} y={380} size="md" wrap={840} show={s === 7} delay={0.2}>
        A file system stores bytes; programs must handle copies, crashes and concurrent writers themselves. A DBMS stores each fact once and applies changes as all-or-nothing transactions.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'One update, two copies',
  steps: [
    { caption: 'A shop keeps its data in **plain files**. Billing has `customers.csv`, shipping has `addresses.csv`, and both hold Asha\'s address. Storing the same fact twice is called **redundancy**.', duration: 11000 },
    { caption: 'Asha moves. An update program changes `customers.csv` to the new address first.', duration: 7500 },
    {
      caption: 'Then it **crashes** before touching `addresses.csv`. Billing says 9 Elm Rd, shipping says 12 Oak St. The data is **inconsistent**, and the file system cannot notice: it only stores bytes.',
      duration: 12000,
      checkpoint: {
        prompt: 'The program crashes after updating customers.csv but before addresses.csv. What is the state afterwards?',
        options: ['The file system rolls back customers.csv', 'The two files disagree about Asha\'s address', 'Both files are updated on reboot'],
        answer: 1,
        explanation: 'Files have no idea they describe the same customer, and nothing undoes the first write. The copies now disagree.',
      },
    },
    { caption: 'More problems every program must solve itself: two writers rewriting one file erase each other\'s change, each new question needs new parsing code, and whoever can open the file sees every row.', duration: 12500 },
    { caption: 'With a **DBMS** (database management system), the address lives **once**, in one table. Both apps read and write it only by asking the DBMS.', duration: 9500 },
    { caption: 'The update runs as a **transaction**: all of it happens, or none of it. If the program crashes midway, the DBMS undoes the partial change on restart, and it coordinates writers so neither erases the other.', duration: 12500 },
    { caption: 'Side by side. A DBMS also brings a **query language** (SQL), per-row and per-column permissions, and backups. The cost is a server to run, so plain files stay fine for simple data.', duration: 12000 },
    { caption: 'The interview answer: a file system only stores bytes, so programs must handle duplication, crashes and concurrent writers themselves. A DBMS stores each fact once and makes changes all-or-nothing, with concurrency control, queries and recovery.', duration: 11500 },
  ],
  Scene,
});

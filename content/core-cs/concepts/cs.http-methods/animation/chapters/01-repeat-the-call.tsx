'use client';
import { Box, CodeBlock, Label, SceneTitle, Table, Travel, defineChapter, useLessonClock } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   the request being sent warning · the server's notes table ink
 *   row read info · row created or replaced success · duplicate / problem danger
 *   verdict "idempotent" success, "not idempotent" danger
 */

type Row = { id: string; key: string; text: string };
const BASE: Row[] = [
  { id: '1', key: 'n1', text: 'call mom' },
  { id: '2', key: 'n2', text: 'pay rent' },
];
const N3: Row = { id: '3', key: 'n3', text: 'buy milk' };
const N4: Row = { id: '4', key: 'n4', text: 'buy milk' };
const N3B: Row = { id: '3', key: 'n3b', text: 'buy oat milk' };

interface Beat {
  code: string;
  rows: Row[];
  hl: Record<number, 'info' | 'success' | 'danger'>;
  reply: [string, string];
  verdict?: [string, 'success' | 'danger'];
}
const BEATS: Record<number, Beat> = {
  1: { code: 'GET /notes/1', rows: BASE, hl: { 0: 'info' }, reply: ['200 OK: call mom', '200 OK: call mom'], verdict: ['safe and idempotent: nothing changed', 'success'] },
  2: { code: 'POST /notes\n{"text": "buy milk"}', rows: [...BASE, N3], hl: { 2: 'success' }, reply: ['201 Created: id 3', ''] },
  3: { code: 'POST /notes\n{"text": "buy milk"}', rows: [...BASE, N3, N4], hl: { 2: 'success', 3: 'danger' }, reply: ['201 Created: id 3', '201 Created: id 4'], verdict: ['not idempotent: a duplicate', 'danger'] },
  4: { code: 'PUT /notes/3\n{"text": "buy oat milk"}', rows: [...BASE, N3B, N4], hl: { 2: 'success' }, reply: ['200 OK', '200 OK'], verdict: ['idempotent: same state after 1 or 2 calls', 'success'] },
  5: { code: 'DELETE /notes/4', rows: [...BASE, N3B], hl: {}, reply: ['204 No Content', '404 Not Found'], verdict: ['idempotent: note 4 is gone either way', 'success'] },
};

const CODE_X = 40;
const CODE_Y = 170;
const TABLE_X = 560;
const TABLE_Y = 200;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const b = BEATS[s];
  const rows = b ? b.rows : BASE;
  const twice = s === 1 || s === 3 || s === 4 || s === 5;
  const tableOn = s <= 5;

  return (
    <>
      <SceneTitle sub="what happens if you send it twice?">HTTP methods and idempotency</SceneTitle>

      {/* step 0: the resource */}
      <Label x={250} y={260} size="md" tone="ink" wrap={400} show={s === 0}>
        resource: a thing the server manages
      </Label>
      <Label x={250} y={340} size="sm" tone="muted" wrap={400} show={s === 0} delay={0.4}>
        /notes is the collection, /notes/1 is one note
      </Label>
      <Label x={250} y={440} size="sm" tone="muted" wrap={400} show={s === 0} delay={0.8}>
        the method is the verb: GET, POST, PUT, PATCH, DELETE
      </Label>

      {/* the request */}
      {b && <CodeBlock key={`code${s}`} x={CODE_X} y={CODE_Y} w={470} lang="text" code={b.code} title="request" highlight={[1]} highlightTone="warning" />}
      {b && (
        <>
          <Travel key={`a${s}`} path={[[CODE_X + 470, CODE_Y + 70], [TABLE_X - 10, TABLE_Y + 60]]} label="call 1" tone="warning" absorb duration={1} delay={0.3} />
          {twice && <Travel key={`b${s}`} path={[[CODE_X + 470, CODE_Y + 70], [TABLE_X - 10, TABLE_Y + 60]]} label="call 2" tone="warning" absorb duration={1} delay={2.4} />}
          <Box key={`r1${s}`} x={260} y={420} w={420} h={56} label={`call 1 → ${b.reply[0]}`} mono labelSize="sm" tone="muted" fill="soft" delay={1.3} />
          {twice && <Box key={`r2${s}`} x={260} y={500} w={420} h={56} label={`call 2 → ${b.reply[1]}`} mono labelSize="sm" tone={s === 3 ? 'danger' : 'muted'} fill="soft" delay={3.4} />}
          {b.verdict && (
            <Label key={`v${s}`} x={500} y={640} size="md" weight={650} tone={b.verdict[1]} wrap={900} delay={3.9}>
              {b.verdict[0]}
            </Label>
          )}
        </>
      )}

      {/* the server's state */}
      <Table
        x={TABLE_X}
        y={TABLE_Y}
        label="server: /notes"
        columns={['id', 'text']}
        colW={[90, 310]}
        rowH={52}
        rows={rows.map((r) => [r.id, r.text])}
        rowKeys={rows.map((r) => r.key)}
        highlightRows={b ? b.hl : {}}
        show={tableOn}
        delay={s === 3 ? 3.4 : s >= 2 ? 1.3 : 0}
      />

      {/* step 6: the summary */}
      <Table
        x={60}
        y={190}
        columns={['method', 'does', 'safe', 'idempotent']}
        colW={[170, 330, 150, 230]}
        rowH={62}
        rows={[
          ['GET', 'read', 'yes', 'yes'],
          ['POST', 'create new', 'no', 'no'],
          ['PUT', 'replace whole', 'no', 'yes'],
          ['PATCH', 'change part', 'no', 'depends'],
          ['DELETE', 'remove', 'no', 'yes'],
        ]}
        highlightRows={{ 1: 'danger' }}
        highlightCols={{ 3: 'accent' }}
        show={s >= 6}
      />
      <Label x={500} y={600} size="sm" tone="muted" wrap={860} show={s === 6} delay={0.8}>
        PATCH "set done = true" is idempotent; "add 1 to count" is not
      </Label>
      <Label x={500} y={640} size="sm" tone="accent" wrap={860} show={s === 7}>
        retry GET, PUT, DELETE freely; protect POST with an idempotency key
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Repeat the call',
  steps: [
    {
      caption: 'A **resource** is a thing the server manages, named by a path: `/notes` is the list of notes, `/notes/1` is one note. The **method** at the start of a request is the verb: what to do to it.',
      duration: 11000,
    },
    {
      caption: '`GET /notes/1` reads note 1. Send it twice: the same note comes back and the table is untouched. GET is **safe** (changes nothing) and **idempotent**: twice leaves the same state as once.',
      duration: 12500,
    },
    {
      caption: '`POST /notes` asks the server to **create** a new note in the collection. The server picks the new id, 3, and answers `201 Created`.',
      duration: 9500,
    },
    {
      caption: 'The reply was lost in a timeout, so the client sends the same POST again. The server cannot tell it is a repeat: it creates note 4, a **duplicate**. POST is **not idempotent**.',
      duration: 12500,
      checkpoint: {
        prompt: 'The client retries the exact same POST /notes after a timeout. What does the table look like afterwards?',
        options: ['Still three notes: the server ignores the repeat', 'Four notes: "buy milk" now appears twice'],
        answer: 1,
        explanation: 'Each POST asks for a new item, so the server creates another one. Retrying a POST can duplicate data.',
      },
    },
    {
      caption: '`PUT /notes/3` **replaces** note 3 with the body sent. Send it twice: note 3 says "buy oat milk" either way. PUT is idempotent.',
      duration: 10000,
    },
    {
      caption: '`DELETE /notes/4` removes the duplicate. The second call gets `404 Not Found`, a different reply, but the **state** is the same: note 4 is gone. Idempotent is about state, not the response.',
      duration: 12500,
    },
    {
      caption: 'The summary. **Safe**: changes nothing. **Idempotent**: once or many times, same state. `PATCH` changes part of an item, and is idempotent only if the change is, like "set done to true".',
      duration: 12000,
    },
    {
      caption: 'Interview answer: GET reads, POST creates, PUT replaces, PATCH partly updates, DELETE removes. GET, PUT and DELETE are idempotent, so retries are safe; a retried POST can duplicate unless it carries an **idempotency key**.',
      duration: 12500,
    },
  ],
  Scene,
});

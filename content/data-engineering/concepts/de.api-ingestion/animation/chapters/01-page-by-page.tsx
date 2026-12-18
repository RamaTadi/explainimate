'use client';
import { Box, Label, Meter, NetNode, SceneTitle, Swimlane, Table, Travel, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   requests info · pages of data warning · rate limit / permanent error danger
 *   waiting (backoff) accent · saved progress success · job and API ink
 */

const JOB = { x: 150, y: 270 };
const API = { x: 850, y: 270 };
const REQ = [[225, 240], [775, 240]] as const;
const RESP = [[775, 300], [225, 300]] as const;

const LOG: (string | number)[][] = [
  ['GET ?limit=100', '200 OK', '100, next=c2'],
  ['GET ?limit=100&cursor=c2', '200 OK', '100, next=c3'],
  ['GET ?limit=100&cursor=c3', '429', '0'],
  ['wait 2 s, same request', '200 OK', '50, next=none'],
];
const LOGN: Record<number, number> = { 0: 0, 1: 1, 2: 2, 3: 3, 4: 4 };
const LANDED: Record<number, number> = { 0: 0, 1: 100, 2: 200, 4: 250 };

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const flow = s <= 4;
  const n = s <= 4 ? LOGN[s]! : 4;
  const landed = c.pick(LANDED);
  const hl: Record<number, Tone> = {};
  if (s >= 1 && s <= 4) hl[n - 1] = s === 3 ? 'danger' : 'warning';
  if (s === 4) hl[2] = 'danger';

  return (
    <>
      <SceneTitle sub="pages, rate limits and retries">Ingesting from an API</SceneTitle>

      <NetNode kind="function" x={JOB.x} y={JOB.y} size={100} label="ingestion job" sub={`landed: ${landed} rows`} show={flow} />
      <NetNode kind="server" x={API.x} y={API.y} size={100} label="orders API" sub="max 100 rows per page" glow={s === 3} show={flow} />
      <Label x={500} y={200} size="xs" tone="faint" show={s === 0} delay={0.5}>
        250 orders waiting (illustrative)
      </Label>

      {/* page 1 and page 2 */}
      {(s === 1 || s === 2) && <Travel key={`rq${s}`} path={REQ} label={s === 1 ? 'page 1' : 'cursor=c2'} tone="info" absorb duration={1.2} />}
      {(s === 1 || s === 2) && <Travel key={`rs${s}`} path={RESP} label="100 rows" tone="warning" absorb delay={1.5} duration={1.2} />}

      {/* page 3: rate limited */}
      {s === 3 && <Travel key="rq3" path={REQ} label="cursor=c3" tone="info" absorb duration={1.2} />}
      {s === 3 && <Travel key="rs3" path={RESP} label="429" tone="danger" glow absorb delay={1.5} duration={1.2} />}
      <Label x={500} y={350} size="sm" tone="danger" show={s === 3} delay={2.8}>
        429 Too Many Requests · Retry-After: 2
      </Label>

      {/* page 3 again, after waiting */}
      <Meter x={330} y={360} w={340} value={1} tone="accent" label="waiting" valueLabel="2 s" duration={2} delay={0.2} show={s === 4} />
      {s === 4 && <Travel key="rq4" path={REQ} label="cursor=c3" tone="info" absorb delay={2.4} duration={1.2} />}
      {s === 4 && <Travel key="rs4" path={RESP} label="50 rows" tone="warning" absorb delay={3.9} duration={1.2} />}
      <Label x={500} y={190} size="sm" tone="success" show={s === 4} delay={5.2}>
        next=none: done, 250 rows
      </Label>

      {/* the request log */}
      <Table x={60} y={440} label="request log" columns={['request', 'status', 'got']} colW={[440, 170, 270]} rowH={46} rows={LOG.slice(0, n)} highlightRows={hl} show={flow && s >= 1} delay={s === 4 ? 5 : s === 3 ? 2.6 : 2.4} stagger={0} />

      {/* which errors to retry */}
      <Table
        x={40}
        y={190}
        columns={['status', 'means', 'do']}
        colW={[130, 300, 200]}
        rowH={60}
        rows={[
          ['429', 'too many requests', 'wait, retry'],
          ['5xx', 'server error', 'wait, retry'],
          ['timeout', 'no answer', 'wait, retry'],
          ['400', 'bad request', 'stop, alert'],
          ['401', 'not authorised', 'stop, alert'],
        ]}
        highlightRows={{ 0: 'accent', 1: 'accent', 2: 'accent', 3: 'danger', 4: 'danger' }}
        show={s === 5}
      />
      {[1, 2, 4, 8].map((w, i) => (
        <Meter key={w} x={710} y={240 + i * 70} w={250} value={w / 8} tone="accent" label={`retry ${i + 1}`} valueLabel={`${w} s`} duration={w * 0.25} delay={0.5 + i * 0.5} show={s === 5} />
      ))}
      <Label x={835} y={560} size="xs" tone="muted" wrap={250} show={s === 5} delay={2.8}>
        doubling waits, then give up and alert
      </Label>

      {/* restartable */}
      <Swimlane x={40} y={170} w={560} h={330} title="landing/" sub="each page saved raw, with its cursor" tone="success" show={s === 6} />
      {['page-001.json  next=c2', 'page-002.json  next=c3'].map((f, i) => (
        <Box key={f} x={320} y={290 + i * 70} w={480} h={52} label={f} mono labelSize="sm" tone="success" fill="soft" show={s === 6} delay={0.3 + i * 0.3} />
      ))}
      <Box x={800} y={300} w={260} h={70} label="job crashes" labelSize="sm" tone="danger" fill="soft" show={s === 6} delay={1.2} />
      <Box x={800} y={440} w={260} h={80} label="restart" sub="read last cursor: c3" labelSize="sm" tone="success" fill="soft" show={s === 6} delay={2.2} />
      <Label x={500} y={580} size="sm" tone="muted" wrap={880} show={s === 6} delay={3}>
        resume at page 3, not page 1; then deduplicate by id, since rows can shift between pages
      </Label>

      {/* summary */}
      <Table
        x={60}
        y={190}
        columns={['problem', 'answer']}
        colW={[230, 650]}
        rowH={66}
        rows={[
          ['many rows', 'loop over pages with the cursor'],
          ['429 / 5xx', 'wait (Retry-After or backoff), retry'],
          ['400 / 401', 'fail fast and alert'],
          ['crashes', 'save pages + cursor, resume'],
        ]}
        highlightRows={{ 0: 'warning', 1: 'accent', 2: 'danger', 3: 'success' }}
        show={s === 7}
      />
    </>
  );
}

export default defineChapter({
  title: 'Page by page, with backoff',
  steps: [
    { caption: 'An **API** (application programming interface) is a web address your code calls to get data back as JSON. This orders API returns at most 100 rows per call, so 250 orders take several calls.', duration: 10500 },
    { caption: 'Call 1 asks for the first **page**. The answer holds 100 rows plus a **cursor**, `c2`: a bookmark to send back for the next page. The job saves the rows.', duration: 10000 },
    { caption: 'Call 2 sends `cursor=c2` and gets the next 100 rows and cursor `c3`. This loop, page after page, is **pagination**.', duration: 8500 },
    { caption: 'Call 3 comes too fast. The API has a **rate limit**: only so many calls per second. It answers **429 Too Many Requests**, with a `Retry-After` header saying: wait 2 seconds.', duration: 11000 },
    {
      caption: 'The job **waits** 2 seconds, then sends the same request again. This time: 50 rows and no cursor, so it stops. All 250 rows are in, and the API was never overloaded.',
      duration: 11500,
      checkpoint: {
        prompt: 'Page 3 returned 429 Too Many Requests with Retry-After: 2. What should the job do?',
        options: ['Fail the whole job', 'Retry immediately in a tight loop', 'Wait 2 seconds, then retry the same page', 'Skip page 3 and move on'],
        answer: 2,
        explanation: 'A 429 is temporary. Retrying at once just gets another 429, and skipping loses data. Waiting as asked, then retrying, gets the page.',
      },
    },
    { caption: 'Retry only what can heal. 429, server errors (5xx) and timeouts are temporary: wait and retry. Without `Retry-After`, use **exponential backoff**, doubling the wait each try. 400 or 401 will fail every time: stop and alert.', duration: 13000 },
    { caption: 'Make it restartable: save each page raw as it arrives, with its cursor. If the job crashes, the restart reads the last cursor and resumes at page 3, not page 1. Rows can shift between pages, so deduplicate by id.', duration: 12500 },
    { caption: 'The interview answer: loop over pages with the cursor and save each page. On 429 or 5xx, wait with Retry-After or exponential backoff and a retry cap. Fail fast on permanent errors, and keep the cursor so a crash can resume.', duration: 12500 },
  ],
  Scene,
});

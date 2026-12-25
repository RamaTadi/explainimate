'use client';
import { Box, CodeBlock, Label, Meter, NetNode, SceneTitle, Table, Travel, defineChapter, useLessonClock } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   attacker, bots and evil site danger · the victim user / browser info · the server or bank ink
 *   attacker's payload in flight warning · honest request accent · defence that works success
 * Query and escaping outputs are real (checked with Python's sqlite3 and html.escape).
 */

const SQL_BAD = `name = request.args["name"]     # ' OR '1'='1
sql = f"SELECT * FROM users WHERE name = '{name}'"
cur.execute(sql)`;
const SQL_GOOD = `name = request.args["name"]
cur.execute("SELECT * FROM users WHERE name=?", (name,))`;

const BOTS = [210, 310, 410, 510, 610];

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const sql = s === 1 || s === 2;
  const xss = s === 3 || s === 4;
  const csrf = s === 5 || s === 6;
  const ddos = s === 7 || s === 8;

  return (
    <>
      <SceneTitle sub="each abuses a different kind of trust">Common web attacks</SceneTitle>

      {/* step 0: the map */}
      {[
        { k: 'sqli', x: 275, y: 280, t: 'SQL injection', d: 'input becomes code' },
        { k: 'xss', x: 725, y: 280, t: 'XSS', d: 'attacker script runs in your browser' },
        { k: 'csrf', x: 275, y: 470, t: 'CSRF', d: 'another site sends requests as you' },
        { k: 'ddos', x: 725, y: 470, t: 'DDoS', d: 'a flood of traffic' },
      ].map((b, i) => (
        <Box key={b.k} x={b.x} y={b.y} w={420} h={140} label={b.t} sub={b.d} labelSize="md" tone="danger" fill="soft" show={s === 0} delay={i * 0.25} />
      ))}

      {/* 1-2: SQL injection */}
      <CodeBlock x={60} y={160} w={880} code={s === 2 ? SQL_GOOD : SQL_BAD} highlight={s === 2 ? [2] : [2]} highlightTone={s === 2 ? 'success' : 'danger'} show={sql} />
      {s === 1 && <Travel key="inj" path={[[640, 200], [640, 370]]} label="' OR '1'='1" size="xs" tone="warning" absorb delay={0.6} duration={1} />}
      <Box x={500} y={390} w={880} h={60} label={s === 2 ? "name is the plain text: ' OR '1'='1" : "SELECT * FROM users WHERE name = '' OR '1'='1'"} mono labelSize="sm" tone={s === 2 ? 'success' : 'danger'} fill="soft" tag={s === 2 ? 'sent separately, as a value' : 'the query the database runs'} show={sql} delay={s === 1 ? 1.6 : 0.6} />
      <Table x={290} y={460} columns={['name', 'email']} colW={[200, 220]} rowH={46} rows={[['alice', 'a@x'], ['bob', 'b@x'], ['carol', 'c@x']]} highlightRows={{ 0: 'danger', 1: 'danger', 2: 'danger' }} show={s === 1} delay={2.4} />
      <Label x={500} y={680} size="sm" tone="danger" weight={650} show={s === 1} delay={2.8}>
        always true → every row returned
      </Label>
      <Label x={500} y={500} size="md" tone="success" weight={650} show={s === 2} delay={1.4}>
        0 rows: no user has that name
      </Label>

      {/* 3-4: XSS */}
      <NetNode kind="user" x={150} y={320} size={100} label="attacker" tone="danger" show={xss} />
      <NetNode kind="server" x={500} y={320} size={100} label="forum site" tone="ink" show={xss} />
      <NetNode kind="client" x={850} y={320} size={100} label="Bob's browser" tone="info" glow={s === 3} show={xss} />
      {s === 3 && <Travel key="post" path={[[205, 290], [445, 290]]} label="comment" size="xs" tone="warning" absorb delay={0.4} duration={1.1} />}
      {xss && <Travel key={`show${s}`} path={[[555, 290], [795, 290]]} label="page + comment" size="xs" tone="warning" absorb delay={s === 3 ? 1.9 : 0.4} duration={1.1} />}
      <Box x={500} y={570} w={720} h={64} label={s === 4 ? '&lt;script&gt;steal(document.cookie)…' : '<script>steal(document.cookie)</script>'} mono labelSize="sm" tone={s === 4 ? 'success' : 'danger'} fill="soft" tag={s === 4 ? 'escaped before it is shown' : 'stored comment, shown as-is'} show={xss} delay={s === 3 ? 1.4 : 0} />
      <Label x={850} y={462} size="sm" tone={s === 4 ? 'success' : 'danger'} weight={650} wrap={260} show={xss} delay={s === 3 ? 3.1 : 1.6}>
        {s === 4 ? 'shown as text, never run' : 'runs it: reads data, acts as Bob'}
      </Label>
      <Label x={500} y={680} size="sm" tone="muted" wrap={860} show={s === 4} delay={2.2}>
        plus: a Content Security Policy limits which scripts may run
      </Label>

      {/* 5-6: CSRF */}
      <NetNode kind="client" x={150} y={420} size={100} label="your browser" sub="holds bank cookie" tone="info" show={csrf} />
      <NetNode kind="cloud" x={500} y={230} size={100} label="evil.example" tone="danger" show={csrf} />
      <NetNode kind="server" x={850} y={420} size={100} label="bank.example" tone="ink" show={csrf} />
      {csrf && <Travel key={`evil${s}`} path={[[450, 260], [200, 380]]} label="hidden form" size="xs" tone="warning" absorb delay={0.4} duration={1.1} />}
      {csrf && <Travel key={`fwd${s}`} path={[[205, 420], [795, 420]]} label={s === 5 ? 'POST /transfer + bank cookie' : 'POST /transfer, no token'} size="xs" tone="warning" absorb delay={1.8} duration={1.6} />}
      <Label x={850} y={560} size="sm" tone={s === 6 ? 'success' : 'danger'} weight={650} wrap={340} show={csrf} delay={3.6}>
        {s === 6 ? 'token missing → rejected' : 'looks genuine → money sent'}
      </Label>
      <Label x={500} y={640} size="sm" tone="muted" wrap={860} show={s === 5} delay={3.8}>
        The evil site never read the cookie. The browser attached it.
      </Label>
      <Label x={500} y={640} size="sm" tone="muted" wrap={860} show={s === 6} delay={0.6}>
        Bank forms carry a secret CSRF token; SameSite cookies are not sent on cross-site requests.
      </Label>

      {/* 7-8: DDoS */}
      {BOTS.map((y, i) => (
        <NetNode key={`b${i}`} kind="client" x={110} y={y} size={64} tone="danger" show={ddos} delay={i * 0.08} />
      ))}
      <NetNode kind="user" x={110} y={690} size={64} tone="info" show={ddos} />
      <Label x={110} y={160} size="xs" tone="danger" show={ddos}>
        hijacked machines
      </Label>
      <Label x={190} y={690} size="xs" tone="info" anchor="start" show={ddos}>
        real user
      </Label>
      <NetNode kind="server" x={850} y={400} size={110} label="your service" tone="ink" show={ddos} />
      <Box x={520} y={440} w={170} h={470} label="edge filter" sub="rate limit" labelSize="sm" tone="success" fill="soft" show={s === 8} />
      {ddos &&
        BOTS.map((y, i) => <Travel key={`f${s}${i}`} path={[[145, y], [s === 8 ? 430 : 790, s === 8 ? y : 400]]} tone="warning" absorb delay={0.3 + i * 0.15} duration={1.2} w={26} h={26} />)}
      {ddos && <Travel key={`u${s}`} path={[[145, 690], [520, 690], [790, 430]]} tone="accent" absorb delay={1.2} duration={1.6} w={26} h={26} />}
      <Meter x={760} y={540} w={180} value={s === 8 ? 0.35 : 1} tone={s === 8 ? 'success' : 'danger'} label="load" valueLabel={s === 8 ? 'ok' : 'full'} delay={1.2} duration={1.2} show={ddos} />
      <Label x={850} y={620} size="sm" tone={s === 8 ? 'success' : 'danger'} weight={650} wrap={240} show={ddos} delay={2.6}>
        {s === 8 ? 'real user served' : 'real user dropped'}
      </Label>

      {/* 9: summary */}
      <Table
        x={60}
        y={170}
        columns={['attack', 'abuses', 'defence']}
        colW={[220, 330, 330]}
        rowH={64}
        rows={[
          ['SQL injection', 'input becomes SQL', 'parameterized queries'],
          ['XSS', "shows user's script", 'escape output, CSP'],
          ['CSRF', 'auto-sent cookies', 'CSRF token, SameSite'],
          ['DDoS', 'finite capacity', 'filter, rate-limit'],
        ]}
        highlightCols={{ 2: 'success' }}
        show={s === 9}
      />
    </>
  );
}

export default defineChapter({
  title: 'Four attacks, four defences',
  steps: [
    {
      caption: 'Four classic attacks: **SQL injection**, **XSS**, **CSRF** and **DDoS**. Each abuses a different kind of trust, and each has a standard defence.',
      duration: 8000,
    },
    {
      caption: '**SQL injection.** The code pastes user input into SQL text. The attacker types `\' OR \'1\'=\'1`: the quote closes the string, and the always-true condition makes the query return every row.',
      duration: 13000,
    },
    {
      caption: 'Defence: **parameterized queries**. The `?` placeholder sends the input separately, as a value. The database looks for a user literally named that text, and finds none. Input can never become code.',
      duration: 11500,
    },
    {
      caption: '**XSS**, cross-site scripting. The attacker posts a comment containing a script. The site shows it to every visitor, and Bob\'s browser runs it as if the site wrote it.',
      duration: 11000,
    },
    {
      caption: 'Defence: **escape output**. Before showing user text, turn `<` into `&lt;` and so on. The browser displays the comment as text instead of running it.',
      duration: 10000,
    },
    {
      caption: '**CSRF**, cross-site request forgery. You are logged in to your bank, then visit an evil page. It holds a hidden form that posts a transfer to the bank, and your browser attaches your bank cookie automatically.',
      duration: 13500,
      checkpoint: {
        prompt: 'The evil site cannot read your bank cookie. Does its forged transfer request still succeed?',
        options: ['No: without the cookie it fails', 'Yes: the browser attaches the bank cookie by itself', 'Only if the bank uses HTTPS'],
        answer: 1,
        explanation: 'Browsers send a site\'s cookies with every request to that site, whoever started it. The evil page only needs to make the browser send the request.',
      },
    },
    {
      caption: 'Defence: a **CSRF token**, a random secret the bank puts in its own forms and checks on submit; other sites cannot read it. **SameSite** cookies also stop the browser sending the cookie on requests started by other sites.',
      duration: 13000,
    },
    {
      caption: '**DDoS**, distributed denial of service. Many hijacked machines flood the service at once. Its capacity fills up, and the real user\'s request is dropped.',
      duration: 10000,
    },
    {
      caption: 'Defence: filter at the edge, before traffic reaches you (a CDN or scrubbing service), **rate-limit** each client, and keep spare capacity to scale out. The real user gets through.',
      duration: 11000,
    },
    {
      caption: 'The interview summary: parameterized queries stop injection, escaping stops XSS, CSRF tokens and SameSite stop CSRF, and edge filtering with rate limits absorbs DDoS. XSS runs code inside the site; CSRF borrows your cookies from outside.',
      duration: 13500,
    },
  ],
  Scene,
});

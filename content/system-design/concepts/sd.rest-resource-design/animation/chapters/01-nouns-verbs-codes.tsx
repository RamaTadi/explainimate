'use client';
import { Box, CodeBlock, Label, SceneTitle, Table, Travel, codeLineY, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   requests in flight info · the posts resource ink · 2xx success · 4xx warning · 5xx danger
 *   verb-style URLs (the anti-pattern) danger · the step's current line accent
 * Post ids and titles are illustrative.
 */

const CODE_X = 40;
const CODE_Y = 160;
const REQS = ['GET    /posts', 'POST   /posts     {title}', 'GET    /posts/99', 'POST   /posts     {}', 'PATCH  /posts/42  {title}', 'DELETE /posts/42'];

const STATUS: { code: string; text: string; tone: Tone }[] = [
  { code: '200', text: 'OK', tone: 'success' },
  { code: '201', text: 'Created', tone: 'success' },
  { code: '204', text: 'No Content', tone: 'success' },
  { code: '400', text: 'Bad Request', tone: 'warning' },
  { code: '404', text: 'Not Found', tone: 'warning' },
];
const statusX = (i: number) => 144 + i * 180;
const STATUS_Y = 650;

// scene step -> [request line (1-based), status index]
const CALL: Record<number, [number, number]> = { 2: [1, 0], 3: [2, 1], 4: [3, 4], 5: [4, 3], 6: [5, 0], 7: [6, 2] };

type Row = [number, string];
const ROWS: Record<number, Row[]> = {
  0: [[41, 'Hello'], [42, 'Scaling 101']],
  3: [[41, 'Hello'], [42, 'Scaling 101'], [43, 'Hi']],
  6: [[41, 'Hello'], [42, 'New title'], [43, 'Hi']],
  7: [[41, 'Hello'], [43, 'Hi']],
};

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const calls = s >= 2 && s <= 7;
  const call = CALL[s];
  const rows = c.pick(ROWS);
  const changed = s === 3 ? 43 : s === 6 ? 42 : -1;
  const hi = rows.findIndex((r) => r[0] === changed);

  return (
    <>
      <SceneTitle sub="nouns in the URL, the method as the verb, a code for the outcome">REST resources</SceneTitle>

      {/* step 0: verbs in URLs */}
      <CodeBlock x={120} y={170} w={560} lang="text" title="one URL per action (avoid)" code={'/getAllPosts\n/createPost\n/updatePostTitle?id=42\n/deletePost?id=42'} highlight={[1, 2, 3, 4]} highlightTone="danger" show={s === 0} />
      <Label x={400} y={500} size="sm" tone="danger" wrap={620} show={s === 0} delay={0.8}>
        every action needs a new URL, and every API invents its own names
      </Label>

      {/* step 1: resources as nouns */}
      <Box x={250} y={260} w={300} h={80} label="/posts" sub="the collection" mono tone="ink" fill="soft" show={s === 1} />
      <Box x={250} y={420} w={300} h={80} label="/posts/42" sub="one post" mono tone="ink" fill="soft" show={s === 1} delay={0.5} />
      <Box x={250} y={580} w={400} h={80} label="/posts/42/comments" sub="comments of post 42" mono tone="ink" fill="soft" show={s === 1} delay={1} />
      <Label x={720} y={420} size="sm" tone="muted" wrap={380} show={s === 1} delay={1.6}>
        plural nouns; the HTTP method (GET, POST, PATCH, DELETE) supplies the verb
      </Label>

      {/* steps 2-7: requests, the resource, and the status panel */}
      <CodeBlock x={CODE_X} y={CODE_Y} w={500} lang="text" code={REQS.join('\n')} highlight={call ? [call[0]] : []} focus={calls} show={calls} />
      <Table x={570} y={170} columns={['id', 'title']} colW={[100, 280]} rowH={52} rowKeys={rows.map((r) => r[0])} rows={rows} highlightRows={hi >= 0 ? { [hi]: 'success' } : {}} label="posts" show={calls} />
      {calls && call && (
        <Travel key={`req-${s}`} path={[[CODE_X + 500, codeLineY(CODE_Y, call[0])], [560, 300]]} label="request" size="xs" tone="info" absorb delay={0.4} duration={1} />
      )}
      {calls && call && (
        <Travel key={`res-${s}`} path={[[760, 440], [760, 560], [statusX(call[1]), 560], [statusX(call[1]), STATUS_Y - 40]]} label={STATUS[call[1]]!.code} size="xs" tone={STATUS[call[1]]!.tone} absorb delay={1.6} duration={1.4} />
      )}
      {STATUS.map((st, i) => {
        const lit = call?.[1] === i;
        return (
          <Box
            key={st.code}
            x={statusX(i)}
            y={STATUS_Y}
            w={168}
            h={70}
            label={st.code}
            sub={st.text}
            mono
            labelSize="sm"
            tone={lit ? st.tone : 'muted'}
            fill={lit ? 'soft' : 'surface'}
            glow={lit}
            glowTone={st.tone}
            show={calls}
            delay={lit ? 3 : 0}
          />
        );
      })}
      <Label x={760} y={480} size="xs" mono tone="success" show={s === 3} delay={3.2}>
        Location: /posts/43
      </Label>
      <Label x={760} y={480} size="xs" mono tone="warning" show={s === 5} delay={3.2}>
        {'{"error": "title is required"}'}
      </Label>
      <Label x={760} y={480} size="xs" tone="warning" show={s === 4} delay={3.2}>
        no post 99 in the collection
      </Label>

      {/* step 8: the three families */}
      <Box x={500} y={250} w={760} h={100} label="2xx: it worked" sub="200 OK · 201 Created · 204 No Content" tone="success" fill="soft" show={s === 8} />
      <Box x={500} y={400} w={760} h={100} label="4xx: the client made a mistake" sub="fix the request; sending it again fails again" tone="warning" fill="soft" show={s === 8} delay={0.6} glow glowTone="warning" />
      <Box x={500} y={550} w={760} h={100} label="5xx: the server failed" sub="not the client's fault; retrying later may work" tone="danger" fill="soft" show={s === 8} delay={1.2} />

      <Label x={500} y={420} size="md" wrap={820} show={s === 9} delay={0.2}>
        Nouns in the URL, the method as the verb, and a status code for the outcome: 201 created, 400 bad input, 404 missing, 5xx server failure.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Nouns, verbs and codes',
  steps: [
    { caption: 'A first try at a blog API puts the action in the URL: `/createPost`, `/deletePost`. Every new action needs a new URL, and every team names them differently.', duration: 10500 },
    { caption: 'REST names **resources**, the things the API manages, with plural nouns: `/posts` is the collection, `/posts/42` is one post, `/posts/42/comments` belongs to it. The **HTTP method** supplies the verb.', duration: 12500 },
    { caption: '`GET /posts` reads the collection. The server answers **200 OK** with the list. Every response starts with a three-digit **status code** that says what happened.', duration: 11000 },
    { caption: '`POST /posts` with a title in the request body creates post 43. The answer is **201 Created**, and the response says where the new post lives: `/posts/43`.', duration: 11000 },
    {
      caption: '`GET /posts/99` asks for a post that does not exist. The server answers **404 Not Found**.',
      duration: 9500,
      checkpoint: {
        prompt: 'A client sends GET /posts/99, but there is no post 99. Which status code fits?',
        options: ['200 OK with an empty body', '404 Not Found', '500 Internal Server Error'],
        answer: 1,
        explanation: 'The resource does not exist. That is 404: the request named something missing. 500 would blame the server, which did nothing wrong.',
      },
    },
    { caption: '`POST /posts` with an empty body breaks the rules: no title. The answer is **400 Bad Request**, with a short message naming the bad field.', duration: 10500 },
    { caption: '`PATCH /posts/42` changes some fields of post 42 and returns **200 OK**. (`PUT` would replace the whole post instead.)', duration: 9500 },
    { caption: '`DELETE /posts/42` removes it. There is nothing to send back, so **204 No Content** says "done, empty body".', duration: 9500 },
    { caption: 'Learn the families: **2xx** it worked, **4xx** the client made a mistake and must fix the request, **5xx** the server failed and a retry later may succeed. Client code can react to the family automatically.', duration: 12500 },
    { caption: 'The interview answer: name resources with plural nouns, let the HTTP method be the verb, and report outcomes with status codes: 201 for created, 400 for invalid input, 404 for missing, 5xx for server failures.', duration: 11500 },
  ],
  Scene,
});

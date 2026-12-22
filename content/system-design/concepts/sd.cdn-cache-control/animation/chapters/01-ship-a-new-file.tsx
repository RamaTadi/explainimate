'use client';
import { Box, CodeBlock, Label, NetNode, SceneTitle, Table, Travel, defineChapter, useLessonClock, type Point, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   user ink · CDN edge accent · origin info · files and requests in flight warning
 *   stale copy danger · fresh copy success
 */

const ORIGIN: Point = [140, 330];
const EDGE: Point = [500, 330];
const USER: Point = [860, 330];
const REQ = 314;
const REP = 348;
const go = (a: Point, b: Point): Point[] => [[a[0] - 52, REQ], [b[0] + 52, REQ]]; // right to left
const back = (a: Point, b: Point): Point[] => [[a[0] + 52, REP], [b[0] - 52, REP]]; // left to right

type Held = [string, Tone, number]; // label, tone, appears at (s)

const CODE: Record<number, string> = {
  0: 'HTTP/1.1 200 OK\nCache-Control: public, max-age=86400',
  3: '<link rel="stylesheet" href="/app.a93f.css">',
  4: '/app.a93f.css   Cache-Control: max-age=31536000, immutable\n/index.html     Cache-Control: no-cache',
  5: 'purge /app.css   (sent to the CDN)',
};

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const diag = s <= 5;
  const code = c.pick(CODE);

  const edgeHeld: Held[] =
    s === 0
      ? [['empty', 'faint', 0], ['app.css v1 · 24 h', 'accent', 2]]
      : s === 1
        ? [['app.css v1 · 21 h left', 'accent', 0]]
        : s === 2
          ? [['app.css v1 · 21 h left', 'danger', 0]]
          : s === 3
            ? [['app.css v1', 'faint', 0], ['app.a93f.css v2', 'success', 2.3]]
            : s === 4
              ? [['app.a93f.css · 1 year', 'success', 0]]
              : [['app.css v1', 'danger', 0], ['empty', 'faint', 1.5], ['app.css v2', 'success', 3.6]];
  const originVal = s === 0 ? 'app.css v1' : s === 3 || s === 4 ? 'app.a93f.css v2' : 'app.css v2';

  return (
    <>
      <SceneTitle sub="how long an edge keeps a file, and how to replace it">CDN freshness</SceneTitle>

      <NetNode kind="server" x={ORIGIN[0]} y={ORIGIN[1]} size={96} label="origin" tone="info" show={diag} glow={s === 1} />
      <NetNode kind="cache" x={EDGE[0]} y={EDGE[1]} size={96} label="CDN edge" tone="accent" show={diag} />
      <NetNode kind="user" x={USER[0]} y={USER[1]} size={84} label="user" tone="ink" show={diag} />

      <Box key={`o-${originVal}`} x={ORIGIN[0] + 5} y={205} w={260} h={48} label={originVal} mono labelSize="sm" tone="info" fill="surface" tag="origin has" show={diag} delay={s === 1 ? 0.4 : 0} from="scale" />
      {edgeHeld.map(([lab, tone, at], i) => (
        <Box key={`e-${s}-${i}`} x={EDGE[0]} y={205} w={380} h={48} label={lab} mono labelSize="sm" tone={tone} fill="surface" tag={i === 0 ? 'edge holds' : undefined} show={diag} delay={at} from={at ? 'scale' : 'fade'} glow={at > 0} glowTone={tone} />
      ))}

      {/* step 0: the origin sends v1 with its header */}
      {s === 0 && <Travel key="v1" path={back(ORIGIN, EDGE)} label="app.css v1" tone="info" delay={0.6} duration={1.2} absorb />}

      {/* step 2: the edge serves the stale copy */}
      {s === 2 && <Travel key="q2" path={go(USER, EDGE)} label="/app.css" delay={0.2} duration={0.8} absorb />}
      {s === 2 && <Travel key="a2" path={back(EDGE, USER)} label="v1 (old)" tone="danger" delay={1.2} duration={0.8} until={0.8} />}
      <Label x={680} y={445} size="sm" weight={650} tone="danger" show={s === 2} delay={1.9}>
        stale until the 24 h run out
      </Label>

      {/* step 3: a new name is a new URL: miss, fetch */}
      {s === 3 && <Travel key="q3" path={go(USER, EDGE)} label="/app.a93f.css" delay={0.2} duration={0.8} absorb />}
      <Label x={EDGE[0]} y={445} size="sm" weight={650} tone="danger" show={s === 3} delay={1}>
        new URL: miss
      </Label>
      {s === 3 && <Travel key="f3" path={go(EDGE, ORIGIN)} label="fetch" delay={1.1} duration={0.7} absorb />}
      {s === 3 && <Travel key="b3" path={back(ORIGIN, EDGE)} label="v2" tone="info" delay={1.8} duration={0.6} absorb />}
      {s === 3 && <Travel key="a3" path={back(EDGE, USER)} label="v2" tone="success" delay={2.5} duration={0.7} until={0.8} />}

      {/* step 5: purge */}
      {s === 5 && <Travel key="p5" path={[[ORIGIN[0], 420], [EDGE[0], 420], [EDGE[0], 382]]} label="purge /app.css" tone="danger" delay={0.3} duration={1.1} absorb />}
      {s === 5 && <Travel key="q5" path={go(USER, EDGE)} label="/app.css" delay={2} duration={0.7} absorb />}
      {s === 5 && <Travel key="f5" path={go(EDGE, ORIGIN)} label="fetch" delay={2.7} duration={0.6} absorb />}
      {s === 5 && <Travel key="b5" path={back(ORIGIN, EDGE)} label="v2" tone="info" delay={3.3} duration={0.5} absorb />}
      {s === 5 && <Travel key="a5" path={back(EDGE, USER)} label="v2" tone="success" delay={3.9} duration={0.6} until={0.8} />}

      <CodeBlock x={40} y={490} w={920} lang="text" code={code} highlight={s === 0 ? [2] : [1]} title={s === 3 ? 'index.html' : s === 5 ? 'purge request' : 'response headers'} show={diag && s !== 1 && s !== 2} />
      <Label x={500} y={560} size="sm" tone="muted" wrap={860} show={s === 1} delay={0.8}>
        the deploy changed the origin, not the copies already on the edges
      </Label>
      <Label x={500} y={705} size="sm" tone="muted" wrap={880} show={s === 5} delay={4.6}>
        browsers that already saved v1 keep it until their own max-age ends
      </Label>

      <Table
        x={40}
        y={170}
        columns={['tool', 'how', 'use it for']}
        colW={[230, 360, 330]}
        rowH={70}
        rows={[
          ['hashed name', 'new version = new URL', 'CSS, JS, images'],
          ['short cache', 'no-cache on HTML', 'pages naming files'],
          ['purge', 'delete path on edges', 'emergencies'],
        ]}
        highlightRows={{ 0: 'success' }}
        show={s >= 6}
      />
    </>
  );
}

export default defineChapter({
  title: 'Ship a new file',
  steps: [
    { caption: 'The origin sends `app.css` with `Cache-Control: public, max-age=86400`: any cache, including CDN edges, may serve this copy for 86,400 seconds, one day, without asking again. The edge stores it.', duration: 11000 },
    { caption: 'Three hours later you deploy a new `app.css`. The origin now has v2. The edge still holds v1, with 21 hours left on its timer.', duration: 9000 },
    {
      caption: 'A user asks for `/app.css`. The edge has a copy that has not expired, so it serves **v1**, the old file. It will keep doing that until its day is up.',
      duration: 10000,
      checkpoint: {
        prompt: 'After the deploy, a user requests `/app.css` from the edge, which cached v1 three hours ago with max-age of one day. What do they get?',
        options: ['v2: the edge notices the deploy', 'v1: the edge serves its copy until max-age runs out', 'An error'],
        answer: 1,
        explanation: 'The edge does not know the origin changed. max-age says the copy is fresh for a day, so it keeps serving v1.',
      },
    },
    { caption: 'Fix 1, **cache busting**: put a hash of the file\'s content in its name. The new HTML points at `app.a93f.css`. No edge has seen that URL, so it misses, fetches v2 and serves it.', duration: 11500 },
    { caption: 'A hashed file never changes, so it can be cached for a **year**. The HTML that lists the names gets `no-cache`, meaning check with the origin first, so users see new names quickly.', duration: 11000 },
    { caption: 'Fix 2, **purge**: tell the CDN to delete `/app.css` from every edge. The next request misses and fetches v2. Good for emergencies, but browsers that already saved v1 keep it.', duration: 11500 },
    { caption: 'The interview answer: edges keep a file for its max-age, so deploys can serve stale files. Hash static filenames so each version is a new URL cached for long, keep HTML cache short, and purge only in emergencies.', duration: 11000 },
  ],
  Scene,
});

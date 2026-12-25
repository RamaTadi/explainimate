'use client';
import { Arrow, Box, Label, Meter, NetNode, SceneTitle, Table, Travel, defineChapter, useLessonClock } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   browser ink · browser cache info · server muted
 *   request in flight warning · full response (with body) success
 *   304 (headers only) accent · stale copy danger
 */

type P = readonly [number, number];
const BROWSER: P = [110, 230];
const SERVER: P = [890, 230];
const R = 42;
const OUT: [P, P] = [[BROWSER[0] + R, 200], [SERVER[0] - R, 200]];
const BACK: [P, P] = [[SERVER[0] - R, 268], [BROWSER[0] + R, 268]];

// per step: age of the cached copy (seconds), max-age 60 (illustrative clock)
const AGE: Record<number, number> = { 0: 0, 1: 20, 2: 90, 3: 0, 4: 0 };

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const etag = s >= 4 ? '"v2"' : '"v1"';
  const age = AGE[s] ?? 0;
  const stale = s === 2;
  const cacheOn = s <= 4;

  return (
    <>
      <SceneTitle sub="reuse it while fresh, ask when stale">HTTP caching</SceneTitle>

      <NetNode kind="client" x={BROWSER[0]} y={BROWSER[1]} size={84} label="browser" />
      <NetNode kind="server" x={SERVER[0]} y={SERVER[1]} size={84} label="server" tone="muted" />
      <Arrow from={[BROWSER[0] + R + 6, 234]} to={[SERVER[0] - R - 6, 234]} head="none" tone="faint" width="hair" />

      {/* step 0: first visit */}
      {s === 0 && (
        <>
          <Travel key="q0" path={OUT} label="GET /app.js" tone="warning" absorb duration={1.4} delay={0.2} />
          <Travel key="a0" path={BACK} label="200 + file" tone="success" absorb duration={1.4} delay={1.8} />
        </>
      )}
      <Box x={500} y={350} w={520} h={88} label="200 OK · Cache-Control: max-age=60" sub={'ETag: "v1"   (version tag)'} mono labelSize="sm" tone="success" fill="soft" show={s === 0} delay={2.4} />

      {/* step 1: fresh: served locally */}
      <Box x={500} y={350} w={560} h={70} label="fresh: served from cache, no request sent" labelSize="sm" tone="info" fill="soft" glow show={s === 1} delay={0.5} />
      <Label x={500} y={200} size="sm" tone="faint" show={s === 1}>
        (nothing on the wire)
      </Label>

      {/* step 2: stale: conditional request */}
      {s === 2 && <Travel key="q2" path={OUT} label={'If-None-Match: "v1"'} tone="warning" absorb duration={1.6} delay={1.0} />}
      <Box x={500} y={350} w={560} h={70} label={'GET /app.js + If-None-Match: "v1"'} mono labelSize="sm" tone="warning" fill="soft" show={s === 2} delay={0.4} />
      <Label x={500} y={420} size="sm" tone="muted" show={s === 2} delay={1.6}>
        "I have version v1. Has it changed?"
      </Label>

      {/* step 3: 304 */}
      {s === 3 && <Travel key="a3" path={BACK} label="304" tone="accent" glow absorb duration={1.2} delay={0.3} />}
      <Box x={500} y={350} w={560} h={70} label="304 Not Modified · no body" mono labelSize="sm" tone="accent" fill="soft" glow show={s === 3} delay={1.2} />

      {/* step 4: changed on the server */}
      {s === 4 && (
        <>
          <Travel key="q4" path={OUT} label={'If-None-Match: "v1"'} tone="warning" absorb duration={1.4} delay={0.2} />
          <Travel key="a4" path={BACK} label="200 + new file" tone="success" absorb duration={1.4} delay={1.8} />
        </>
      )}
      <Label x={730} y={330} size="sm" tone="muted" show={s === 4}>
        file changed: now "v2"
      </Label>
      <Box x={500} y={410} w={520} h={70} label={'200 OK · ETag: "v2" · new body'} mono labelSize="sm" tone="success" fill="soft" show={s === 4} delay={2.4} />

      {/* the browser cache */}
      <Table
        x={40}
        y={500}
        label="browser cache"
        columns={['url', 'ETag', 'age']}
        colW={[170, 120, 140]}
        rowH={52}
        rows={[['/app.js', etag, `${age} s`]]}
        rowKeys={[`row${etag}`]}
        highlightRows={{ 0: stale ? 'danger' : 'info' }}
        show={cacheOn}
        delay={s === 0 ? 2.8 : s === 4 ? 2.8 : s === 3 ? 1.4 : 0}
      />
      <Meter
        x={540}
        y={560}
        w={400}
        value={Math.min(1, age / 60)}
        tone={stale ? 'danger' : 'info'}
        label="age vs max-age 60 s"
        valueLabel={stale ? 'stale' : 'fresh'}
        show={cacheOn}
        delay={s === 3 ? 1.4 : 0.3}
      />
      <Label x={740} y={620} size="sm" tone={s === 3 ? 'accent' : 'faint'} wrap={400} show={s === 3} delay={1.6}>
        clock reset: fresh for another 60 s
      </Label>

      {/* step 5: Cache-Control values */}
      <Table
        x={40}
        y={340}
        columns={['Cache-Control', 'meaning']}
        colW={[240, 680]}
        rowH={64}
        rows={[
          ['max-age=60', 'reuse for 60 s without asking'],
          ['no-cache', 'store it, but revalidate before every use'],
          ['no-store', 'never store it (sensitive data)'],
        ]}
        highlightRows={{ 1: 'accent' }}
        show={s >= 5}
      />
      <Label x={500} y={630} size="sm" tone="accent" wrap={860} show={s === 5} delay={0.6}>
        trap: no-cache does not mean "do not cache"
      </Label>
      <Label x={500} y={630} size="sm" tone="muted" wrap={860} show={s === 6}>
        fresh: reuse · stale: ask · same: 304 · changed: 200
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Fresh, stale, 304',
  steps: [
    {
      caption: 'First visit: `GET /app.js`. The server sends the file with two headers. `Cache-Control: max-age=60` means "reuse this for 60 seconds". The **ETag** is a version tag for the content, like a fingerprint. The browser stores the copy.',
      duration: 13500,
    },
    {
      caption: 'Twenty seconds later the page needs `app.js` again. The copy is only 20 seconds old, so it is **fresh**: the browser uses it straight from its cache. No request is sent at all.',
      duration: 11000,
    },
    {
      caption: 'Ninety seconds in, the copy is **stale**. It is probably still right, so instead of downloading again the browser sends a **conditional request**: `If-None-Match: "v1"`, "has it changed?".',
      duration: 12000,
    },
    {
      caption: 'The file on the server still has ETag `"v1"`, so the server replies **`304 Not Modified`** with no body. The browser keeps its copy and treats it as fresh for another 60 seconds. Only headers travelled.',
      duration: 13000,
      checkpoint: {
        prompt: 'The browser revalidates with If-None-Match: "v1", and the file has not changed. What does the server send?',
        options: ['200 OK with the whole file again', '304 Not Modified with no body', '404 Not Found'],
        answer: 1,
        explanation: '304 means "your copy is still current". The server skips the body, which saves the download.',
      },
    },
    {
      caption: 'Later someone deploys a new `app.js`, so its ETag becomes `"v2"`. Now the same conditional request gets `200 OK` with the new file and the new tag, and the cache is replaced.',
      duration: 11500,
    },
    {
      caption: 'Three `Cache-Control` values to know. `max-age` sets the fresh period. `no-cache` means "you may store it, but **revalidate before every use**". `no-store` means never keep a copy, for sensitive pages. Caching applies mainly to GET, which only reads.',
      duration: 14000,
    },
    {
      caption: 'Interview answer: `max-age` lets the browser reuse a copy without asking. When it goes stale it revalidates with `If-None-Match` and the ETag; the server answers **304** with no body if nothing changed, or 200 with the new version.',
      duration: 12500,
    },
  ],
  Scene,
});

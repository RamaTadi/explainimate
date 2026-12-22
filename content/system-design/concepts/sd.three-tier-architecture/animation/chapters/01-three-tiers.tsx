'use client';
import { Arrow, Label, NetNode, SceneTitle, Swimlane, Table, Travel, defineChapter, useLessonClock, type Point } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   presentation tier info · application tier accent · data tier success
 *   requests in flight warning · a forbidden shortcut danger
 */

const LANE_X = 60;
const LANE_W = 880;
const TIER_Y = { p: 140, a: 330, d: 520 };
const LANE_H = 170;
const NODE = 80;
const BROWSER: Point = [470, 225];
const WEB: Point = [780, 225];
const APP: Point = [780, 415];
const DB: Point = [780, 605];
const RIGHT = 890;

const toWeb: Point[] = [[BROWSER[0] + 42, 225], [WEB[0] - 42, 225]];
const webToApp: Point[] = [[WEB[0] + 42, 225], [RIGHT, 225], [RIGHT, 415], [APP[0] + 42, 415]];
const appToDb: Point[] = [[APP[0] + 42, 415], [RIGHT, 415], [RIGHT, 605], [DB[0] + 42, 605]];
const back = (p: Point[]) => [...p].reverse();

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const diagram = s <= 6;
  const dimP = s === 3;
  const dimA = s === 1;
  const dimD = s === 1 || s === 2;
  const scaled = s === 6;

  return (
    <>
      <SceneTitle sub="presentation, application, data">Three tiers</SceneTitle>

      <Swimlane x={LANE_X} y={TIER_Y.p} w={LANE_W} h={LANE_H} title="Presentation tier" sub="what the user sees" tone="info" active={s === 0 || s === 1 || s === 4} dim={dimP} show={diagram} />
      <Swimlane x={LANE_X} y={TIER_Y.a} w={LANE_W} h={LANE_H} title="Application tier" sub="business logic" tone="accent" active={s === 2 || scaled} dim={dimA} show={diagram} delay={0.2} />
      <Swimlane x={LANE_X} y={TIER_Y.d} w={LANE_W} h={LANE_H} title="Data tier" sub="stores the data" tone="success" active={s === 3} dim={dimD} show={diagram} delay={0.4} />

      <NetNode kind="client" x={BROWSER[0]} y={BROWSER[1]} size={NODE} label="browser" tone="info" show={diagram} />
      <NetNode kind="server" x={WEB[0]} y={WEB[1]} size={NODE} label="web server" tone="info" glow={s === 1} show={diagram} />
      <NetNode kind="server" x={APP[0]} y={APP[1]} size={NODE} label={scaled ? 'app 1' : 'app server'} tone="accent" glow={s === 2} show={diagram} />
      <NetNode kind="server" x={APP[0] - 190} y={APP[1]} size={NODE} label="app 2" tone="accent" show={scaled} delay={0.4} />
      <NetNode kind="server" x={APP[0] - 380} y={APP[1]} size={NODE} label="app 3" tone="accent" show={scaled} delay={0.7} />
      <NetNode kind="db" x={DB[0]} y={DB[1]} size={NODE} label="database" tone="success" glow={s === 3} show={diagram} />

      {/* the links between neighbouring tiers */}
      <Arrow from={toWeb[0]!} to={toWeb[1]!} tone="faint" head="both" show={diagram && !scaled} />
      <Arrow from={[RIGHT, 270]} to={[RIGHT, 370]} tone="faint" head="both" show={diagram && !scaled} />
      <Arrow from={[RIGHT, 460]} to={[RIGHT, 560]} tone="faint" head="both" show={diagram && !scaled} />

      {/* step 1: a static file never leaves the presentation tier */}
      {s === 1 && <Travel key="logo-req" path={toWeb} label="/logo.png" size="xs" duration={1.1} delay={0.4} absorb />}
      {s === 1 && <Travel key="logo-res" path={back(toWeb)} label="logo.png" size="xs" tone="info" duration={1.1} delay={1.8} absorb />}
      <Label x={625} y={190} size="xs" tone="info" show={s === 1} delay={2.4}>
        from disk
      </Label>

      {/* step 2: a dynamic request goes down */}
      {s === 2 && <Travel key="ord-1" path={toWeb} label="/orders" size="xs" duration={1} delay={0.3} absorb />}
      {s === 2 && <Travel key="ord-2" path={webToApp} label="/orders" size="xs" duration={1.4} delay={1.3} absorb />}
      <Label x={540} y={415} size="xs" tone="accent" show={s === 2} delay={2.8}>
        is this user logged in? yes
      </Label>

      {/* step 3: the data tier answers */}
      {s === 3 && <Travel key="sql" path={appToDb} label="SQL" size="xs" duration={1.3} delay={0.3} absorb />}
      {s === 3 && <Travel key="rows" path={back(appToDb)} label="3 rows" size="xs" tone="success" duration={1.3} delay={1.9} absorb />}

      {/* step 4: back up to the user */}
      {s === 4 && <Travel key="page-1" path={back(webToApp)} label="JSON" size="xs" tone="accent" duration={1.4} delay={0.3} absorb />}
      {s === 4 && <Travel key="page-2" path={back(toWeb)} label="JSON" size="xs" tone="accent" duration={1} delay={1.8} glow absorb />}
      <Label x={320} y={255} size="xs" tone="info" show={s === 4} delay={2.9}>
        your 3 orders
      </Label>

      {/* step 5: no shortcut from the browser to the database */}
      <Arrow from={[BROWSER[0], 270]} to={[DB[0] - 50, 590]} tone="danger" dashed show={s === 5} draw />
      <Label x={520} y={520} size="sm" tone="danger" show={s === 5} delay={0.8}>
        ✕ never
      </Label>
      <Label x={250} y={640} size="xs" tone="muted" anchor="middle" wrap={300} show={s === 5} delay={1.2}>
        database password and every rule stay off users&apos; devices
      </Label>

      {/* step 6: scale one tier on its own */}
      <Label x={200} y={470} size="xs" tone="accent" show={scaled} delay={1}>
        3 copies of the logic
      </Label>
      <Label x={560} y={660} size="xs" tone="success" show={scaled} delay={1.2}>
        still one database
      </Label>

      <Table
        x={70}
        y={190}
        columns={['', 'web server', 'application server']}
        colW={[200, 330, 330]}
        rowH={64}
        rows={[
          ['speaks', 'HTTP', 'your program'],
          ['serves', 'images, style sheets', 'pages, JSON'],
          ['does', 'accept and forward', 'login, rules, SQL'],
          ['tier', 'presentation', 'application'],
        ]}
        highlightCols={{ 2: 'accent' }}
        show={s === 7}
      />

      <Label x={500} y={380} size="md" wrap={820} show={s === 8} delay={0.2}>
        Presentation, application and data tiers each talk only to their neighbour, so each tier can change and scale on its own.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Three tiers',
  steps: [
    { caption: 'A web application split into **three tiers**: the **presentation** tier the user sees, the **application** tier that holds the business logic, and the **data** tier that stores everything.', duration: 10000 },
    { caption: 'The browser asks for `/logo.png`. The **web server**, which speaks HTTP and accepts connections, serves fixed files like this straight from disk. The lower tiers are never involved.', duration: 10500 },
    { caption: 'Now the user opens "My orders". The web server cannot answer that from a file, so it forwards the request down to the **application server**, which runs your code and first checks who the user is.', duration: 11000 },
    { caption: 'The application server asks the **database** for this user\'s orders with a SQL query. Three rows come back up to the application tier.', duration: 9500 },
    { caption: 'The application server turns the rows into JSON or a page and sends it up through the web server to the browser. Down through each tier, and back up.', duration: 9500 },
    {
      caption: 'The browser **never** talks to the database directly. Each tier talks only to its neighbour, so the database password and every rule stay on the server side, where they cannot be skipped.',
      duration: 11500,
      checkpoint: {
        prompt: 'Could the browser skip two tiers and query the database directly to save time?',
        options: ['Yes, it is faster, so it is common', 'No: each tier talks only to its neighbour'],
        answer: 1,
        explanation: 'Letting browsers reach the database would put its password on users\' devices and let them bypass the rules in the application tier.',
      },
    },
    { caption: 'Because the tiers are separate, each **scales on its own**. When the logic is busy, run three application servers and keep one database. The cost of the split is extra network hops on every request.', duration: 11000 },
    { caption: 'Web server vs application server: the web server speaks HTTP, serves fixed files and forwards the rest; the application server runs your program, applies the rules and queries the database.', duration: 11000 },
    { caption: 'The interview answer: an app is split into presentation, application and data tiers. Each talks only to its neighbour, so each can change and scale independently.', duration: 9000 },
  ],
  Scene,
});

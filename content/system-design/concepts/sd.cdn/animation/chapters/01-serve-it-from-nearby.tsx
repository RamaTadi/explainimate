'use client';
import { Arrow, Box, Label, Meter, NetNode, SceneTitle, Table, Travel, defineChapter, useLessonClock, type Point } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   users ink · edge servers accent · origin info · the file in flight warning
 *   a hit success · a miss danger
 * Distances and wait times are illustrative.
 */

const ORIGIN: Point = [130, 400];
const CITIES = [
  { k: 'mum', name: 'Mumbai', y: 235 },
  { k: 'lon', name: 'London', y: 400 },
  { k: 'syd', name: 'Sydney', y: 565 },
];
const EX = 560;
const UX = 870;
const toEdge = (y: number): Point[] => [[UX - 42, y], [EX + 46, y]];
const fromEdge = (y: number): Point[] => [[EX + 46, y + 14], [UX - 42, y + 14]];
const edgeToOrigin = (y: number): Point[] => [[EX - 46, y], [ORIGIN[0] + 56, ORIGIN[1]]];
const originToEdge = (y: number): Point[] => [[ORIGIN[0] + 56, ORIGIN[1] + 14], [EX - 46, y + 14]];

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const map = s <= 4;
  const edges = s >= 1 && map;
  const mum = CITIES[0]!.y;
  const lon = CITIES[1]!.y;
  // does each edge hold logo.png? [has it, appears at (s)]
  const held = (k: string): [boolean, number] => {
    if (k === 'mum') return s === 2 ? [true, 2.6] : [s >= 3, 0];
    if (k === 'lon') return s === 4 ? [true, 2.6] : [false, 0];
    return [false, 0];
  };
  const wait = c.pick({ 0: 0.9, 1: 0, 2: 0.95, 3: 0.12, 4: 0 });

  return (
    <>
      <SceneTitle sub={s === 0 ? 'one origin server, users everywhere' : 'edge caches near the users'}>CDN: content delivery network</SceneTitle>

      <NetNode kind="server" x={ORIGIN[0]} y={ORIGIN[1]} size={100} label="origin" sub="far away" tone="info" show={map} glow={s === 2 || s === 4} />
      {CITIES.map((ct) => (
        <NetNode key={`u-${ct.k}`} kind="user" x={UX} y={ct.y} size={72} label={`user, ${ct.name}`} tone="ink" show={map} />
      ))}

      {/* step 0: everyone travels to the origin */}
      {s === 0 && CITIES.map((ct, i) => <Travel key={`far-${ct.k}`} path={[[UX - 42, ct.y], [ORIGIN[0] + 56, ORIGIN[1]]]} label="logo.png?" delay={0.3 + i * 0.5} duration={1.8} absorb />)}
      <Label x={500} y={640} size="sm" tone="muted" wrap={860} show={s === 0} delay={1.5}>
        every request crosses the world to one server
      </Label>

      {/* edges */}
      {CITIES.map((ct, i) => {
        const [has, at] = held(ct.k);
        return (
          <g key={`e-${ct.k}`}>
            <Arrow from={[EX - 46, ct.y]} to={[ORIGIN[0] + 56, ORIGIN[1]]} tone="faint" dashed head="none" show={edges} />
            <NetNode kind="cache" x={EX} y={ct.y} size={84} tone="accent" show={edges} delay={s === 1 ? 0.3 + i * 0.3 : 0} glow={(s === 3 && i === 0) || (s === 4 && i === 1)} />
            <Box key={`hold-${ct.k}-${has}-${s}`} x={EX} y={ct.y - 66} w={170} h={34} label={has ? 'logo.png' : 'empty'} mono labelSize="xs" tone={has ? 'success' : 'faint'} fill={has ? 'soft' : 'surface'} show={edges} delay={at} from={at ? 'scale' : 'fade'} />
            <Label x={EX + 60} y={ct.y + 56} size="xs" tone="faint" anchor="start" show={edges}>
              {`edge, ${ct.name}`}
            </Label>
          </g>
        );
      })}
      <Label x={500} y={680} size="sm" tone="muted" show={s === 1} delay={1.2}>
        DNS gives each user a nearby edge
      </Label>

      {/* step 2: first Mumbai request misses and the edge pulls from the origin */}
      {s === 2 && <Travel key="q2" path={toEdge(mum)} label="logo.png?" delay={0.2} duration={0.6} absorb />}
      <Label x={EX - 100} y={mum - 66} anchor="end" size="sm" weight={650} tone="danger" show={s === 2} delay={0.8}>
        miss
      </Label>
      {s === 2 && <Travel key="pull" path={edgeToOrigin(mum)} label="fetch" delay={0.9} duration={0.8} absorb />}
      {s === 2 && <Travel key="back" path={originToEdge(mum)} label="logo.png" tone="info" delay={1.8} duration={0.8} absorb />}
      {s === 2 && <Travel key="ans2" path={fromEdge(mum)} label="logo.png" tone="warning" delay={2.7} duration={0.6} absorb />}

      {/* step 3: the next Mumbai user gets a hit */}
      {s === 3 && <Travel key="q3" path={toEdge(mum)} label="logo.png?" delay={0.2} duration={0.6} absorb />}
      {s === 3 && <Travel key="ans3" path={fromEdge(mum)} label="logo.png" tone="success" delay={0.9} duration={0.6} absorb />}
      <Label x={EX - 100} y={mum - 66} anchor="end" size="sm" weight={650} tone="success" show={s === 3} delay={0.8}>
        hit: served from nearby
      </Label>

      {/* step 4: London fills on its own first miss */}
      {s === 4 && <Travel key="q4" path={toEdge(lon)} label="logo.png?" delay={0.2} duration={0.6} absorb />}
      {s === 4 && <Travel key="pull4" path={edgeToOrigin(lon)} label="fetch" delay={0.9} duration={0.8} absorb />}
      {s === 4 && <Travel key="back4" path={originToEdge(lon)} label="logo.png" tone="info" delay={1.8} duration={0.8} absorb />}
      {s === 4 && <Travel key="ans4" path={fromEdge(lon)} label="logo.png" tone="warning" delay={2.7} duration={0.6} absorb />}

      <Meter x={300} y={712} w={400} value={map ? wait : 0} tone={s === 3 ? 'success' : 'warning'} label="Mumbai user's wait (illustrative)" delay={0.4} duration={s === 3 ? 0.5 : 2} show={s === 0 || s === 2 || s === 3} />

      {/* what to cache, pull vs push */}
      <Table
        x={60}
        y={170}
        columns={['put on a CDN', 'keep off it']}
        colW={[440, 440]}
        rowH={60}
        rows={[
          ['images, video', 'your cart'],
          ['CSS and JavaScript files', 'account pages'],
          ['public pages, same for all', 'anything per user'],
        ]}
        highlightCols={{ 0: 'success' }}
        show={s === 5}
      />
      <Table
        x={60}
        y={170}
        columns={['', 'how edges get the file', 'good for']}
        colW={[140, 400, 340]}
        rowH={66}
        rows={[
          ['pull', 'fetch on the first miss', 'the usual setup'],
          ['push', 'you upload it ahead', 'big files, launches'],
        ]}
        highlightRows={{ 0: 'accent' }}
        show={s >= 6}
      />
      <Label x={500} y={440} size="sm" tone="muted" wrap={860} show={s >= 6} delay={0.4}>
        Gains: shorter trips for users, far less load on the origin, and traffic spikes spread over many edges.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Serve it from nearby',
  steps: [
    { caption: 'Your site runs on one **origin** server, far away from most users. Every request for `logo.png`, from Mumbai, London or Sydney, crosses the world to that one server and back.', duration: 10000 },
    { caption: 'A **CDN** (content delivery network) adds **edge servers**, caches in many cities. When a browser looks up the CDN\'s name, DNS answers with a **nearby** edge\'s address. The edges start empty.', duration: 11000 },
    { caption: 'The first Mumbai user asks the Mumbai edge for `logo.png`: a **miss**. The edge fetches it from the origin once, keeps a copy and returns it. This first user still waits for the long trip.', duration: 11000 },
    {
      caption: 'The next Mumbai user asks for `logo.png`. The edge already has it: a **hit**, answered from nearby. The origin is not touched.',
      duration: 9000,
      checkpoint: {
        prompt: 'A second Mumbai user requests `logo.png`. Where is it served from?',
        options: ['The origin, again', 'The Mumbai edge, from its cache', 'The London edge'],
        answer: 1,
        explanation: 'The Mumbai edge stored a copy on the first miss, so later nearby users get a hit with a short trip.',
      },
    },
    { caption: 'Each edge fills on its **own** first miss. The first London user makes the London edge fetch `logo.png` once; after that, London users get hits too.', duration: 10000 },
    { caption: 'What to put on a CDN: files that are the **same for everyone**, such as images, video, CSS and JavaScript files and public pages. Keep personal responses, like a cart or account page, off it.', duration: 10500 },
    { caption: '**Pull** CDN: edges fetch on the first miss, as you just saw; the usual setup. **Push** CDN: you upload files ahead of time, for big files or a planned launch.', duration: 10000 },
    { caption: 'The interview answer: a CDN is a network of edge caches near users. DNS sends each user to a nearby edge, which serves cached files quickly and fetches from the origin only on a miss, cutting latency and origin load.', duration: 11000 },
  ],
  Scene,
});

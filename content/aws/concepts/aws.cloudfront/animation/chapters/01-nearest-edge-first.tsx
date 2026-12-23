'use client';
import { Arrow, Box, Label, Meter, NetNode, SceneTitle, Travel, defineChapter, useLessonClock, type Point } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   users ink · edge locations accent · regional edge cache ink · origin info
 *   request in flight warning · file coming back info · hit success · miss danger
 * Wait times are illustrative.
 */

const ORIGIN: Point = [120, 400];
const REC: Point = [400, 400];
const EDGES = [
  { k: 'syd', name: 'Sydney', y: 260 },
  { k: 'mel', name: 'Melbourne', y: 540 },
];
const EX = 650;
const UX = 890;
const toEdge = (y: number): Point[] => [[UX - 40, y], [EX + 46, y]];
const fromEdge = (y: number): Point[] => [[EX + 46, y + 14], [UX - 40, y + 14]];
const edgeToRec = (y: number): Point[] => [[EX - 46, y], [REC[0] + 50, REC[1] + (y < REC[1] ? -14 : 14)]];
const recToEdge = (y: number): Point[] => [[REC[0] + 50, REC[1] + (y < REC[1] ? 0 : 28)], [EX - 46, y + 14]];
const recToOrigin: Point[] = [[REC[0] - 50, REC[1] - 10], [ORIGIN[0] + 52, ORIGIN[1] - 10]];
const originToRec: Point[] = [[ORIGIN[0] + 52, ORIGIN[1] + 12], [REC[0] - 50, REC[1] + 12]];

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const main = s <= 4;
  const cdn = s >= 1 && main;
  const syd = EDGES[0]!.y;
  const mel = EDGES[1]!.y;
  const sydHas = s >= 2;
  const recHas = s >= 2;
  const melHas = s >= 4;
  const wait = c.pick({ 0: 0.9, 1: 0, 2: 0.95, 3: 0.1, 4: 0.3 });

  return (
    <>
      <SceneTitle sub={s === 0 ? 'origin in US East, user in Sydney' : s <= 4 ? 'a distribution in front of an S3 bucket' : 'one distribution, routes by path'}>CloudFront: AWS's CDN</SceneTitle>

      {/* main map */}
      <NetNode kind="storage" x={ORIGIN[0]} y={ORIGIN[1]} size={96} label="S3 bucket" sub="origin, US East" tone="info" show={main} glow={s === 2} />
      <NetNode kind="cache" x={REC[0]} y={REC[1]} size={92} label="regional cache" tone="ink" show={cdn} />
      <Box key={`rec-${recHas}`} x={REC[0]} y={REC[1] - 80} w={150} h={34} label={recHas ? 'logo.png' : 'empty'} mono labelSize="xs" tone={recHas ? 'success' : 'faint'} fill={recHas ? 'soft' : 'surface'} show={cdn} delay={s === 2 ? 2.4 : 0} />
      <NetNode kind="user" x={UX} y={syd} size={72} label="user, Sydney" show={main} />
      <NetNode kind="user" x={UX} y={mel} size={72} label="user, Melbourne" show={main && s >= 4} />

      {EDGES.map((e) => {
        const has = e.k === 'syd' ? sydHas : melHas;
        return (
          <g key={e.k}>
            <Arrow from={[EX - 46, e.y]} to={[REC[0] + 50, REC[1]]} tone="faint" dashed head="none" show={cdn} />
            <NetNode kind="cache" x={EX} y={e.y} size={84} tone="accent" show={cdn} glow={(s === 3 && e.k === 'syd') || (s === 4 && e.k === 'mel')} />
            <Label x={EX} y={e.y + 64} size="xs" tone="faint" show={cdn}>{`edge, ${e.name}`}</Label>
            <Box key={`h-${e.k}-${has}`} x={EX} y={e.y - 66} w={150} h={34} label={has ? 'logo.png' : 'empty'} mono labelSize="xs" tone={has ? 'success' : 'faint'} fill={has ? 'soft' : 'surface'} show={cdn} delay={(s === 2 && e.k === 'syd') || (s === 4 && e.k === 'mel') ? 3 : 0} />
          </g>
        );
      })}
      <Arrow from={[REC[0] - 48, REC[1]]} to={[ORIGIN[0] + 50, ORIGIN[1]]} tone="faint" dashed head="none" show={cdn} />

      {/* step 0: the long trip */}
      {s === 0 && <Travel key="far" path={[[UX - 40, syd], [ORIGIN[0] + 50, ORIGIN[1] - 10]]} label="logo.png?" delay={0.3} duration={2} absorb />}
      {s === 0 && <Travel key="farb" path={[[ORIGIN[0] + 50, ORIGIN[1] + 10], [UX - 40, syd + 14]]} label="logo.png" tone="info" delay={2.5} duration={2} absorb />}

      {/* step 2: first request misses twice and fills both caches */}
      {s === 2 && <Travel key="q2" path={toEdge(syd)} label="logo.png?" delay={0.2} duration={0.5} absorb />}
      {s === 2 && <Travel key="r2" path={edgeToRec(syd)} label="miss →" tone="danger" delay={0.8} duration={0.6} absorb />}
      {s === 2 && <Travel key="o2" path={recToOrigin} label="miss →" tone="danger" delay={1.5} duration={0.5} absorb />}
      {s === 2 && <Travel key="b2" path={originToRec} label="logo.png" tone="info" delay={2.1} duration={0.5} absorb />}
      {s === 2 && <Travel key="b2b" path={recToEdge(syd)} label="logo.png" tone="info" delay={2.7} duration={0.6} absorb />}
      {s === 2 && <Travel key="a2" path={fromEdge(syd)} label="logo.png" tone="info" delay={3.4} duration={0.5} absorb />}

      {/* step 3: the next Sydney user hits */}
      {s === 3 && <Travel key="q3" path={toEdge(syd)} label="logo.png?" delay={0.2} duration={0.5} absorb />}
      {s === 3 && <Travel key="a3" path={fromEdge(syd)} label="logo.png" tone="success" delay={0.9} duration={0.5} absorb />}
      <Label x={EX - 60} y={syd - 110} size="sm" weight={650} tone="success" show={s === 3} delay={0.8}>
        hit at the edge
      </Label>

      {/* step 4: Melbourne misses at its edge, hits the regional cache */}
      {s === 4 && <Travel key="q4" path={toEdge(mel)} label="logo.png?" delay={0.2} duration={0.5} absorb />}
      {s === 4 && <Travel key="r4" path={edgeToRec(mel)} label="miss →" tone="danger" delay={0.8} duration={0.6} absorb />}
      {s === 4 && <Travel key="b4" path={recToEdge(mel)} label="logo.png" tone="success" delay={1.7} duration={0.6} absorb />}
      {s === 4 && <Travel key="a4" path={fromEdge(mel)} label="logo.png" tone="info" delay={2.5} duration={0.5} absorb />}
      <Label x={REC[0]} y={REC[1] + 130} size="sm" weight={650} tone="success" show={s === 4} delay={1.6}>
        hit at the regional cache
      </Label>

      <Meter x={300} y={700} w={400} value={main ? wait : 0} tone={s === 3 ? 'success' : 'warning'} label="user's wait (illustrative)" delay={0.4} duration={s === 3 ? 0.5 : 2} show={main && s !== 1} />

      {/* step 5: behaviours by path */}
      <NetNode kind="user" x={880} y={400} size={76} label="user" show={s >= 5} />
      <NetNode kind="cache" x={620} y={400} size={90} label="edge" tone="accent" show={s >= 5} />
      <NetNode kind="storage" x={160} y={250} size={88} label="S3 bucket" sub="/images/* · cached" tone="info" show={s >= 5} />
      <NetNode kind="lb" x={160} y={560} size={88} label="load balancer" sub="/api/* · not cached" tone="info" show={s >= 5} />
      <Arrow from={[575, 385]} to={[205, 255]} tone="success" label="cache it" labelOffset={-22} show={s >= 5} delay={0.4} />
      <Arrow from={[575, 415]} to={[205, 555]} tone="muted" dashed label="AWS private network" labelOffset={22} show={s >= 5} delay={0.8} />
      <Arrow from={[842, 400]} to={[666, 400]} tone="faint" show={s >= 5} />
      {s === 5 && <Travel key="p1" path={[[842, 388], [666, 388], [205, 262]]} label="/images/a.png" w={190} delay={0.6} duration={2} absorb />}
      {s === 5 && <Travel key="p2" path={[[842, 412], [666, 412], [205, 548]]} label="/api/cart" w={150} delay={3} duration={2} absorb />}
      <Label x={750} y={560} size="sm" tone="muted" wrap={380} show={s >= 5} delay={1.4}>
        Uncached requests still gain: the secure connection starts at the nearby edge.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Nearest edge first',
  steps: [
    { caption: 'Your images live in an **S3 bucket** in US East: the **origin**. A user in Sydney asks for `logo.png`, and the request crosses the planet and back. Every user adds load to that one bucket.', duration: 10500 },
    { caption: 'You create a CloudFront **distribution** in front of the bucket. DNS sends each user to a nearby **edge location**, a CloudFront cache in their city. Between edges and origin sit larger **regional edge caches**. All start empty.', duration: 12500 },
    { caption: 'The first Sydney request **misses** at the edge, misses at the regional cache, and is fetched from the bucket. On the way back, both caches keep a copy. This first user still waits for the long trip.', duration: 12000 },
    {
      caption: 'The next Sydney user asks for `logo.png`. The edge already holds it: a **hit**, served from nearby. The bucket is not touched.',
      duration: 9000,
      checkpoint: {
        prompt: 'A second Sydney user requests `logo.png`. Where is it served from?',
        options: ['The S3 bucket in US East', 'The Sydney edge location', 'The regional edge cache'],
        answer: 1,
        explanation: 'The Sydney edge kept a copy on the first miss, so the next nearby request is a hit at the edge.',
      },
    },
    { caption: 'A Melbourne user misses at their **own** edge, but the shared **regional cache** already has the file. The origin is still untouched: the middle layer protects it.', duration: 11000 },
    { caption: 'One distribution can route by **path**: `/images/*` from the bucket, cached; `/api/*` to a load balancer, not cached. Uncached requests still gain, because the connection starts at the nearby edge and the rest of the trip runs on AWS\'s private network.', duration: 13500 },
    { caption: 'The interview answer: CloudFront is AWS\'s CDN. A distribution fronts an origin such as an S3 bucket; users reach a nearby **edge location**, which serves cached copies and goes to the origin, through a regional cache, only on a miss.', duration: 12000 },
  ],
  Scene,
});

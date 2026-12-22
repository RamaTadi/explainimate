'use client';
import { Arrow, Box, Label, NetNode, SceneTitle, Travel, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   users info · load balancer muted · app servers ink · database ink · standby copies success
 *   requests in flight warning · a failed component / single point of failure danger
 */

const USERS: [number, number] = [90, 400];
const LB: [number, number] = [270, 400];
const LB2: [number, number] = [270, 560];
const APP_X = 500;
const APP_Y = [250, 400, 550];
const DB_A: [number, number] = [730, 400];
const DB_B: [number, number] = [750, 320];
const DB2: [number, number] = [750, 555];

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const diagram = s <= 5;
  const appDead = s === 1 ? 1 : -1;
  const dbDead = s === 2 || s === 4;
  const lbDead = s === 3 || s === 5;
  const down = s === 2 || s === 3;
  const standbyDb = s >= 4 && diagram;
  const DB = standbyDb ? DB_B : DB_A;
  const standbyLb = s === 5;
  const dbTone: Tone = dbDead ? 'danger' : 'ink';
  const lbTone: Tone = lbDead ? 'danger' : 'muted';
  // where traffic goes in this step
  const liveDb = s === 4 ? DB2 : DB;
  const liveLb = s === 5 ? LB2 : LB;
  const flows = diagram && !down;

  return (
    <>
      <SceneTitle sub="if this one dies, does everything stop?">Single point of failure</SceneTitle>

      <NetNode kind="user" x={USERS[0]} y={USERS[1]} size={80} label="users" tone="info" show={diagram} />
      <NetNode kind="lb" x={LB[0]} y={LB[1]} size={90} label="load balancer" tone={lbTone} glow={lbDead} show={diagram} />
      <NetNode kind="lb" x={LB2[0]} y={LB2[1]} size={80} label={s === 5 ? 'standby: active' : 'standby'} tone="success" glow={s === 5} show={standbyLb} delay={0.3} />
      {APP_Y.map((y, i) => (
        <NetNode key={i} kind="server" x={APP_X} y={y} size={80} label={`app ${i + 1}`} tone={i === appDead ? 'danger' : 'ink'} glow={i === appDead} show={diagram} />
      ))}
      <NetNode kind="db" x={DB[0]} y={DB[1]} size={100} label="database" tone={dbTone} glow={dbDead} show={diagram} />
      <NetNode kind="db" x={DB2[0]} y={DB2[1]} size={90} label={s === 4 ? 'promoted' : 'standby copy'} tone="success" glow={s === 4} show={standbyDb} delay={0.3} />
      <Arrow from={[DB_B[0] + 60, DB_B[1] + 40]} to={[DB2[0] + 55, DB2[1] - 40]} bend={-0.4} tone="success" dashed show={standbyDb} delay={0.5} />
      <Label x={870} y={440} size="xs" tone="success" anchor="start" show={standbyDb} delay={0.7}>
        {'copies\nevery\nchange'}
      </Label>

      {/* fixed links */}
      <Arrow from={[USERS[0] + 45, USERS[1]]} to={[liveLb[0] - 50, liveLb[1]]} tone="muted" show={diagram} />
      {APP_Y.map((y, i) => (
        <Arrow key={`l${i}`} from={[liveLb[0] + 50, liveLb[1]]} to={[APP_X - 45, y]} tone={i === appDead ? 'danger' : 'muted'} dashed={i === appDead} show={diagram} />
      ))}
      {APP_Y.map((y, i) => (
        <Arrow key={`d${i}`} from={[APP_X + 45, y]} to={[liveDb[0] - 55, liveDb[1]]} tone={dbDead && s === 2 ? 'danger' : 'muted'} dashed={dbDead && s === 2} show={diagram} />
      ))}

      {/* request flow on healthy paths */}
      {flows &&
        APP_Y.map((y, i) =>
          i === appDead ? null : (
            <Travel
              key={`t${s}-${i}`}
              path={[[USERS[0] + 45, USERS[1]], [liveLb[0], liveLb[1]], [APP_X, y], [liveDb[0], liveDb[1]]]}
              size="xs"
              tone="warning"
              absorb
              delay={0.8 + i * 0.6}
              duration={2.4}
            />
          ),
        )}

      <Box x={500} y={680} w={520} h={60} label={down ? 'whole site down' : s === 1 ? 'site still up: 2 servers left' : 'site up'} labelSize="sm" tone={down ? 'danger' : 'success'} fill="soft" glow={down} glowTone="danger" show={diagram} delay={s === 0 ? 0 : 1.2} />
      <Label x={DB_A[0]} y={265} size="sm" tone="danger" show={s === 2} delay={0.8}>
        single point of failure
      </Label>
      <Label x={LB[0]} y={265} size="sm" tone="danger" show={s === 3} delay={0.8}>
        also a single point of failure
      </Label>

      {/* step 6: hidden SPOFs */}
      {['one data centre', 'one network link', 'one domain-name provider', 'one shared config file', 'one engineer who knows the fix'].map((t, i) => (
        <Box key={t} x={500} y={200 + i * 95} w={560} h={70} label={t} labelSize="sm" tone="danger" fill="soft" show={s === 6} delay={i * 0.3} />
      ))}

      <Label x={500} y={420} size="md" wrap={820} show={s === 7} delay={0.2}>
        Ask of every part: if this dies, does everything stop? Remove the worst ones with a second copy and an automatic, tested switch-over.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'One box takes all down',
  steps: [
    { caption: 'A typical web system: users reach a **load balancer**, which spreads requests over three app servers, which all read one **database**.', duration: 9500 },
    { caption: 'App server 2 crashes. The load balancer stops sending it traffic and the other two carry on. The app tier has **redundancy**: spare copies that do the same job.', duration: 11000 },
    {
      caption: 'Now the **database** fails. Every request needs it, and there is no other copy, so the **whole site is down**. That one box is a **single point of failure** (SPOF).',
      duration: 12000,
      checkpoint: {
        prompt: 'App servers have spares. The database has none. What happens when the database fails?',
        options: ['The app servers keep the site up', 'The whole site goes down', 'Only one app server stops'],
        answer: 1,
        explanation: 'Every request depends on the one database and nothing can take its place, so its failure stops everything.',
      },
    },
    { caption: 'Ask the same question of every box. The load balancer is on every request\'s path too, so it is **also** a single point of failure.', duration: 10000 },
    { caption: 'The fix is **redundancy**: a standby copy of the database that receives every change. When the main one fails, the standby is **promoted** and requests flow to it.', duration: 12000 },
    { caption: 'Same for the load balancer: run a pair. When the active one fails, the standby takes over. A spare only helps if failure is detected and the switch is **automatic and tested**.', duration: 12000 },
    { caption: 'Some SPOFs hide off the diagram: one data centre, one network link, one domain-name provider, one shared config file, or one engineer who alone knows the fix.', duration: 11000 },
    { caption: 'The interview answer: a single point of failure is one component whose failure stops everything. Find them by asking "if this dies, does everything stop?", then remove the costly ones with redundancy and automatic switch-over.', duration: 12000 },
  ],
  Scene,
});

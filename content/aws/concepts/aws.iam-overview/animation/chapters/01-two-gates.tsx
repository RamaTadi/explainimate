'use client';
import { Arrow, Box, Label, NetNode, SceneTitle, Travel, defineChapter, useLessonClock, type Point } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   the caller ink · gate 1 (authentication) info · gate 2 (authorization) accent
 *   the policy accent (soft) · the request in flight warning · allowed success · refused danger
 */

const Y = 480;
const CALLER: Point = [100, Y];
const G1: Point = [360, Y];
const G2: Point = [630, Y];
const S3: Point = [885, Y];
const PATH: Point[] = [[CALLER[0] + 45, Y], [G1[0] - 100, Y], [G1[0] + 100, Y], [G2[0] - 100, Y], [G2[0] + 100, Y], [S3[0] - 50, Y]];

const REQ = c3('alice', 's3:GetObject', 'arn:aws:s3:::photos/cat.jpg');
function c3(who: string, action: string, resource: string) {
  return { who, action, resource };
}

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const flow = s >= 1 && s <= 5;
  const req = c.pick({
    0: REQ,
    3: c3('"alice" (bad signature)', 's3:GetObject', 'arn:aws:s3:::photos/cat.jpg'),
    4: c3('alice', 's3:DeleteObject', 'arn:aws:s3:::photos/cat.jpg'),
    5: REQ,
  });
  const badWho = s === 3;
  const badWhat = s === 4;

  return (
    <>
      <SceneTitle sub={s === 0 ? 'what every request says' : s <= 4 ? 'authenticate, then authorize' : s === 5 ? 'one IAM for every Region' : 'the interview answer'}>
        IAM: who, and may they?
      </SceneTitle>

      {/* the request card */}
      <Box x={500} y={235} w={620} h={150} tone={badWho || badWhat ? 'danger' : 'warning'} fill="soft" tag="the request" show={s <= 4} />
      {[
        ['who', req.who, badWho],
        ['action', req.action, badWhat],
        ['resource', req.resource, false],
      ].map(([k, v, bad], i) => (
        <g key={String(k)}>
          <Label x={210} y={190 + i * 45} size="sm" tone="faint" anchor="start" show={s <= 4}>
            {`${k}:`}
          </Label>
          <Label x={340} y={190 + i * 45} size="sm" mono tone={bad ? 'danger' : 'ink'} anchor="start" show={s <= 4} weight={bad ? 650 : 500}>
            {String(v)}
          </Label>
        </g>
      ))}

      {/* the pipeline */}
      <NetNode kind="user" x={CALLER[0]} y={CALLER[1]} size={80} label="alice" tone="ink" show={flow && s <= 4} />
      <Box x={G1[0]} y={G1[1]} w={200} h={130} label="1. who are you?" sub="check signature" labelSize="sm" tone="info" fill="soft" show={flow && s <= 4} delay={s === 1 ? 0.3 : 0} glow={s === 3} glowTone="danger" />
      <Box x={G2[0]} y={G2[1]} w={200} h={130} label="2. may you?" sub="check policies" labelSize="sm" tone="accent" fill="soft" show={flow && s <= 4} delay={s === 1 ? 0.8 : 0} glow={s === 4} glowTone="danger" />
      <NetNode kind="storage" x={S3[0]} y={S3[1]} size={80} label="S3" tone="muted" show={flow && s <= 4} delay={s === 1 ? 1.2 : 0} />
      {[0, 2, 4].map((i) => (
        <Arrow key={`p-${i}`} from={PATH[i]!} to={PATH[i + 1]!} tone="faint" show={flow && s <= 4} />
      ))}
      <Box x={G2[0]} y={650} w={360} h={70} label="alice's policy" sub="allow s3:GetObject on photos/*" labelSize="sm" tone="accent" show={flow && s <= 4} delay={s === 1 ? 1.4 : 0} />
      <Arrow from={[G2[0], 615]} to={[G2[0], G2[1] + 68]} tone="accent" dashed show={flow && s <= 4} />
      <Label x={G1[0]} y={Y - 90} size="sm" tone="info" show={s === 1} delay={1}>
        authentication
      </Label>
      <Label x={G2[0]} y={Y - 90} size="sm" tone="accent" show={s === 1} delay={1.2}>
        authorization
      </Label>

      {/* step 2: allowed */}
      {s === 2 && <Travel key="ok" path={PATH} label="request" delay={0.3} duration={3} absorb />}
      {s === 2 && <Travel key="file" path={[[S3[0] - 50, Y + 90], [CALLER[0] + 45, Y + 90]]} label="cat.jpg" tone="success" delay={3.5} duration={1.6} absorb />}
      <Label x={G1[0] + 0} y={Y - 90} size="sm" tone="success" weight={650} show={s === 2} delay={1}>
        it is alice ✓
      </Label>
      <Label x={G2[0]} y={Y - 90} size="sm" tone="success" weight={650} show={s === 2} delay={2}>
        a policy allows ✓
      </Label>

      {/* step 3: bad signature stops at gate 1 */}
      {s === 3 && <Travel key="bad1" path={PATH} until={0.08} label="req" delay={0.3} duration={3} />}
      <Label x={G1[0]} y={Y - 90} size="sm" tone="danger" weight={650} show={s === 3} delay={1.4}>
        signature invalid ✕
      </Label>

      {/* step 4: no allow → denied at gate 2 */}
      {s === 4 && <Travel key="bad2" path={PATH} until={0.48} label="req" delay={0.3} duration={3} />}
      <Label x={G1[0]} y={Y - 90} size="sm" tone="success" weight={650} show={s === 4} delay={1}>
        it is alice ✓
      </Label>
      <Label x={G2[0]} y={Y - 90} size="sm" tone="danger" weight={650} show={s === 4} delay={2}>
        nothing allows it ✕
      </Label>

      {/* step 5: global */}
      {['ap-south-1', 'eu-central-1', 'us-east-1'].map((r, i) => (
        <Box key={r} x={230 + i * 270} y={480} w={230} h={90} label={r} mono labelSize="sm" tone="info" fill="soft" show={s === 5} delay={0.2 + i * 0.15} />
      ))}
      <Box x={500} y={260} w={500} h={80} label="IAM: users, groups, roles, policies" labelSize="sm" tone="accent" fill="soft" show={s === 5} />
      {[0, 1, 2].map((i) => (
        <Arrow key={`g-${i}`} from={[500, 302]} to={[230 + i * 270, 432]} tone="accent" show={s === 5} delay={0.6 + i * 0.15} />
      ))}
      <Label x={500} y={620} size="sm" tone="muted" wrap={860} show={s === 5} delay={1}>
        global: the same identities and rules in every Region, and IAM itself is free
      </Label>

      {/* step 6: summary */}
      <Box x={500} y={300} w={760} h={90} tone="info" fill="soft" label="authenticate" sub="who is calling? (signature)" show={s >= 6} />
      <Box x={500} y={430} w={760} h={90} tone="accent" fill="soft" label="authorize" sub="does a policy allow this action on this resource?" show={s >= 6} delay={0.3} />
      <Box x={500} y={560} w={760} h={90} tone="danger" fill="soft" label="default: deny" sub="no allow means no" show={s >= 6} delay={0.6} />
    </>
  );
}

export default defineChapter({
  title: 'Two gates for every request',
  steps: [
    { caption: 'Every AWS request says three things: **who** is asking (the principal, here the user `alice`), the **action** (`s3:GetObject`, read a file from S3) and the **resource** (the file, named by its ARN).', duration: 11000 },
    { caption: '**IAM** (Identity and Access Management) checks every request at two gates. Gate 1, **authentication**: who are you? Gate 2, **authorization**: may you do this? Gate 2 reads the **policies**, permission rules attached to alice.', duration: 12000 },
    { caption: 'The signature proves it is alice: gate 1 passes. Her policy allows `s3:GetObject` on `photos/*`: gate 2 passes. S3 returns `cat.jpg`.', duration: 10500 },
    { caption: 'A request with a bad signature claims to be alice. It stops at gate 1: AWS cannot confirm who sent it, so policies are never even checked.', duration: 9500 },
    {
      caption: 'Alice asks for `s3:DeleteObject`. She is really alice, so gate 1 passes. But no policy allows deleting, so gate 2 **refuses**: in IAM everything is **denied by default**.',
      duration: 11000,
      checkpoint: {
        prompt: 'Alice\'s only policy allows `s3:GetObject` on photos. She now asks for `s3:DeleteObject`. Where does the request stop?',
        options: ['Nowhere: she is a valid user', 'At gate 1: authentication', 'At gate 2: no policy allows it'],
        answer: 2,
        explanation: 'Her identity is valid, but nothing allows deleting, and anything not allowed is denied.',
      },
    },
    { caption: 'IAM is **global**: users, groups, roles and policies are the same in every Region. And IAM itself costs nothing.', duration: 8500 },
    { caption: 'The interview answer: IAM authenticates every request (who is calling, checked by signature) and authorizes it (does a policy allow this action on this resource). Anything not explicitly allowed is denied.', duration: 11500 },
  ],
  Scene,
});

'use client';
import { Box, CodeBlock, Label, NetNode, SceneTitle, Table, Travel, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   identity-based policy (on the who) info · resource-based policy (on the what) accent
 *   request in flight warning · allowed success · denied danger · account boundary faint
 */

const WHO: [number, number] = [175, 320];
const RES: [number, number] = [825, 320];
const LANE = 260;
const CARD_Y = 500;

const BUCKET_POLICY = `{"Effect": "Allow",
 "Principal": {"AWS": "...:user/anna"},
 "Action": "s3:GetObject",
 "Resource": "arn:aws:s3:::photos/*"}`;

type Case = { who: string; idPolicy: string; resPolicy: string; ok: boolean; verdict: string };
const CASES: Record<number, Case> = {
  1: { who: 'anna', idPolicy: 'Allow GetObject photos/*', resPolicy: '(none)', ok: true, verdict: 'allowed' },
  2: { who: 'anna', idPolicy: '(none)', resPolicy: 'Allow anna GetObject', ok: true, verdict: 'allowed' },
  4: { who: 'bob', idPolicy: '(none)', resPolicy: 'Allow bob GetObject', ok: false, verdict: 'denied' },
  5: { who: 'bob', idPolicy: 'Allow GetObject photos/*', resPolicy: 'Allow bob GetObject', ok: true, verdict: 'allowed' },
};

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const k = CASES[s];
  const diagram = s <= 2 || s === 4 || s === 5;
  const cross = s >= 4;
  const who = k?.who ?? 'anna';
  const card = (text: string, tone: Tone) => (text === '(none)' ? 'faint' : tone);

  return (
    <>
      <SceneTitle sub="on the who, or on the what">Identity vs resource policies</SceneTitle>

      {/* account boundaries */}
      <Box x={500} y={430} w={940} h={480} tone="faint" fill="none" dashed tag="account A" show={diagram && !cross} />
      <Box x={WHO[0]} y={430} w={300} h={480} tone="faint" fill="none" dashed tag="account B" show={diagram && cross} />
      <Box x={RES[0]} y={430} w={300} h={480} tone="faint" fill="none" dashed tag="account A" show={diagram && cross} />

      {/* actors */}
      <NetNode kind="user" x={WHO[0]} y={WHO[1]} size={100} label={who} sub="IAM user" show={diagram} />
      <NetNode kind="storage" x={RES[0]} y={RES[1]} size={100} label="photos" sub="S3 bucket" show={diagram} />

      {/* the two policy slots */}
      <Box key={`id-${s}`} x={WHO[0]} y={CARD_Y} w={260} h={96} label="identity policy" sub={k ? k.idPolicy : 'attached to the user'} labelSize="sm" tone={k ? card(k.idPolicy, 'info') : 'info'} fill="soft" glow={s === 1 || s === 5} glowTone="info" show={diagram} delay={s === 0 ? 0.6 : 0} />
      <Box key={`res-${s}`} x={RES[0]} y={CARD_Y} w={260} h={96} label="resource policy" sub={k ? k.resPolicy : 'attached to the bucket'} labelSize="sm" tone={k ? card(k.resPolicy, 'accent') : 'accent'} fill="soft" glow={s === 2} show={diagram} delay={s === 0 ? 1.2 : 0} />

      {/* the request and its verdict */}
      {k && <Travel key={`req-${s}`} path={[[WHO[0] + 55, LANE], [RES[0] - 55, LANE]]} label="GetObject cat.jpg" size="xs" tone="warning" until={k.ok ? 1 : 0.55} absorb={k.ok} delay={0.6} duration={1.8} />}
      {k && (
        <Label key={`v-${s}`} x={500} y={390} size="md" tone={k.ok ? 'success' : 'danger'} weight={650} delay={2.6}>
          {k.verdict}
        </Label>
      )}
      <Label x={500} y={470} size="sm" tone="muted" wrap={300} show={s === 4} delay={3}>
        Account B never allowed bob to reach out.
      </Label>
      <Label x={500} y={640} size="sm" tone="muted" wrap={600} show={s === 1 || s === 2} delay={3}>
        {s === 1 ? 'One Allow, on the who.' : 'One Allow, on the what. Same result in one account.'}
      </Label>

      {/* step 3: the Principal field */}
      <CodeBlock x={60} y={170} w={880} lang="json" code={BUCKET_POLICY} title="bucket policy (resource-based)" highlight={[2]} highlightTone="accent" focus show={s === 3} />
      <Label x={500} y={480} size="sm" tone="ink" wrap={860} show={s === 3} delay={0.8}>
        A resource policy must say WHO: the Principal.
      </Label>
      <Label x={500} y={540} size="sm" tone="muted" wrap={860} show={s === 3} delay={1.4}>
        An identity policy has no Principal: it applies to whoever it is attached to.
      </Label>

      {/* step 6: summary */}
      <Table
        x={50}
        y={190}
        columns={['', 'identity policy', 'resource policy']}
        colW={[240, 320, 340]}
        rowH={66}
        rows={[
          ['attached to', 'user, group, role', 'bucket, queue, key'],
          ['Principal field', 'no', 'yes: names who'],
          ['same account', 'Allow here is enough', 'Allow here is enough'],
          ['other account', 'needed too', 'needed too'],
        ]}
        highlightCols={{ 1: 'info', 2: 'accent' }}
        show={s === 6}
      />
    </>
  );
}

export default defineChapter({
  title: 'Two places for a permission',
  steps: [
    {
      caption: 'Anna wants to read `cat.jpg` from the `photos` bucket. A permission for that can live in two places: an **identity-based policy** attached to Anna, or a **resource-based policy** attached to the bucket.',
      duration: 12000,
    },
    {
      caption: 'First way: Anna\'s identity policy allows `s3:GetObject` on `photos/*`. The bucket has no policy. The request is **allowed**.',
      duration: 9500,
    },
    {
      caption: 'Second way: Anna has no policy at all, but the bucket policy allows Anna. Again **allowed**. Inside one account, an Allow in either place is enough, as long as no Deny matches.',
      duration: 11500,
    },
    {
      caption: 'The visible difference is the `Principal` field, which names who the statement is for. A bucket policy must name the principal. An identity policy never does, because it applies to whoever it is attached to.',
      duration: 12000,
    },
    {
      caption: 'Now Bob, a user in **another account**, asks for the same file. The bucket policy in account A allows Bob, but Bob\'s own account has given him nothing. The request is **denied**.',
      duration: 12000,
      checkpoint: {
        prompt: 'Bob is in account B. The bucket policy in account A allows Bob, but Bob has no identity policy. Can he read cat.jpg?',
        options: ['Yes: the bucket allows him', 'No: across accounts both sides must allow', 'Yes, but only if he signs in to account A'],
        answer: 1,
        explanation: 'Each account controls its own side. Account A lets Bob in, but account B has not allowed Bob to reach out, so the request is denied.',
      },
    },
    {
      caption: 'Bob\'s account adds an identity policy that allows `s3:GetObject` on `photos/*`. Now both sides agree, and the read succeeds. Cross-account access always needs **both** policies.',
      duration: 11000,
    },
    {
      caption: 'The interview answer: identity policies sit on the who and have no Principal; resource policies such as bucket policies sit on the what and name the Principal. In one account either Allow is enough; across accounts both must allow.',
      duration: 12500,
    },
  ],
  Scene,
});

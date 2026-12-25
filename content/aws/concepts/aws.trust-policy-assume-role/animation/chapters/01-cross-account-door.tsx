'use client';
import { Box, CodeBlock, Label, NetNode, SceneTitle, Table, Travel, defineChapter, useLessonClock } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   trust policy (who may assume) warning · permission policy (what it can do) info
 *   STS service accent · temporary credentials success · untrusted caller danger
 *   account boundaries faint
 */

const CALLER: [number, number] = [160, 300];
const STS: [number, number] = [480, 300];
const ROLE: [number, number] = [820, 300];
const BUCKET: [number, number] = [820, 560];
const TRUST_Y = 410;

const TRUST = `{"Effect": "Allow",
 "Principal": {"AWS": "arn:aws:iam::222233334444:root"},
 "Action": "sts:AssumeRole"}`;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const diagram = s !== 1 && s <= 5;
  const dave = s === 5;

  return (
    <>
      <SceneTitle sub="who may wear the role, and what it can do">Trust policies and STS</SceneTitle>

      {/* accounts */}
      <Box x={CALLER[0]} y={440} w={290} h={520} tone="faint" fill="none" dashed tag={dave ? 'account C' : 'account B'} show={diagram} />
      <Box x={ROLE[0]} y={440} w={300} h={520} tone="faint" fill="none" dashed tag="account A" show={diagram} />

      <NetNode kind="user" x={CALLER[0]} y={CALLER[1]} size={100} label={dave ? 'dave' : 'carol'} tone={dave ? 'danger' : 'ink'} show={diagram} />
      <NetNode kind="cloud" x={STS[0]} y={STS[1]} size={110} label="STS" sub="hands out temp keys" tone="accent" show={diagram && s >= 2} glow={s === 2 || s === 5} />

      {/* the role and its two policies */}
      <Box x={ROLE[0]} y={ROLE[1]} w={230} h={80} label="auditor" sub="IAM role" labelSize="md" tone="ink" fill="surface" show={diagram} />
      <Box x={ROLE[0]} y={TRUST_Y} w={250} h={70} label="trust policy" sub="trusts account B" labelSize="sm" tone="warning" fill="soft" glow={s === 0 || s === 2 || s === 5} glowTone={s === 5 ? 'danger' : 'warning'} show={diagram} delay={s === 0 ? 0.8 : 0} />
      <Box x={ROLE[0]} y={TRUST_Y + 85} w={250} h={70} label="permission policy" sub="read reports bucket" labelSize="sm" tone="info" fill="soft" glow={s === 0 || s === 4} glowTone="info" show={diagram} delay={s === 0 ? 1.4 : 0} />
      <NetNode kind="storage" x={BUCKET[0]} y={BUCKET[1] + 30} size={80} label="reports" show={diagram} />

      {/* step 1: the trust policy itself */}
      <CodeBlock x={40} y={170} w={920} lang="json" code={TRUST} title="trust policy on role auditor (account A)" highlight={[2, 3]} highlightTone="warning" focus show={s === 1} />
      <Label x={500} y={450} size="sm" tone="ink" wrap={860} show={s === 1} delay={0.8}>
        Principal: who is trusted (here: all of account B).
      </Label>
      <Label x={500} y={510} size="sm" tone="muted" wrap={860} show={s === 1} delay={1.4}>
        Action sts:AssumeRole: the one thing they are trusted to do: put the role on.
      </Label>

      {/* step 2: carol asks STS */}
      {s === 2 && <Travel key="ask" path={[[CALLER[0] + 55, CALLER[1] - 20], [STS[0] - 60, STS[1] - 20]]} label="assume auditor" size="xs" tone="accent" absorb delay={0.4} duration={1.3} />}
      {s === 2 && <Travel key="check" path={[[STS[0] + 60, STS[1] + 20], [ROLE[0] - 130, TRUST_Y]]} label="trusted?" size="xs" tone="warning" absorb delay={1.9} duration={1.2} />}
      <Label x={STS[0]} y={480} size="sm" tone="success" weight={650} show={s === 2} delay={3.3}>
        account B: yes
      </Label>

      {/* step 3: temp credentials come back */}
      {s === 3 && <Travel key="creds" path={[[STS[0] - 60, STS[1] + 20], [CALLER[0] + 55, CALLER[1] + 20]]} label="temp keys" size="xs" tone="success" absorb delay={0.4} duration={1.4} />}
      <Box x={CALLER[0]} y={470} w={250} h={110} label="temporary keys" sub="key, secret, token" labelSize="sm" tone="success" fill="soft" show={s === 3 || s === 4} delay={s === 3 ? 1.8 : 0} glow={s === 3} glowTone="success" />

      {/* step 4: acting as the role */}
      {s === 4 && <Travel key="read" path={[[CALLER[0] + 115, 470], [ROLE[0] - 140, 470], [ROLE[0] - 140, BUCKET[1] + 30], [BUCKET[0] - 50, BUCKET[1] + 30]]} label="read as auditor" size="xs" tone="success" absorb delay={0.4} duration={2.4} />}
      <Label x={CALLER[0]} y={590} size="sm" tone="success" weight={650} wrap={240} show={s === 4} delay={2.9}>
        report read
      </Label>

      {/* step 5: an untrusted account */}
      {s === 5 && <Travel key="dave" path={[[CALLER[0] + 55, CALLER[1] - 20], [STS[0] - 60, STS[1] - 20]]} label="assume auditor" size="xs" tone="danger" absorb delay={0.4} duration={1.3} />}
      <Label x={STS[0]} y={480} size="sm" tone="danger" weight={650} wrap={280} show={s === 5} delay={2.2}>
        account C is not trusted: no keys
      </Label>

      {/* step 6: summary */}
      <Table
        x={50}
        y={190}
        columns={['', 'trust policy', 'permission policy']}
        colW={[220, 340, 340]}
        rowH={66}
        rows={[
          ['answers', 'who may assume?', 'what can it do?'],
          ['names a Principal', 'yes', 'no'],
          ['checked when', 'calling STS', 'every later request'],
        ]}
        highlightCols={{ 1: 'warning', 2: 'info' }}
        show={s === 6}
      />
      <Label x={500} y={500} size="sm" tone="muted" wrap={860} show={s === 6} delay={0.6}>
        A door with a guest list (trust) and rules for the room inside (permissions).
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'The door into another account',
  steps: [
    {
      caption: 'Account A owns a `reports` bucket and a role called `auditor`. The role carries two policies: a **trust policy**, who may assume the role, and a **permission policy**, what the role can do. Carol works in account B.',
      duration: 12500,
    },
    {
      caption: 'The trust policy is attached to the role and names a `Principal`: here, all of account B. The only action it grants is `sts:AssumeRole`, permission to put the role on.',
      duration: 11000,
    },
    {
      caption: 'Carol asks **STS** (Security Token Service, the AWS service that issues temporary credentials) to assume `auditor`. STS checks the trust policy: account B is trusted. Carol\'s own account must also allow her to make this call.',
      duration: 13000,
    },
    {
      caption: 'STS hands back **temporary credentials**: a key, a secret, a session token and an expiry time. No password was shared between the accounts.',
      duration: 9500,
    },
    {
      caption: 'Carol signs her requests with those keys and now acts as `auditor` inside account A. The role\'s **permission policy** decides what she can do: reading the reports works.',
      duration: 10500,
    },
    {
      caption: 'Dave from account C makes the same call. STS checks the trust policy, finds no match for account C, and refuses. He never gets credentials, so he never reaches the bucket.',
      duration: 11000,
      checkpoint: {
        prompt: 'Dave, in account C, calls STS to assume auditor. The trust policy names only account B. What happens?',
        options: ['STS refuses: account C is not trusted', 'He gets keys but cannot read the bucket', 'He gets keys and reads the bucket'],
        answer: 0,
        explanation: 'The trust policy is checked before any keys are issued. An untrusted caller is stopped at the door.',
      },
    },
    {
      caption: 'The interview answer: a trust policy says who may assume a role; the permission policy says what the role can do. Callers ask STS, which checks trust and returns temporary keys. That is cross-account access with no shared secrets.',
      duration: 12500,
    },
  ],
  Scene,
});

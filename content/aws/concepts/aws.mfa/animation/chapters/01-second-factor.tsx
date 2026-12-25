'use client';
import { Box, Label, NetNode, SceneTitle, Table, Travel, defineChapter, useLessonClock } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   the real user (anna) ink · password factor info · MFA code factor accent
 *   attacker danger · signed in success
 */

const Y = 330;
const LANE = 250;
const WHO_X = 120;
const G1 = 375;
const G2 = 640;
const AWS_X = 880;

function Attempt({ k, label, reach, tone }: { k: string; label: string; reach: 1 | 2 | 3; tone: 'ink' | 'danger' }) {
  const t = tone === 'danger' ? 'danger' : 'info';
  return (
    <>
      <Travel key={`${k}-a`} path={[[WHO_X + 50, LANE], [G1, LANE]]} label={label} size="xs" tone={t} absorb delay={0.4} duration={1.2} />
      {reach >= 2 && <Travel key={`${k}-b`} path={[[G1, LANE], [G2, LANE]]} label={tone === 'danger' ? 'code?' : '482 913'} size="xs" tone={tone === 'danger' ? 'danger' : 'accent'} until={tone === 'danger' ? 0.6 : 1} absorb={tone !== 'danger'} delay={2} duration={1.1} />}
      {reach >= 3 && <Travel key={`${k}-c`} path={[[G2, LANE], [AWS_X, LANE], [AWS_X, Y - 70]]} label="in" size="xs" tone="success" absorb delay={3.6} duration={1.1} />}
    </>
  );
}

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const diagram = s <= 4;
  const mfaOn = s >= 1;
  const attacker = s === 0 ? false : s >= 3;

  return (
    <>
      <SceneTitle sub="something you know + something you have">MFA</SceneTitle>

      <NetNode kind="user" x={WHO_X} y={Y} size={100} label={attacker ? 'attacker' : 'anna'} tone={attacker ? 'danger' : 'ink'} show={diagram} />
      <Box x={G1} y={Y} w={224} h={110} label="password" sub="something you know" labelSize="md" tone="info" fill="soft" show={diagram} />
      <Box x={G2} y={Y} w={224} h={110} label="MFA code" sub="something you have" labelSize="md" tone="accent" fill="soft" show={diagram && mfaOn} delay={s === 1 ? 0.4 : 0} glow={s === 1} />
      <NetNode kind="cloud" x={AWS_X} y={Y} size={110} label="AWS account" show={diagram} />

      {/* step 0: password only, and a stolen password walks straight in */}
      {s === 0 && <Travel key="pw0" path={[[WHO_X + 50, LANE], [G1, LANE], [AWS_X, LANE], [AWS_X, Y - 70]]} label="password" size="xs" tone="info" absorb delay={0.4} duration={2.6} />}
      <Label x={500} y={520} size="sm" tone="muted" wrap={820} show={s === 0} delay={1.4}>
        One factor: whoever knows the password gets in, owner or thief.
      </Label>

      {/* step 1: the phone */}
      <NetNode kind="client" x={G2} y={560} size={90} label="anna's phone" sub="authenticator app" tone="accent" show={s === 1 || s === 2} delay={s === 1 ? 1 : 0} />

      {/* step 2: anna signs in with both */}
      {s === 2 && <Attempt k="anna" label="password" reach={3} tone="ink" />}
      {s === 2 && <Travel key="code" path={[[G2, 510], [G2, Y + 60]]} label="482 913" size="xs" tone="accent" absorb delay={1.2} duration={0.8} />}
      <Label x={AWS_X} y={460} size="sm" tone="success" weight={650} show={s === 2} delay={4.6}>
        signed in
      </Label>

      {/* step 3: the attacker has only the password */}
      {s === 3 && <Attempt k="bad" label="stolen password" reach={2} tone="danger" />}
      <Label x={G2} y={460} size="sm" tone="danger" weight={650} show={s === 3} delay={3.2}>
        stopped: no phone, no code
      </Label>

      {/* step 4: an old code is worthless */}
      <Box x={G2} y={570} w={240} h={70} label="482 913" sub="expired" labelSize="md" mono tone="faint" fill="none" dashed show={s === 4} />
      <Box x={G2} y={660} w={320} h={60} label="new code: 107 552" labelSize="sm" mono tone="accent" fill="soft" show={s === 4} delay={1.4} />
      <Label x={WHO_X + 140} y={600} size="sm" tone="muted" wrap={300} show={s === 4} delay={0.6}>
        A copied code goes stale within seconds.
      </Label>

      {/* step 5: summary */}
      <Table
        x={60}
        y={190}
        columns={['who signs in', 'password', 'phone code', 'result']}
        colW={[260, 190, 210, 220]}
        rowH={68}
        rows={[
          ['anna', 'yes', 'yes', 'signed in'],
          ['thief', 'yes', 'no', 'blocked'],
        ]}
        highlightRows={{ 0: 'success', 1: 'danger' }}
        show={s === 5}
      />
      <Label x={500} y={480} size="sm" tone="ink" wrap={860} show={s === 5} delay={0.6}>
        Turn MFA on for the root user first, then for every human user.
      </Label>
      <Label x={500} y={550} size="sm" tone="muted" wrap={860} show={s === 5} delay={1}>
        A hardware key is strongest: a fake login page cannot trick it.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'The second factor',
  steps: [
    {
      caption: 'With only a password, the sign-in has a single check. Anyone who knows the password gets in, whether that is Anna or someone who found it in a breach or a phishing page.',
      duration: 10500,
    },
    {
      caption: '**MFA** (multi-factor authentication) adds a second check of a **different kind**: something you **have**. Here it is an authenticator app on Anna\'s phone that shows a short one-time code.',
      duration: 11000,
    },
    {
      caption: 'Anna signs in. Her password passes the first gate, the app shows a code, she types it, and the second gate opens. A few extra seconds, then she is in.',
      duration: 10500,
    },
    {
      caption: 'An attacker has stolen Anna\'s password. The first gate opens, then the code prompt appears, and they have no phone to read it from. The sign-in **fails**.',
      duration: 11000,
      checkpoint: {
        prompt: 'An attacker has Anna\'s correct password but not her phone. MFA is on. What happens?',
        options: ['They get in: the password was right', 'They are stopped at the code prompt', 'AWS locks Anna out of her account'],
        answer: 1,
        explanation: 'The password is only one factor. Without the device that shows the code, the second check cannot be passed.',
      },
    },
    {
      caption: 'Could the attacker just copy one code? The app computes a new code every few seconds from a secret on the phone and the current time, so an old code quickly stops working.',
      duration: 11000,
    },
    {
      caption: 'The interview answer: MFA needs something you know plus something you have, so a stolen password alone fails. Secure root first with MFA, ideally a hardware key, then require it for every human user.',
      duration: 11500,
    },
  ],
  Scene,
});

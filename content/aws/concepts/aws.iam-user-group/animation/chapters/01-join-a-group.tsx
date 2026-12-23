'use client';
import { Arrow, Box, CodeBlock, Label, NetNode, SceneTitle, Travel, defineChapter, useLessonClock } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   users ink · groups info · policies (permissions) accent · credentials warning
 *   what carol ends up with success · a leak or a refusal danger
 */

const USERS = [
  { k: 'alice', y: 230 },
  { k: 'bob', y: 400 },
  { k: 'carol', y: 570 },
];
const UX = 120;
const GX = 500;
const DEV_Y = 290;
const AUD_Y = 560;
const PX = 830;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const people = s <= 5;
  const groups = s >= 3 && s <= 5;
  const carolAud = s >= 4 && s <= 5;

  return (
    <>
      <SceneTitle sub={s === 0 ? 'one identity per person' : s === 1 ? 'two kinds of long-term credentials' : s === 2 ? 'permissions user by user' : s <= 5 ? 'groups hold the permissions' : s === 6 ? 'access keys never expire' : 'the interview answer'}>
        IAM users and groups
      </SceneTitle>

      {USERS.map((u, i) => (
        <NetNode key={u.k} kind="user" x={UX} y={u.y} size={72} label={u.k} tone="ink" show={people} delay={s === 0 ? 0.3 + i * 0.3 : 0} />
      ))}
      <Label x={UX + 70} y={USERS[2]!.y + 90} size="xs" tone="faint" anchor="start" show={s === 0} delay={1.4}>
        each user: one person or program, its own name
      </Label>

      {/* step 1: credentials */}
      <Box x={560} y={280} w={440} h={110} label="password" sub="sign in to the Console (website)" tone="warning" fill="soft" show={s === 1} delay={0.3} />
      <Box x={560} y={470} w={440} h={110} label="access keys" sub="key ID + secret key: CLI and SDKs" tone="warning" fill="soft" show={s === 1} delay={0.7} />
      <Arrow from={[UX + 45, USERS[0]!.y]} to={[338, 280]} tone="faint" show={s === 1} delay={0.4} />
      <Arrow from={[UX + 45, USERS[0]!.y + 10]} to={[338, 470]} tone="faint" show={s === 1} delay={0.8} />
      <Label x={560} y={600} size="sm" tone="muted" wrap={460} show={s === 1} delay={1.2}>
        both are long-term: they work until you change or delete them
      </Label>

      {/* step 2: wiring each user by hand */}
      <Box x={PX} y={DEV_Y} w={260} h={64} label="manage dev servers" labelSize="sm" tone="accent" fill="soft" show={s >= 2 && s <= 5} />
      <Box x={PX} y={AUD_Y} w={260} h={64} label="read audit logs" labelSize="sm" tone="accent" fill="soft" show={s >= 2 && s <= 5} />
      {s === 2 &&
        [
          [0, DEV_Y],
          [1, DEV_Y],
          [2, DEV_Y],
          [2, AUD_Y],
        ].map(([u, y], i) => <Arrow key={`w-${i}`} from={[UX + 45, USERS[u!]!.y]} to={[PX - 132, y!]} tone="accent" dashed delay={0.3 + i * 0.25} />)}
      <Label x={480} y={700} size="sm" tone="muted" show={s === 2} delay={1.6}>
        every user wired by hand: messy as the team grows
      </Label>

      {/* steps 3-5: groups */}
      <Box x={GX} y={DEV_Y} w={300} h={200} tone="info" fill="soft" tag="group: developers" show={groups} />
      <Box x={GX} y={AUD_Y} w={300} h={130} tone="info" fill="soft" tag="group: auditors" show={groups} delay={0.2} />
      <Arrow from={[GX + 152, DEV_Y]} to={[PX - 132, DEV_Y]} tone="accent" show={groups} delay={0.4} />
      <Arrow from={[GX + 152, AUD_Y]} to={[PX - 132, AUD_Y]} tone="accent" show={groups} delay={0.5} />
      {USERS.map((u, i) => (
        <g key={`m-${u.k}`}>
          {s === 3 && <Travel key={`in-${u.k}`} path={[[UX + 45, u.y], [GX - 60, DEV_Y - 55 + i * 55]]} label={u.k} tone="ink" delay={0.6 + i * 0.4} duration={1} absorb />}
          <Box x={GX} y={DEV_Y - 55 + i * 55} w={180} h={42} label={u.k} labelSize="sm" tone="ink" show={groups} delay={s === 3 ? 1.6 + i * 0.4 : 0} from="scale" />
        </g>
      ))}
      {s === 4 && <Travel key="carol-aud" path={[[UX + 45, USERS[2]!.y], [GX - 60, AUD_Y]]} label="carol" tone="ink" delay={0.3} duration={1} absorb />}
      <Box x={GX} y={AUD_Y} w={180} h={42} label="carol" labelSize="sm" tone="ink" show={carolAud} delay={s === 4 ? 1.3 : 0} from="scale" />
      <Label x={GX} y={DEV_Y + 140} size="xs" tone="faint" show={s === 3} delay={3}>
        members inherit the group's policies
      </Label>
      <Box x={600} y={700} w={760} h={56} label="carol can: manage dev servers + read audit logs" labelSize="sm" tone="success" fill="soft" show={s === 4} delay={1.8} glow glowTone="success" />

      {/* step 5: a group is not an identity */}
      {s === 5 && <Travel key="g-sign" path={[[GX, AUD_Y + 70], [GX, 700]]} label="sign in?" tone="danger" delay={0.4} duration={0.9} />}
      <Label x={GX + 90} y={700} size="sm" tone="danger" anchor="start" weight={650} show={s === 5} delay={1.4}>
        ✕ a group has no credentials
      </Label>

      {/* step 6: leaked access keys */}
      <CodeBlock x={90} y={190} w={820} code={'aws_access_key_id = "AKIA...EXAMPLE"\naws_secret_access_key = "wJal...EXAMPLEKEY"'} highlight={[1, 2]} highlightTone="danger" title="config.py, pushed to a public repository" show={s === 6} />
      <Label x={500} y={400} size="sm" tone="danger" wrap={820} show={s === 6} delay={0.8}>
        anyone who finds it can call AWS as you, until the key is deleted
      </Label>
      {['programs on AWS: use roles (short-lived credentials)', 'people: add MFA, a second proof such as a phone code', 'rotate or delete keys you no longer need'].map((t, i) => (
        <Box key={t} x={500} y={490 + i * 72} w={820} h={56} label={t} labelSize="sm" tone="success" fill="soft" show={s === 6} delay={1.4 + i * 0.3} />
      ))}

      {/* step 7: summary */}
      <Box x={500} y={290} w={800} h={100} tone="ink" fill="surface" label="IAM user" sub="one person or program; password and/or access keys" show={s >= 7} />
      <Box x={500} y={430} w={800} h={100} tone="info" fill="soft" label="IAM group" sub="members inherit its policies; several groups = union" show={s >= 7} delay={0.3} />
      <Box x={500} y={570} w={800} h={100} tone="danger" fill="soft" label="not an identity" sub="a group cannot sign in or hold credentials" show={s >= 7} delay={0.6} />
    </>
  );
}

export default defineChapter({
  title: 'Join a group, inherit its permissions',
  steps: [
    { caption: 'An **IAM user** is an identity in your account for **one** person or program: alice, bob, carol. Never share a login, so every action traces back to one name.', duration: 9000 },
    { caption: 'A user can have two kinds of **long-term credentials**: a **password** to sign in to the Console, and **access keys** (a key ID plus a secret key) for the CLI and SDKs to sign requests.', duration: 11000 },
    { caption: 'Permissions come from **policies**. Attaching each policy to each user by hand works for three people, but becomes a tangle as the team grows.', duration: 9000 },
    { caption: 'An **IAM group** holds policies once. Put alice, bob and carol in `developers`, and each **inherits** the group\'s policy: manage dev servers.', duration: 10000 },
    {
      caption: 'Carol also joins `auditors`. She now has **both** groups\' permissions combined: she can manage dev servers **and** read audit logs.',
      duration: 10000,
      checkpoint: {
        prompt: 'Carol is in `developers` (manage dev servers) and is about to join `auditors` (read audit logs). What will she be able to do?',
        options: ['Only the last group\'s permissions', 'Both: the union of the two groups', 'Neither, because the groups conflict'],
        answer: 1,
        explanation: 'A user gets every permission from every group they belong to, added together.',
      },
    },
    { caption: 'A group is a **container**, not an identity. It has no password or keys, cannot sign in, and cannot hold other groups. Requests always come from a user or a role.', duration: 10000 },
    { caption: 'Access keys **never expire** on their own. Pushed to a public repository, they let anyone call AWS as you until deleted. So use roles for programs, MFA for people, and delete keys you do not need.', duration: 12000 },
    { caption: 'The interview answer: an IAM user is one identity with long-term credentials, a password for the Console or access keys for code. A group is a set of users that inherit its policies; several groups give the union. Groups cannot sign in.', duration: 12500 },
  ],
  Scene,
});

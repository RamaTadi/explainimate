'use client';
import { Arrow, Box, Label, NetNode, SceneTitle, Travel, defineChapter, useLessonClock, type Point } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   production accounts accent · development accounts info · security / management ink
 *   the bill warning · the guardrail (SCP) success · a mistake or a refusal danger
 */

const ROOT: Point = [500, 200];
const OUS = [
  { k: 'sec', name: 'OU: Security', x: 170, tone: 'ink' as const },
  { k: 'prod', name: 'OU: Prod', x: 480, tone: 'accent' as const },
  { k: 'dev', name: 'OU: Dev', x: 810, tone: 'info' as const },
];
const OU_Y = 350;
const ACC_Y = 500;
const ACCOUNTS = [
  { k: 'logs', name: 'audit-logs', ou: 0, x: 170 },
  { k: 'shop', name: 'shop-prod', ou: 1, x: 390 },
  { k: 'data', name: 'data-prod', ou: 1, x: 570 },
  { k: 'sdev', name: 'shop-dev', ou: 2, x: 730 },
  { k: 'sand', name: 'sandbox', ou: 2, x: 890 },
];

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const one = s === 0;
  const rooms = s === 1;
  const tree = s >= 2 && s <= 6;
  const scp = s >= 4 && s <= 6;

  return (
    <>
      <SceneTitle sub={one ? 'everything in one account' : rooms ? 'one account per environment' : s === 7 ? 'the interview answer' : 'AWS Organizations: a tree of accounts'}>
        Accounts and Organizations
      </SceneTitle>

      {/* step 0: one shared room */}
      <Box x={500} y={420} w={760} h={400} tone="ink" tag="one AWS account" show={one} />
      <NetNode kind="server" x={300} y={400} size={90} label="dev experiments" tone="info" show={one} delay={0.3} />
      <NetNode kind="db" x={700} y={400} size={90} label="production database" tone="accent" show={one} delay={0.5} />
      <Label x={700} y={320} size="sm" weight={650} tone="danger" show={one} delay={3}>
        deleted
      </Label>
      {one && <Travel key="oops" path={[[350, 400], [650, 400]]} label="delete all" tone="danger" delay={1.4} duration={1.6} absorb />}
      <Label x={500} y={570} size="sm" tone="danger" wrap={680} show={one} delay={3.2}>
        one mistake or leaked key reaches everything: a big blast radius
      </Label>

      {/* step 1: separate rooms */}
      {[
        { x: 200, t: 'security', tone: 'ink' as const, kind: 'storage' as const },
        { x: 500, t: 'production', tone: 'accent' as const, kind: 'db' as const },
        { x: 800, t: 'development', tone: 'info' as const, kind: 'server' as const },
      ].map((r, i) => (
        <g key={r.t}>
          <Box x={r.x} y={400} w={260} h={320} tone={r.tone} strokeWidth="bold" tag={`${r.t} account`} show={rooms} delay={0.2 + i * 0.2} />
          <NetNode kind={r.kind} x={r.x} y={380} size={80} tone={r.tone} show={rooms} delay={0.4 + i * 0.2} />
        </g>
      ))}
      {rooms && <Travel key="oops2" path={[[860, 470], [760, 470]]} label="delete all" tone="danger" delay={1.2} duration={1} />}
      <Label x={500} y={620} size="sm" tone="success" wrap={800} show={rooms} delay={2.4}>
        the mistake stops at the development account's wall
      </Label>

      {/* steps 2-6: the organization tree */}
      <Box x={ROOT[0]} y={ROOT[1]} w={350} h={70} label="root: management account" labelSize="sm" tone="ink" fill="soft" show={tree} glow={s === 4} glowTone="success" />
      {OUS.map((o, i) => (
        <g key={o.k}>
          <Arrow from={[ROOT[0], ROOT[1] + 36]} to={[o.x, OU_Y - 32]} tone="faint" head="none" show={tree} delay={s === 2 ? 0.3 : 0} />
          <Box x={o.x} y={OU_Y} w={220} h={60} label={o.name} labelSize="sm" tone={o.tone} fill="soft" show={tree} delay={s === 2 ? 0.4 + i * 0.2 : 0} />
        </g>
      ))}
      {ACCOUNTS.map((a, i) => {
        const o = OUS[a.ou]!;
        const refused = s === 5 && a.k === 'shop';
        return (
          <g key={a.k}>
            <Arrow from={[o.x, OU_Y + 32]} to={[a.x, ACC_Y - 30]} tone="faint" head="none" show={tree} delay={s === 2 ? 1 : 0} />
            <Box x={a.x} y={ACC_Y} w={160} h={56} label={a.name} labelSize="sm" tone={refused ? 'danger' : o.tone} show={tree} delay={s === 2 ? 1.1 + i * 0.15 : 0} glow={refused} glowTone="danger" />
          </g>
        );
      })}
      <Label x={500} y={620} size="sm" tone="muted" wrap={860} show={s === 2} delay={2}>
        OUs (organizational units) are folders of accounts
      </Label>

      {/* step 3: consolidated billing */}
      {s === 3 && ACCOUNTS.map((a, i) => <Travel key={`bill-${a.k}`} path={[[a.x, ACC_Y - 30], [OUS[a.ou]!.x, OU_Y + 32], [ROOT[0], ROOT[1] + 36]]} label="$" delay={0.3 + i * 0.25} duration={1.4} absorb />)}
      <Label x={500} y={620} size="sm" tone="warning" wrap={860} show={s === 3} delay={2}>
        one combined bill, with each account's costs still listed
      </Label>

      {/* step 4: SCP flows down */}
      <Box x={160} y={ROOT[1]} w={280} h={76} label="SCP guardrail" sub="deny: turn off audit logs" labelSize="sm" tone="success" fill="soft" show={scp} delay={0.2} />
      {s === 4 && ACCOUNTS.map((a, i) => <Travel key={`scp-${a.k}`} path={[[ROOT[0], ROOT[1] + 36], [OUS[a.ou]!.x, OU_Y + 32], [a.x, ACC_Y - 30]]} label="guardrail" tone="success" delay={0.8 + i * 0.2} duration={1.4} absorb />)}
      <Label x={500} y={620} size="sm" tone="success" wrap={860} show={s === 4} delay={2.4}>
        attached at the root, it applies to every account below
      </Label>

      {/* step 5: admin refused */}
      <NetNode kind="user" x={390} y={650} size={60} tone="accent" show={s === 5} />
      <Label x={470} y={650} size="sm" tone="ink" anchor="start" show={s === 5} delay={0.2}>
        admin in shop-prod: "turn off audit logs"
      </Label>
      {s === 5 && <Travel key="try" path={[[390, 618], [390, ACC_Y + 30]]} label="try" tone="warning" delay={0.6} duration={0.8} absorb />}
      <Label x={390} y={ACC_Y - 52} size="sm" weight={650} tone="danger" show={s === 5} delay={1.5}>
        refused
      </Label>

      {/* step 6: SCPs only cap */}
      <Label x={500} y={610} size="sm" tone="ink" wrap={860} show={s === 6}>
        An SCP never grants: users still need their own IAM permissions.
      </Label>
      <Label x={500} y={660} size="sm" tone="muted" wrap={860} show={s === 6} delay={0.5}>
        SCPs do not limit the management account, so keep workloads out of it.
      </Label>

      {/* step 7: summary */}
      <Box x={500} y={280} w={800} h={90} tone="accent" fill="soft" label="many accounts" sub="smallest blast radius, separate bills and limits" show={s >= 7} />
      <Box x={500} y={410} w={800} h={90} tone="ink" fill="soft" label="Organizations + OUs" sub="one tree, one combined bill" show={s >= 7} delay={0.3} />
      <Box x={500} y={540} w={800} h={90} tone="success" fill="soft" label="SCPs" sub="cap what accounts below can do; never grant" show={s >= 7} delay={0.6} />
    </>
  );
}

export default defineChapter({
  title: 'Walled rooms and guardrails',
  steps: [
    { caption: 'One account for everything: development experiments sit next to the production database. A cleanup script with broad permissions deletes "everything" and hits production. The **blast radius**, how far one mistake reaches, is the whole account.', duration: 12500 },
    { caption: 'An account is a **wall**: permissions, usage limits and the bill stop at its edge. Give security, production and development their own accounts, and the same mistake stays inside development.', duration: 11000 },
    { caption: '**AWS Organizations** manages many accounts as one tree. The **management account** sits at the root; accounts are grouped into **OUs** (organizational units), such as Prod and Dev.', duration: 10500 },
    { caption: '**Consolidated billing**: every account\'s costs roll up into one bill for the organization, with each account still listed separately.', duration: 8500 },
    { caption: 'A **guardrail**: a **service control policy** (SCP) that says "deny turning off audit logs", attached at the root. It flows down to every OU and every account beneath it.', duration: 10500 },
    {
      caption: 'A full administrator inside `shop-prod` tries to turn off audit logs. **Refused**: the SCP caps the most anyone in that account can do, admins included.',
      duration: 10000,
      checkpoint: {
        prompt: 'The admin in `shop-prod` has full permissions in that account. The root has an SCP denying "turn off audit logs". What happens when the admin tries?',
        options: ['Allowed: admins can do anything in their account', 'Refused: the SCP limits every account below it', 'Allowed, but logged'],
        answer: 1,
        explanation: 'An SCP sets the maximum permissions for accounts beneath it; an account\'s own admin cannot go past it.',
      },
    },
    { caption: 'SCPs only **limit**; they never grant. A user still needs their own permissions for every action. And SCPs do not apply to the management account, so keep workloads out of it.', duration: 10000 },
    { caption: 'The interview answer: multiple accounts give the strongest isolation for permissions, limits and billing. Organizations groups them into OUs with one bill, and SCPs set guardrails that cap every account below, even admins.', duration: 12000 },
  ],
  Scene,
});

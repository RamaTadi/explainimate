'use client';
import { Box, Label, NetNode, SceneTitle, Table, Travel, defineChapter, useLessonClock, type Point, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   NACL gate at the subnet edge accent · subnet success · server ink · user info
 *   request warning · reply success · bad actor / denied danger
 * Ports and addresses are illustrative (198.51.100.x is a documentation range).
 */

const USER: Point = [70, 300];
const BAD: Point = [95, 540];
const GATE_X = 190;
const SRV: Point = [305, 400];

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const diagram = s <= 4;

  const inRows = [
    ...(s >= 4 ? [['90', 'all', '198.51.100.0/24', 'deny']] : []),
    ['100', '443', '0.0.0.0/0', 'allow'],
    ['*', 'all', '0.0.0.0/0', 'deny'],
  ];
  const inKeys = [...(s >= 4 ? ['90'] : []), '100', '*'];
  const outRows = [
    ['100', '443', '0.0.0.0/0', 'allow'],
    ...(s >= 3 ? [['110', '1024-65535', '0.0.0.0/0', 'allow']] : []),
    ['*', 'all', '0.0.0.0/0', 'deny'],
  ];
  const outKeys = ['100', ...(s >= 3 ? ['110'] : []), '*'];
  const inHl: Record<number, Tone> = s === 1 ? { 0: 'success' } : s === 4 ? { 0: 'danger' } : {};
  const outHl: Record<number, Tone> = s === 2 ? { 1: 'danger' } : s === 3 ? { 1: 'success' } : {};

  return (
    <>
      <SceneTitle sub="a stateless subnet firewall: numbered rules, both directions">Network ACLs</SceneTitle>

      <Box x={295} y={400} w={210} h={420} fill="soft" tone="success" show={diagram} />
      <Label x={300} y={215} size="sm" tone="success" show={diagram}>
        subnet
      </Label>
      <Box x={GATE_X} y={400} w={34} h={420} fill="soft" tone="accent" glow={s === 0} glowTone="accent" show={diagram} />
      <Label x={GATE_X} y={640} size="sm" tone="accent" show={diagram}>
        NACL
      </Label>
      <NetNode kind="server" x={SRV[0]} y={SRV[1]} size={80} label="server" sub=":443" show={diagram} />
      <NetNode kind="user" x={USER[0]} y={USER[1]} size={70} tone="info" label="user" sub=":50000" show={diagram} />
      <NetNode kind="user" x={BAD[0]} y={BAD[1]} size={70} tone="danger" label="bad actor" sub="198.51.100.9" show={s === 4} />

      <Table columns={['rule', 'port', 'from', 'action']} rows={inRows} rowKeys={inKeys} x={428} y={170} colW={[70, 165, 235, 90]} rowH={46} label="inbound rules (checked low → high)" highlightRows={inHl} show={diagram} />
      <Table columns={['rule', 'port', 'to', 'action']} rows={outRows} rowKeys={outKeys} x={428} y={430} colW={[70, 165, 235, 90]} rowH={46} label="outbound rules (checked low → high)" highlightRows={outHl} show={diagram} />

      {/* step 1: request in */}
      {s === 1 && <Travel key="q1" path={[[USER[0] + 40, USER[1]], [GATE_X, USER[1] + 40], [SRV[0] - 45, SRV[1] - 20]]} label="to :443" size="xs" tone="warning" absorb delay={0.5} duration={2} />}

      {/* step 2: reply blocked */}
      {s === 2 && <Travel key="r2" path={[[SRV[0] - 45, SRV[1] + 10], [GATE_X + 24, SRV[1] + 10]]} label="to :50000" size="xs" tone="success" delay={0.5} duration={1.4} />}
      <Label x={300} y={560} size="sm" tone="danger" show={s === 2} delay={2} wrap={200}>
        reply dropped by *
      </Label>

      {/* step 3: reply allowed by the ephemeral-port rule */}
      {s === 3 && <Travel key="r3" path={[[SRV[0] - 45, SRV[1] + 10], [GATE_X, SRV[1] + 10], [USER[0] + 40, USER[1] + 30]]} label="to :50000" size="xs" tone="success" absorb glow delay={1.2} duration={2} />}

      {/* step 4: a deny rule placed before the allow */}
      {s === 4 && <Travel key="b4" path={[[BAD[0] + 40, BAD[1]], [GATE_X - 24, BAD[1] - 40]]} label="to :443" size="xs" tone="danger" delay={0.8} duration={1.4} />}
      <Label x={300} y={560} size="sm" tone="danger" show={s === 4} delay={2.4} wrap={200}>
        rule 90 matches first: denied
      </Label>

      {/* step 5: comparison */}
      <Table
        columns={['', 'security group', 'network ACL']}
        rows={[
          ['attached to', 'each resource', 'a subnet'],
          ['rules', 'allow only', 'allow and deny'],
          ['order', 'all checked', 'lowest number first'],
          ['replies', 'automatic (stateful)', 'need a rule (stateless)'],
        ]}
        x={40}
        y={220}
        colW={[200, 330, 390]}
        rowH={60}
        highlightCols={{ 2: 'accent' }}
        show={s === 5}
        stagger={0.25}
      />

      <Label x={500} y={430} size="md" wrap={820} show={s === 6} delay={0.2}>
        A NACL is a stateless subnet firewall with numbered allow and deny rules, first match wins. Replies are checked again, so return traffic needs its own rule.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Checked both ways, in order',
  steps: [
    { caption: 'A **network ACL** (NACL, network access control list) guards the edge of a subnet. Every packet crossing that edge, in or out, is checked against **numbered rules**, lowest number first. The first rule that matches decides.', duration: 12500 },
    { caption: 'A user connects from their port `50000` to the server\'s port `443`. Inbound rule 100 allows port 443, so the request gets in.', duration: 9500 },
    {
      caption: 'The reply goes from `443` back to port `50000`. The NACL **remembers nothing**, so it checks outbound rules afresh. Rule 100 is about port 443, not 50000, so the reply falls to `*` and is **dropped**.',
      duration: 13500,
      checkpoint: {
        prompt: 'Inbound allows 443 and outbound allows only 443. The request got in. Does the reply, sent to the user\'s port `50000`, get out?',
        options: ['Yes, replies are allowed automatically', 'No, no outbound rule matches port 50000'],
        answer: 1,
        explanation: 'NACLs are stateless: the reply is a separate packet checked against the outbound rules, and nothing allows port 50000.',
      },
    },
    { caption: 'Port `50000` is an **ephemeral port**: a temporary port the user\'s computer picked for its side. Add outbound rule 110 allowing `1024-65535`, and replies now get out.', duration: 11500 },
    { caption: 'NACLs can also **deny**. Rule 90 denies `198.51.100.0/24`. A request from `198.51.100.9` matches rule 90 first and is denied, even though rule 100 would allow it. The order of numbers matters.', duration: 12500 },
    { caption: 'Compared with a security group: a NACL sits on a subnet, has allow **and** deny rules, checks them in number order, and is **stateless**. Use security groups as the main firewall and NACLs as a coarse backstop.', duration: 12500 },
    { caption: 'The interview answer: a NACL is a stateless subnet firewall with numbered allow and deny rules, first match wins. Replies are checked again, so return traffic, usually ephemeral ports, needs its own rule; security groups are stateful and allow-only.', duration: 13000 },
  ],
  Scene,
});

'use client';
import { Box, Label, NetNode, SceneTitle, Table, Travel, defineChapter, useLessonClock, type Point } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   security group (the firewall ring) accent · servers ink · users info
 *   packets warning · replies success · dropped / stranger danger
 * Addresses and ports are illustrative.
 */

const USER: Point = [110, 300];
const STRANGER: Point = [110, 540];
const SRV: Point = [500, 420];
const RING = { w: 200, h: 200 };
const API: Point = [110, 300];
const DB: Point = [830, 610];
const BATCH: Point = [380, 650];

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const main = s <= 4;
  const refs = s === 5;
  const inRules = s >= 1 ? [['443', '0.0.0.0/0 (anyone)']] : [];
  const left = SRV[0] - RING.w / 2;

  return (
    <>
      <SceneTitle sub="a firewall around each resource: allow rules, stateful">Security groups</SceneTitle>

      <NetNode kind="server" x={SRV[0]} y={refs ? 300 : SRV[1]} size={90} label="web server" show={s <= 5} />
      <Box x={SRV[0]} y={refs ? 300 : SRV[1]} w={RING.w} h={RING.h} fill="none" dashed tone="accent" show={s <= 5} />
      <Label x={SRV[0]} y={(refs ? 300 : SRV[1]) - RING.h / 2 - 20} size="sm" tone="accent" mono show={s <= 5}>
        web-sg
      </Label>

      <NetNode kind="user" x={USER[0]} y={USER[1]} size={70} tone="info" label="user" show={main && s !== 4} />
      <NetNode kind="user" x={STRANGER[0]} y={STRANGER[1]} size={70} tone="danger" label="stranger" show={s === 2} />

      {/* rules */}
      <Table columns={['port', 'from']} rows={inRules} x={605} y={200} colW={[110, 280]} rowH={48} label="inbound rules" highlightRows={s === 1 || s === 3 ? { 0: 'success' } : {}} show={main} />
      <Label x={800} y={290} size="sm" tone="muted" show={main && s === 0}>
        (none: deny all)
      </Label>
      <Table columns={['port', 'to']} rows={[]} x={605} y={360} colW={[110, 280]} rowH={48} label="outbound rules" show={s >= 3 && main} />
      <Label x={800} y={445} size="sm" tone="muted" show={s >= 3 && main}>
        (none)
      </Label>
      <Table columns={['tracked connection']} rows={[['user:50000 ⇄ web:443']]} x={605} y={530} colW={[390]} rowH={48} label="remembered by the group" highlightRows={{ 0: 'success' }} show={s === 3} delay={1.8} />

      {/* step 0: nothing allowed */}
      {s === 0 && <Travel key="a0" path={[[USER[0] + 40, USER[1]], [left - 10, SRV[1] - 40]]} label="to :443" size="xs" tone="warning" delay={0.5} duration={1.5} />}
      <Label x={left - 110} y={SRV[1] + 10} size="sm" tone="danger" show={s === 0} delay={2}>
        dropped
      </Label>

      {/* step 1: allowed */}
      {s === 1 && <Travel key="a1" path={[[USER[0] + 40, USER[1]], [left - 10, SRV[1] - 40], [SRV[0] - 45, SRV[1] - 20]]} label="to :443" size="xs" tone="warning" absorb delay={0.5} duration={2} />}

      {/* step 2: port 22 not allowed */}
      {s === 2 && <Travel key="a2" path={[[STRANGER[0] + 40, STRANGER[1]], [left - 10, SRV[1] + 40]]} label="to :22" size="xs" tone="danger" delay={0.5} duration={1.5} />}
      <Label x={left - 120} y={SRV[1] + 110} size="sm" tone="danger" show={s === 2} delay={2} wrap={240}>
        no rule allows :22, dropped
      </Label>

      {/* step 3: stateful reply */}
      {s === 3 && <Travel key="q3" path={[[USER[0] + 40, USER[1]], [left - 10, SRV[1] - 40], [SRV[0] - 45, SRV[1] - 20]]} label="request" size="xs" tone="warning" absorb delay={0.3} duration={1.6} />}
      {s === 3 && <Travel key="r3" path={[[SRV[0] - 45, SRV[1] + 10], [left - 10, SRV[1] - 10], [USER[0] + 40, USER[1] + 30]]} label="reply" size="xs" tone="success" absorb glow delay={2.6} duration={2} />}

      {/* step 4: a new outbound connection is blocked */}
      <NetNode kind="cloud" x={API[0]} y={API[1]} size={80} tone="info" label="outside API" show={s === 4} />
      {s === 4 && <Travel key="o4" path={[[SRV[0] - 45, SRV[1] - 30], [left + 12, SRV[1] - 30]]} label="new call" size="xs" tone="danger" delay={0.5} duration={1.2} />}
      <Label x={230} y={SRV[1] + 110} size="sm" tone="danger" show={s === 4} delay={1.8} wrap={300}>
        new outbound connection, no outbound rule: blocked
      </Label>

      {/* step 5: a group as the source */}
      <NetNode kind="db" x={DB[0]} y={DB[1]} size={80} label="database" show={refs} />
      <Box x={DB[0]} y={DB[1]} w={180} h={180} fill="none" dashed tone="accent" show={refs} />
      <Label x={DB[0]} y={DB[1] - 125} size="sm" tone="accent" mono wrap={300} show={refs} delay={0.3}>
        db-sg: allow 5432 from web-sg
      </Label>
      <NetNode kind="server" x={BATCH[0]} y={BATCH[1]} size={70} label="batch job" sub="not in web-sg" show={refs} />
      {refs && <Travel key="w5" path={[[SRV[0] + 50, 345], [DB[0] - 45, DB[1] - 30]]} label="query" size="xs" tone="warning" absorb delay={0.8} duration={1.6} />}
      {refs && <Travel key="b5" path={[[BATCH[0] + 40, BATCH[1]], [DB[0] - 95, DB[1] + 30]]} label="query" size="xs" tone="danger" delay={2.6} duration={1.6} />}
      <Label x={460} y={560} size="sm" tone="danger" show={refs} delay={4.2}>
        dropped: not a member of web-sg
      </Label>

      <Label x={500} y={430} size="md" wrap={820} show={s === 6} delay={0.2}>
        A security group is a stateful, allow-only firewall on each resource: inbound is denied unless allowed, replies flow back automatically, and rules can name other groups.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'A stateful firewall per server',
  steps: [
    { caption: 'A **security group** is a firewall AWS wraps around each resource, here a web server in group `web-sg`. A new group has **no inbound rules**, so a user\'s request to port 443 is dropped.', duration: 11000 },
    { caption: 'Add one **allow rule**: port 443 (HTTPS) from `0.0.0.0/0`, meaning anyone. The request matches it and gets in. Every rule is checked; any match allows the packet.', duration: 10500 },
    { caption: 'A stranger tries port 22 (SSH, remote login). No rule mentions 22, so it is dropped. Security groups have **no deny rules**: anything not allowed is denied.', duration: 10500 },
    {
      caption: 'The group **remembers** each connection it let in. So the reply goes back out automatically, even with zero outbound rules. That is what **stateful** means.',
      duration: 12500,
      checkpoint: {
        prompt: 'The group allows inbound 443 but has **no outbound rules**. The user\'s request gets in. Does the web page get back to the user?',
        options: ['No, it needs an outbound rule', 'Yes, replies to allowed connections are automatic'],
        answer: 1,
        explanation: 'Security groups are stateful: they track the connection, so its replies are allowed whatever the outbound rules say.',
      },
    },
    { caption: 'Outbound rules still matter for **new** connections the server starts itself. Calling an outside API is a fresh connection, and with no outbound rule it is blocked. (A new group allows all outbound by default.)', duration: 12000 },
    { caption: 'A rule\'s source can be **another group**. The database allows port 5432 from `web-sg`: every web server gets in, even new ones. The batch job is not in `web-sg`, so its query is dropped.', duration: 13000 },
    { caption: 'The interview answer: a security group is a stateful, allow-only firewall attached to each resource. Inbound is denied unless a rule allows it, replies to allowed connections flow back automatically, and rules can reference other security groups.', duration: 12500 },
  ],
  Scene,
});

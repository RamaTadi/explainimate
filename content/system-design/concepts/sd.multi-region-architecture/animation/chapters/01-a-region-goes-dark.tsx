'use client';
import { Arrow, Box, Dim, Label, NetNode, SceneTitle, Swimlane, Table, Travel, defineChapter, useLessonClock } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   US region info · EU region success · DNS routing accent
 *   writes being copied warning · the outage and lost writes danger
 */

const DNS: [number, number] = [500, 205];
const US_USERS: [number, number] = [120, 205];
const EU_USERS: [number, number] = [880, 205];
const US_APP: [number, number] = [160, 470];
const US_DB: [number, number] = [360, 470];
const EU_DB: [number, number] = [640, 470];
const EU_APP: [number, number] = [840, 470];

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const map = s <= 5;
  const down = s >= 3 && map;

  return (
    <>
      <SceneTitle sub="lose a whole region, keep serving">Multi-region</SceneTitle>

      {/* regions */}
      <Swimlane x={30} y={330} w={440} h={300} title="region US" tone={down ? 'danger' : 'info'} dim={down} show={map} />
      <Swimlane x={530} y={330} w={440} h={300} title="region EU" tone="success" active={down} focusDelay={1} show={map} />

      {/* users and DNS */}
      <NetNode kind="user" x={US_USERS[0]} y={US_USERS[1]} size={80} label="US users" show={map && s >= 1} />
      <NetNode kind="user" x={EU_USERS[0]} y={EU_USERS[1]} size={80} label="EU users" show={map && s >= 1} />
      <Box x={DNS[0]} y={DNS[1]} w={240} h={70} label="DNS" sub="nearest healthy region" labelSize="sm" tone="accent" fill="soft" show={map && s >= 1} glow={s === 3} />
      <Arrow from={[US_USERS[0] + 40, US_USERS[1]]} to={[DNS[0] - 120, DNS[1]]} tone="faint" width="hair" show={map && s >= 1} />
      <Arrow from={[EU_USERS[0] - 40, EU_USERS[1]]} to={[DNS[0] + 120, DNS[1]]} tone="faint" width="hair" show={map && s >= 1} />
      <Arrow from={[DNS[0] - 60, DNS[1] + 35]} to={[US_APP[0], US_APP[1] - 50]} tone={down ? 'danger' : 'accent'} dashed={down} show={map && s >= 1} />
      <Arrow from={[DNS[0] + 60, DNS[1] + 35]} to={[EU_APP[0], EU_APP[1] - 50]} tone="accent" show={map && s >= 1} />

      {/* normal routing */}
      {s === 1 && <Travel key="us" path={[US_USERS, DNS, [US_APP[0], US_APP[1] - 50]]} label="req" tone="info" duration={1.6} absorb />}
      {s === 1 && <Travel key="eu" path={[EU_USERS, DNS, [EU_APP[0], EU_APP[1] - 50]]} label="req" tone="success" delay={0.4} duration={1.6} absorb />}

      {/* apps and databases */}
      <Dim when={down}>
        <NetNode kind="server" x={US_APP[0]} y={US_APP[1]} size={90} label="app" tone={down ? 'danger' : 'info'} show={map} />
        <NetNode kind="db" x={US_DB[0]} y={US_DB[1]} size={90} label="primary DB" sub="takes writes" tone={down ? 'danger' : 'info'} show={map} />
      </Dim>
      <NetNode kind="server" x={EU_APP[0]} y={EU_APP[1]} size={90} label="app" tone="success" show={map} />
      <NetNode kind="db" x={EU_DB[0]} y={EU_DB[1]} size={90} label={s >= 3 ? 'new primary' : 'replica DB'} sub={s >= 3 ? 'promoted' : 'reads only'} tone="success" glow={s === 3} show={map} />

      {/* cross-region replication */}
      <Arrow from={[US_DB[0] + 50, US_DB[1]]} to={[EU_DB[0] - 50, EU_DB[1]]} tone={down ? 'danger' : 'warning'} dashed={down} show={map && s >= 2} />
      <Label x={500} y={415} size="xs" tone="warning" show={map && s === 2}>
        async copy
      </Label>
      {s === 2 && [0, 1, 2].map((i) => <Travel key={`w${i}`} path={[[US_DB[0] + 50, US_DB[1]], [EU_DB[0] - 50, EU_DB[1]]]} label="w" tone="warning" delay={0.4 + i * 0.7} duration={1} absorb />)}
      <Label x={500} y={675} size="sm" tone="muted" wrap={860} show={map && s === 2} delay={0.6}>
        the primary confirms first, copies a moment later
      </Label>

      {/* the outage */}
      <Label x={250} y={600} size="sm" tone="danger" weight={650} show={down} delay={0.2}>
        region US is down
      </Label>
      {s === 3 && <Travel key="fo" path={[US_USERS, DNS, [EU_APP[0], EU_APP[1] - 50]]} label="req" tone="info" delay={0.8} duration={1.6} absorb />}

      {/* the last writes */}
      {s >= 4 && map && <Travel key="lost" path={[[US_DB[0] + 50, US_DB[1]], [EU_DB[0] - 50, EU_DB[1]]]} until={0.45} label="last 2 s" tone="danger" duration={1.4} />}
      <Label x={500} y={675} size="sm" tone="danger" weight={650} show={map && s >= 4} delay={1}>
        last writes never reached EU: lost
      </Label>
      <Label x={750} y={600} size="sm" tone="success" weight={650} show={map && s === 5}>
        EU must carry everyone
      </Label>

      {/* decisions */}
      <Table
        x={40}
        y={170}
        columns={['decide', 'common choice', 'cost']}
        colW={[200, 380, 340]}
        rowH={66}
        rows={[
          ['routing', 'DNS geo + health checks', 'cached old answers'],
          ['data copy', 'async replica', 'last seconds lost'],
          ['', 'sync replica', 'every write slower'],
          ['capacity', 'each region carries all', 'about 2× the cost'],
          ['practice', 'regular failover drills', 'team time'],
        ]}
        highlightRows={{ 1: 'warning' }}
        show={s >= 6}
      />
    </>
  );
}

export default defineChapter({
  title: 'A region goes dark',
  steps: [
    { caption: 'A cloud **region** is a group of data centres in one area, such as US or EU. Whole regions can fail. A **multi-region** service runs a full copy in two regions: app servers and a database in each.', duration: 10500 },
    { caption: 'Routing: **DNS** (the system that turns a name into an address) answers by location. US users are sent to region US, EU users to region EU. DNS also health-checks each region.', duration: 10500 },
    { caption: 'Data: the **primary** database in US takes the writes; the **replica** in EU serves local reads. Across an ocean, copying is **asynchronous**: the primary confirms a write first and ships it a moment later.', duration: 12000 },
    { caption: 'Region US goes dark. Its health checks fail, so DNS stops handing out its address and sends US users to EU as well. The EU replica is **promoted** to primary, so it now accepts writes.', duration: 12000 },
    {
      caption: 'But replication was asynchronous. The writes from the last couple of seconds had not yet reached EU, so they are **lost**, or must be recovered from US later. Synchronous copying avoids this but slows every write.',
      duration: 12500,
      checkpoint: {
        prompt: 'Replication from US to EU was asynchronous, a couple of seconds behind. What happens to the very last writes when US fails?',
        options: ['EU has them all', 'They never reached EU: lost or recovered later', 'DNS replays them'],
        answer: 1,
        explanation: 'With asynchronous copying the primary confirms before the other region has the write, so whatever was still in flight is missing after failover.',
      },
    },
    { caption: 'And region EU now carries all users. It only survives if it was built, or can scale fast enough, to take the other region\'s traffic. Two regions roughly double the cost.', duration: 10000 },
    { caption: 'The interview answer: two regions, DNS geographic routing with health checks, an asynchronous replica promoted on failover (accepting a few seconds of lost writes), capacity in each region for all traffic, and regular failover drills.', duration: 12000 },
  ],
  Scene,
});

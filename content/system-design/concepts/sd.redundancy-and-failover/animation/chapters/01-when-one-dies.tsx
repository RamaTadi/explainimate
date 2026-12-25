"use client";
import {
  Arrow,
  Dim,
  Label,
  Meter,
  NetNode,
  SceneTitle,
  Swimlane,
  Table,
  Travel,
  defineChapter,
  useLessonClock,
} from "@/lesson";

/*
 * Role tones, kept for the whole lesson:
 *   active-active lane info · active-passive lane accent
 *   requests warning · the standby / heartbeat muted · failure danger · recovered success
 */

const AA = 265;
const AP = 735;
const LB_Y = 250;
const SV_Y = 450;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const lanes = s <= 4;
  const aaDim = s === 2 || s === 4;
  const apDim = s === 1 || s === 3;
  const aaDown = s >= 3;
  const apDown = s >= 4;
  const aaLoad: [number, number] = aaDown ? [0, 1] : [0.5, 0.5];
  const apLoad: [number, number] = apDown ? [0, 1] : [1, 0];

  return (
    <>
      <SceneTitle sub="what does the spare do while nothing is broken?">
        Redundancy
      </SceneTitle>

      <Swimlane
        x={30}
        y={130}
        w={460}
        h={580}
        title="active-active"
        sub="both copies serve"
        tone="info"
        dim={lanes && aaDim}
        show={lanes}
      />
      <Swimlane
        x={510}
        y={130}
        w={460}
        h={580}
        title="active-passive"
        sub="one serves, one waits"
        tone="accent"
        dim={lanes && apDim}
        show={lanes}
      />

      {[AA, AP].map((cx) => (
        <Dim key={cx} when={lanes && (cx === AA ? aaDim : apDim)}>
          <NetNode
            kind="lb"
            x={cx}
            y={LB_Y}
            size={80}
            label="load balancer"
            show={lanes}
          />
          <Arrow
            from={[cx, LB_Y + 40]}
            to={[cx - 110, SV_Y - 45]}
            tone="faint"
            width="hair"
            show={lanes}
          />
          <Arrow
            from={[cx, LB_Y + 40]}
            to={[cx + 110, SV_Y - 45]}
            tone="faint"
            width="hair"
            show={lanes}
          />
        </Dim>
      ))}

      {/* active-active servers */}
      <Dim when={lanes && aaDim}>
        <NetNode
          kind="server"
          x={AA - 110}
          y={SV_Y}
          size={90}
          label="server 1"
          sub={aaDown ? "down" : "serving"}
          tone={aaDown ? "danger" : "ink"}
          glow={s === 3}
          show={lanes}
        />
        <NetNode
          kind="server"
          x={AA + 110}
          y={SV_Y}
          size={90}
          label="server 2"
          sub="serving"
          tone={s === 3 ? "success" : "ink"}
          show={lanes}
        />
        {[0, 1].map((i) => (
          <Meter
            key={`aam${i}`}
            x={AA - 110 + i * 220 - 70}
            y={590}
            w={140}
            value={s >= 1 ? aaLoad[i]! : 0}
            tone={aaLoad[i]! >= 1 ? "warning" : "info"}
            label="load"
            valueLabel={s >= 1 ? `${Math.round(aaLoad[i]! * 100)}%` : ""}
            delay={s === 3 ? 0.9 : 0}
            dim={aaDim}
            show={lanes}
          />
        ))}
        {s === 1 &&
          [0, 1].map((i) => (
            <Travel
              key={`aa${i}`}
              path={[
                [AA, LB_Y + 40],
                [AA - 110 + i * 220, SV_Y - 45],
              ]}
              label="req"
              tone="warning"
              delay={i * 0.3}
              duration={0.8}
              absorb
            />
          ))}
        {s === 3 && (
          <Travel
            key="aaf"
            path={[
              [AA, LB_Y + 40],
              [AA + 110, SV_Y - 45],
            ]}
            label="all"
            tone="warning"
            duration={0.8}
            absorb
          />
        )}
        <Label
          x={AA}
          y={665}
          size="sm"
          tone="success"
          weight={650}
          show={s === 3}
          delay={1}
        >
          no gap, if server 2 has room
        </Label>
      </Dim>

      {/* active-passive servers */}
      <Dim when={lanes && apDim}>
        <NetNode
          kind="server"
          x={AP - 110}
          y={SV_Y}
          size={90}
          label="primary"
          sub={apDown ? "down" : "serving"}
          tone={apDown ? "danger" : "ink"}
          glow={s === 4}
          show={lanes}
        />
        <NetNode
          kind="server"
          x={AP + 110}
          y={SV_Y}
          size={90}
          label={apDown ? "new primary" : "standby"}
          sub={apDown ? "promoted" : "idle, copying"}
          tone={apDown ? "success" : "muted"}
          show={lanes}
        />
        <Arrow
          from={[AP - 60, SV_Y - 10]}
          to={[AP + 60, SV_Y - 10]}
          tone="muted"
          dashed
          label="heartbeat"
          labelOffset={20}
          show={lanes && s >= 2 && !apDown}
        />
        {s === 2 &&
          [0, 1, 2].map((i) => (
            <Travel
              key={`hb${i}`}
              path={[
                [AP - 60, SV_Y + 18],
                [AP + 60, SV_Y + 18],
              ]}
              label="♥"
              tone="muted"
              delay={i * 0.9}
              duration={0.7}
              absorb
            />
          ))}
        {s === 2 && (
          <Travel
            key="apr"
            path={[
              [AP, LB_Y + 40],
              [AP - 110, SV_Y - 45],
            ]}
            label="all"
            tone="warning"
            duration={0.8}
            absorb
          />
        )}
        {[0, 1].map((i) => (
          <Meter
            key={`apm${i}`}
            x={AP - 110 + i * 220 - 70}
            y={590}
            w={140}
            value={s >= 2 ? apLoad[i]! : 0}
            tone={i === 1 && !apDown ? "muted" : "accent"}
            label="load"
            valueLabel={s >= 2 ? `${Math.round(apLoad[i]! * 100)}%` : ""}
            delay={s === 4 ? 2.2 : 0}
            dim={apDim}
            show={lanes}
          />
        ))}
        <Label
          x={AP}
          y={665}
          size="sm"
          tone="danger"
          weight={650}
          show={s === 4}
          delay={0.4}
        >
          gap: requests fail until promotion
        </Label>
        {s === 4 && (
          <Travel
            key="apf"
            path={[
              [AP, LB_Y + 40],
              [AP + 110, SV_Y - 45],
            ]}
            label="all"
            tone="warning"
            delay={2.2}
            duration={0.8}
            absorb
          />
        )}
      </Dim>

      {/* trade-offs */}
      <Table
        x={40}
        y={170}
        columns={["", "active-active", "active-passive"]}
        colW={[260, 330, 330]}
        rowH={66}
        rows={[
          ["spare hardware", "all of it serves", "standby idle"],
          ["on failure", "instant takeover", "gap, then promote"],
          ["shared data", "copies must agree", "one writer"],
          ["typical use", "stateless servers", "primary database"],
        ]}
        highlightRows={{ 1: "accent" }}
        show={s >= 5}
      />
      <Label
        x={500}
        y={560}
        size="sm"
        tone="muted"
        wrap={860}
        show={s >= 5}
        delay={0.4}
      >
        active-active rule: each copy keeps enough spare capacity to absorb a
        failed one
      </Label>
    </>
  );
}

export default defineChapter({
  title: "When one dies",
  steps: [
    {
      caption:
        "**Redundancy**: run two copies so one failure does not stop the service. Same hardware on both sides. The difference is what the second copy does while nothing is broken.",
      duration: 9500,
    },
    {
      caption:
        "**Active-active**: both servers serve live traffic. The load balancer splits requests, so each runs at about **50%**.",
      duration: 8000,
    },
    {
      caption:
        '**Active-passive**: the **primary** serves everything. The **standby** serves nothing; it copies the primary\'s data and listens for its **heartbeat**, a small "I am alive" message sent every second or so.',
      duration: 11000,
    },
    {
      caption:
        "Server 1 dies on the left. Health checks remove it and server 2 takes **100%** right away. That only works because each server kept room for the other's share.",
      duration: 10000,
    },
    {
      caption:
        "The primary dies on the right. Heartbeats stop; after a few are missed, the standby is **promoted** to primary and traffic switches over. This is **failover**, and requests fail during the gap.",
      duration: 12000,
      checkpoint: {
        prompt:
          "In active-passive, the primary just died. What happens to requests in the next few seconds?",
        options: [
          "The standby answers them instantly",
          "They fail until the standby is promoted",
          "The load balancer queues them forever",
        ],
        answer: 1,
        explanation:
          "The standby was not serving. It must first notice the missing heartbeats and be promoted, so there is a short gap.",
      },
    },
    {
      caption:
        "Trade-offs. Active-active uses all hardware and fails over at once, but copies sharing data must agree. Active-passive idles a machine and has a gap, but keeps one writer. Stateless servers: active-active. A primary database: active-passive.",
      duration: 13000,
    },
    {
      caption:
        "The interview answer: active-active serves from every copy and absorbs a failure at once if each keeps spare capacity; active-passive promotes a standby when the heartbeat stops, with a short gap but a single writer.",
      duration: 10000,
    },
  ],
  Scene,
});

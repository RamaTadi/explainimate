'use client';
import { Box, CodeBlock, Dim, Label, NetNode, Place, SceneTitle, Travel, defineChapter, useLessonClock } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   the agent (model) info · the approval gate (app code) accent · the reviewer and database ink
 *   requests in flight warning · approved / ran success · rejected / risky danger
 * Table names and row counts are illustrative.
 */

const AG: [number, number] = [140, 300];
const GATE: [number, number] = [480, 300];
const DB: [number, number] = [850, 300];
const TO_GATE: [number, number][] = [[245, 300], [380, 300]];
const TO_DB: [number, number][] = [[580, 300], [790, 300]];
const BACK: [number, number][] = [[380, 330], [245, 330]];

const CODE = `RISKY = {"delete_rows", "send_email", "make_payment"}

def run_tool(call, tools, ask_human):
    if call["name"] in RISKY and not ask_human(call):
        return "rejected by reviewer"
    return tools[call["name"]](**call["args"])`;

const CARD: Record<number, { call: string; why: string }> = {
  2: { call: 'delete_rows("orders_test")', why: 'reason: old test data' },
  3: { call: 'delete_rows("orders_test")', why: 'reason: old test data' },
  4: { call: 'delete_rows("orders")', why: 'reason: also looks old' },
};

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const final = s === 7;
  const flow = s <= 4;
  const card = CARD[s];

  return (
    <>
      <SceneTitle sub="risky actions wait for a person">Human-in-the-loop</SceneTitle>

      <Dim when={final} to={0.08}>
        <Place show={flow}>
          <Label x={500} y={175} size="sm" tone="muted">
            goal: “clean up old test data”
          </Label>
          <Box x={AG[0]} y={AG[1]} w={210} h={90} label="agent" sub="asks for tools" tone="info" fill="soft" />
          <Box x={GATE[0]} y={GATE[1]} w={200} h={90} label="approval gate" sub="app code" labelSize="sm" tone="accent" fill="soft" glow={s >= 2 && s <= 4} />
          <NetNode kind="db" x={DB[0]} y={DB[1]} size={110} label="database" glow={s === 3} />
          <NetNode kind="user" x={GATE[0]} y={620} size={90} label="reviewer" show={s >= 2} glow={s === 3 || s === 4} />
        </Place>
        <Label x={500} y={450} size="sm" tone="muted" show={s === 0} delay={0.5}>
          reading is harmless; deleting cannot be undone
        </Label>

        {/* 1: read-only calls pass straight through */}
        {s === 1 && (
          <Place key="reads">
            <Travel path={[...TO_GATE, ...TO_DB]} tone="warning" label="count_rows" w={150} duration={1.6} absorb />
            <Label x={DB[0]} y={420} size="sm" tone="success" delay={1.6}>
              orders_test: 1,200 rows
            </Label>
          </Place>
        )}
        <Place show={s >= 1 && s <= 4}>
          <Box x={165} y={600} w={290} h={120} tone="ink" fill="surface" />
          <Label x={165} y={572} size="sm" tone="success">
            read, count → run
          </Label>
          <Label x={165} y={628} size="sm" tone="danger">
            delete, send, pay → ask
          </Label>
        </Place>

        {/* 2–4: a risky call pauses for the reviewer */}
        {s >= 2 && s <= 4 && <Travel key={`req${s === 4 ? 'b' : 'a'}`} path={TO_GATE} tone="warning" label="delete_rows" w={150} duration={0.9} absorb />}
        {card && (
          <Place key={card.call} delay={s === 3 ? 0 : 0.9}>
            <Box x={GATE[0]} y={460} w={420} h={100} tone={s === 4 ? 'danger' : 'warning'} fill="surface" />
            <Label x={GATE[0]} y={442} size="sm" mono>
              {card.call}
            </Label>
            <Label x={GATE[0]} y={480} size="sm" tone="muted">
              {card.why}
            </Label>
          </Place>
        )}
        <Label x={DB[0]} y={460} size="sm" tone="warning" wrap={230} show={s === 2} delay={1.4}>
          loop paused: waiting for a person
        </Label>
        {s === 3 && <Travel key="approved" path={TO_DB} tone="success" label="approved" w={130} delay={0.4} duration={1} absorb />}
        <Label x={DB[0]} y={420} size="sm" tone="success" show={s === 3} delay={1.5}>
          1,200 test rows deleted
        </Label>
        {s === 4 && <Travel key="rejected" path={BACK} tone="danger" label="rejected" w={120} delay={0.9} duration={1} absorb />}
        <Label x={DB[0]} y={470} size="sm" tone="danger" wrap={280} show={s === 4} delay={1.6}>
          “orders” is real customer data: rejected, nothing deleted
        </Label>

        {/* 5: the gate is code */}
        <Place show={s === 5}>
          <CodeBlock code={CODE} x={40} y={170} w={920} lineH={44} highlight={[4, 5]} title="the gate lives where tools run" />
          <Box x={270} y={600} w={420} h={110} tone="danger" fill="soft" delay={0.8} />
          <Label x={270} y={600} size="sm" wrap={380} delay={0.8}>
            prompt: “always ask before deleting” can be ignored or overridden
          </Label>
          <Box x={730} y={600} w={420} h={110} tone="success" fill="soft" delay={1.3} />
          <Label x={730} y={600} size="sm" wrap={380} delay={1.3}>
            an if in the code cannot be talked out of it
          </Label>
        </Place>

        {/* 6: how much to gate */}
        <Place show={s === 6}>
          {[
            { t: 'gate nothing', d: 'one wrong call deletes real data', tone: 'danger' as const },
            { t: 'gate everything', d: 'people click approve without reading', tone: 'danger' as const },
            { t: 'gate risky actions only', d: 'irreversible, costly or seen by others', tone: 'success' as const },
          ].map((r, i) => (
            <Place key={r.t} delay={0.2 + i * 0.6}>
              <Box x={500} y={250 + i * 130} w={860} h={100} tone={r.tone} fill={i === 2 ? 'soft' : 'surface'} glow={i === 2} glowTone="success" />
              <Label x={110} y={250 + i * 130} anchor="start" size="sm" weight={650} tone={r.tone}>
                {r.t}
              </Label>
              <Label x={460} y={250 + i * 130} anchor="start" size="sm">
                {r.d}
              </Label>
            </Place>
          ))}
          <Label x={500} y={650} size="sm" tone="muted" wrap={860} delay={2.2}>
            and least privilege: no tool at all for what the agent never needs
          </Label>
        </Place>
      </Dim>

      <Place show={final} delay={0.3}>
        <Box x={500} y={430} w={880} h={260} tone="ink" fill="surface" />
        <Label x={90} y={345} anchor="start" size="sm" weight={650}>
          Human-in-the-loop
        </Label>
        <Label x={90} y={400} anchor="start" size="sm" tone="accent">
          risky tool call → the loop pauses for a person
        </Label>
        <Label x={90} y={450} anchor="start" size="sm" tone="danger">
          reject → “rejected” goes back to the model
        </Label>
        <Label x={90} y={500} anchor="start" size="sm" tone="success">
          gate in code; only irreversible, costly, external actions
        </Label>
      </Place>
    </>
  );
}

export default defineChapter({
  title: 'Pause, ask, then act',
  steps: [
    { caption: 'An agent is asked to “clean up old test data” in a database. Some of its actions are harmless, like reading. Others, like deleting, **cannot be undone**.', duration: 9500 },
    { caption: 'A **policy** in the app decides what runs freely. Reading and counting rows are safe, so `count_rows` passes the gate and runs at once.', duration: 9500 },
    { caption: 'Now the agent asks for `delete_rows("orders_test")`. Deleting is on the “ask” list, so the **approval gate** pauses the loop and shows a reviewer the exact call and the agent’s reason.', duration: 11500 },
    { caption: 'The reviewer checks it: those really are test rows. **Approve**: the call goes through and the rows are deleted. Only now does the loop continue.', duration: 9500 },
    {
      caption: 'Next the agent asks to delete rows from `orders`, the real customer orders. The reviewer **rejects** it. “Rejected by reviewer” goes back to the model as the tool result, so it changes its plan.',
      checkpoint: {
        prompt: 'The agent now asks for delete_rows("orders"), the real customer orders. What should happen?',
        options: ['It runs: the agent was already approved once', 'The gate pauses again; the reviewer rejects it and the model is told', 'The agent stops forever'],
        answer: 1,
        explanation: 'Each risky call is checked on its own. A rejection becomes the tool result, so the model learns the action was refused and can try something else.',
      },
      duration: 12500,
    },
    { caption: 'Where does the gate live? In the **app code that runs tools**, not in the prompt. A prompt rule can be ignored, or overridden by **prompt injection**: instructions hidden in text the agent reads.', duration: 12000 },
    { caption: 'How much to gate? Too little, and one wrong call deletes real data. Too much, and people approve without reading. Gate only **irreversible, costly or external** actions, and give the agent no tools it does not need.', duration: 12500 },
    { caption: 'Interview answer: risky tool calls pass an approval gate in code; the loop pauses, a person sees the exact action and approves or rejects, and a rejection goes back to the model. Gate only what is costly or hard to undo.', duration: 11500 },
  ],
  Scene,
});

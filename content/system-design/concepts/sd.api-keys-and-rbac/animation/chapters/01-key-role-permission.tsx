'use client';
import { Arrow, Box, Label, NetNode, SceneTitle, Table, Travel, defineChapter, useLessonClock } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   callers (programs holding keys) info · roles warning · permissions muted
 *   request in flight accent · allowed success · denied danger
 */

type Tn = 'info' | 'warning' | 'muted' | 'success' | 'danger' | 'faint';

const CX = 170;
const RX = 500;
const PX = 830;
const ROW = (i: number) => 300 + i * 120;

const CALLERS = ['report-bot', 'partner', 'admin-tool', 'dashboard'];
const ROLES = ['viewer', 'editor', 'admin'];
const PERMS = ['orders:read', 'orders:write', 'orders:delete'];
const C2R: [number, number][] = [[0, 0], [1, 1], [2, 2]];
const R2P: [number, number][] = [[0, 0], [1, 0], [1, 1], [2, 0], [2, 1], [2, 2]];

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const graph = s >= 1 && s <= 4;
  const read = s === 2;
  const del = s === 3;
  const added = s === 4;

  const callerTone = (i: number): Tn => ((read || del) && i === 0 ? 'info' : read || del ? 'faint' : 'info');
  const c2rTone = (ci: number): Tn => ((read || del) && ci === 0 ? 'warning' : 'faint');
  const r2pTone = (r: number, p: number): Tn => (read && r === 0 && p === 0 ? 'success' : 'faint');
  const permTone = (p: number): Tn => (read && p === 0 ? 'success' : del && p === 2 ? 'danger' : 'muted');

  return (
    <>
      <SceneTitle sub="who is calling, and what may that role do?">API keys and role-based access</SceneTitle>

      {/* step 0: an API key identifies the program */}
      <NetNode kind="function" x={150} y={330} size={100} label="report-bot" sub="a script" tone="info" show={s === 0} />
      <NetNode kind="server" x={520} y={330} size={100} label="API server" tone="ink" show={s === 0} />
      {s === 0 && <Travel key="k" path={[[205, 300], [465, 300]]} label="X-API-Key: sk_live_9f2c…" size="xs" tone="accent" absorb delay={0.5} duration={1.4} />}
      <Table x={480} y={480} columns={['hash of key', 'caller']} colW={[220, 240]} rowH={50} rows={[['3b7e…', 'report-bot'], ['c41a…', 'partner']]} highlightRows={{ 0: 'info' }} show={s === 0} delay={2} />
      <Label x={250} y={560} size="sm" tone="muted" wrap={380} show={s === 0} delay={2.6}>
        Store only a hash, like a password. Rotate it if it leaks.
      </Label>

      {/* the role graph */}
      <Label x={CX} y={220} size="sm" tone="info" weight={650} show={graph}>callers (keys)</Label>
      <Label x={RX} y={220} size="sm" tone="warning" weight={650} show={graph}>roles</Label>
      <Label x={PX} y={220} size="sm" tone="muted" weight={650} show={graph}>permissions</Label>

      {CALLERS.map((n, i) => (
        <Box key={n} x={CX} y={i === 3 ? 640 : ROW(i)} w={210} h={56} label={n} mono labelSize="sm" tone={i === 3 ? 'info' : callerTone(i)} fill="soft" glow={i === 3} glowTone="info" show={graph && (i < 3 || added)} />
      ))}
      {ROLES.map((n, i) => (
        <Box key={n} x={RX} y={ROW(i)} w={170} h={56} label={n} labelSize="sm" tone={(read || del) && i !== 0 ? 'faint' : 'warning'} fill="soft" show={graph} delay={0.4} />
      ))}
      {PERMS.map((n, i) => (
        <Box key={n} x={PX} y={ROW(i)} w={230} h={56} label={n} mono labelSize="sm" tone={permTone(i)} fill={del && i === 2 ? 'none' : 'soft'} dashed={del && i === 2} show={graph} delay={0.8} />
      ))}
      {C2R.map(([ci, ri]) => (
        <Arrow key={`c${ci}`} from={[CX + 105, ROW(ci)]} to={[RX - 85, ROW(ri)]} tone={read || del ? c2rTone(ci) : 'faint'} width="hair" show={graph} delay={0.6} />
      ))}
      <Arrow from={[CX + 105, 640]} to={[RX - 85, ROW(0) + 14]} tone="info" show={added} delay={0.6} />
      {R2P.map(([ri, pi]) => (
        <Arrow key={`r${ri}${pi}`} from={[RX + 85, ROW(ri)]} to={[PX - 115, ROW(pi)]} tone={r2pTone(ri, pi)} width="hair" show={graph} delay={1} />
      ))}

      {/* step 2: an allowed request */}
      {read && <Travel key="get" path={[[CX, ROW(0) - 50], [RX, ROW(0) - 50], [PX, ROW(0) - 50]]} label="GET /orders" size="xs" tone="accent" absorb delay={0.5} duration={2} />}
      <Label x={PX} y={ROW(0) + 52} size="sm" tone="success" weight={650} show={read} delay={2.6}>
        viewer has it → 200 OK
      </Label>

      {/* step 3: a denied request */}
      {del && <Travel key="del" path={[[CX, ROW(0) - 50], [RX, ROW(0) - 50]]} label="DELETE /orders/5" size="xs" tone="accent" absorb delay={0.5} duration={1.3} />}
      <Label x={PX} y={ROW(2) + 52} size="sm" tone="danger" weight={650} show={del} delay={2.2}>
        viewer lacks it → 403
      </Label>

      {/* step 4: adding a caller is one arrow */}
      <Label x={660} y={660} size="sm" tone="muted" wrap={560} show={added} delay={1.2}>
        new caller: pick a role, the smallest that does the job
      </Label>

      {/* step 5: API key vs login token */}
      <Table
        x={60}
        y={180}
        columns={['', 'API key', 'login token (e.g. JWT)']}
        colW={[220, 300, 360]}
        rowH={66}
        rows={[
          ['identifies', 'a program', 'a person, after login'],
          ['lives', 'until rotated', 'minutes to hours'],
          ['typical use', 'server to server', 'a user session'],
        ]}
        highlightCols={{ 1: 'info' }}
        show={s >= 5}
      />
      <Label x={500} y={500} size="sm" tone="muted" wrap={860} show={s >= 5} delay={0.6}>
        Both prove who is calling. Roles decide what they may do.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Key, role, permission',
  steps: [
    {
      caption: 'A script called report-bot calls an API. With each request it sends an **API key**: a long random secret issued to that program. The server looks up the key\'s hash and learns who is calling. That is authentication.',
      duration: 12500,
    },
    {
      caption: 'What may report-bot do? **RBAC**, role-based access control, puts a layer in between: each caller has a **role**, and each role has a set of **permissions**.',
      duration: 10000,
    },
    {
      caption: 'report-bot sends `GET /orders`, which needs `orders:read`. Its role is viewer, viewer includes `orders:read`, so the request is allowed.',
      duration: 9500,
    },
    {
      caption: 'Now report-bot sends `DELETE /orders/5`, which needs `orders:delete`. Viewer does not include it, so the server answers **403 Forbidden**. The key is valid; the role is not enough.',
      duration: 11000,
      checkpoint: {
        prompt: 'report-bot has a valid key and the viewer role. It sends DELETE /orders/5. What happens?',
        options: ['Allowed: the key is valid', 'Refused with 403: viewer lacks orders:delete', 'Refused with 401: the key is wrong'],
        answer: 1,
        explanation: 'The key proves who is calling, so authentication passes. The role check is authorization, and viewer has no delete permission.',
      },
    },
    {
      caption: 'A new dashboard needs read access. Give it the viewer role: one arrow, no new permission list. Changing a role updates every caller that has it. Give each key the **least privilege** it needs, so a leaked key can do little.',
      duration: 12500,
    },
    {
      caption: 'API key vs login token: a key identifies a program and lives until rotated; a login token such as a JWT identifies a person after login and expires soon. The interview line: the key says who is calling, RBAC maps callers to roles to permissions, and every request is checked.',
      duration: 15000,
    },
  ],
  Scene,
});

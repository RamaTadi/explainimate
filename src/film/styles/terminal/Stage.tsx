'use client';
import type { StageProps } from '../../types';
import { BEATS, type Beat, type Watch } from './beats';
import { Closing, Opening } from './fullscreen';
import { Box, C, CodeLine, SANS, T, clamp, flash, io, lin, mix, out } from './lib';
import { SCENES } from './scenes';

const FS = 20.5, LH = 27.2;
const ED = { x: 14, y: 58, w: 498, h: 428 };
const CON = { x: 14, y: 498, w: 498, h: 132 };
const MEM = { x: 526, y: 58, w: 740, h: 572 };

/** Visible character count per line, plus where the typing cursor sits. */
function typed(b: Beat, t: number) {
  const n = b.code.map(() => 0);
  let line = 0, busy = false;
  for (const s of b.typing) {
    if (t < s.from) break;
    const total = b.code.slice(s.a - 1, s.b).reduce((k, l) => k + l.length + 1, 0);
    let left = Math.floor(lin(t, s.from, s.to) * total);
    busy = t < s.to;
    for (let i = s.a - 1; i < s.b && left > 0; i++) {
      const len = b.code[i]?.length ?? 0;
      n[i] = Math.min(len, left);
      line = i;
      left -= len + 1;
    }
  }
  return { n, line, busy };
}

function status(b: Beat, t: number) {
  const done = b.steps.filter((s) => s.at <= t);
  const step = done[done.length - 1];
  const prev = done[done.length - 2];
  let watch: Watch = [];
  const changed: Record<string, number> = {};
  for (const s of done) {
    if (!s.watch) continue;
    for (const [k, v] of s.watch) if (watch.find((w) => w[0] === k)?.[1] !== v) changed[k] = s.at;
    watch = s.watch;
  }
  let log = done.flatMap((s) => (s.out !== undefined ? [{ s: s.out, at: s.at, in: false }] : s.in !== undefined ? [{ s: s.in, at: s.at, in: true }] : []));
  if (b.id === 'graph') log = log.slice(-1);
  return { step, prev, watch, changed, log };
}

function Pane({ x, y, w, h, title, col, glow = 0, right }: { x: number; y: number; w: number; h: number; title: string; col: string; glow?: number; right?: string }) {
  return <g>
    {glow > 0.02 && <rect x={x - 4} y={y - 4} width={w + 8} height={h + 8} rx={16} fill="none" stroke={col} strokeWidth={6} opacity={0.22 * glow} />}
    <rect x={x} y={y} width={w} height={h} rx={12} fill="url(#trm-pane)" stroke={C.line} strokeWidth={1.5} />
    {glow > 0.02 && <rect x={x} y={y} width={w} height={h} rx={12} fill="none" stroke={col} strokeWidth={2} opacity={0.7 * glow} />}
    <circle cx={x + 20} cy={y + 20} r={5} fill={col} />
    <T x={x + 36} y={y + 20} s={18} c={C.dim} a="start" w={600}>{title}</T>
    {right && <T x={x + w - 18} y={y + 20} s={18} c={C.dim} a="end">{right}</T>}
  </g>;
}

export function Stage({ t, width, height, reducedMotion }: StageProps) {
  const small = width < 620;
  // Panes slide in after the opening and away before the closing chart.
  const slide = (1 - io(t, 14.1, 0.8)) + io(t, 169.1, 0.6);
  const showIde = t > 14 && t < 169.75;
  const beat = BEATS.find((b) => t < b.to - 0.32) ?? BEATS[BEATS.length - 1]!;
  const last = beat === BEATS[BEATS.length - 1];
  // Content swaps in the last third of a second before each chapter, so chapter links open on a settled scene.
  const k = clamp((t - (beat.from - 0.32)) / 0.32) * (last ? 1 : 1 - clamp((t - (beat.to - 0.55)) / 0.23));
  const st = status(beat, t);
  const ty = typed(beat, t);
  const Scene = SCENES[beat.id]!;
  const running = st.step && !ty.busy ? st.step : undefined;
  const recent = st.step ? flash(t, st.step.at, 0.7) : 0;
  const caps = beat.captions;
  let ci = 0;
  caps.forEach((c, i) => { if (c.at <= t) ci = i; });
  const cap = caps[ci];
  const capNext = caps[ci + 1]?.at ?? 999;
  const capO = cap ? out(t, cap.at, 0.3) * (1 - lin(t, capNext - 0.18, capNext)) * (last ? 1 - lin(t, 169, 169.4) : 1) : 0;
  const amb = reducedMotion ? 0 : 1;
  const lineY = (l: number) => ED.y + 54 + (l - 1) * LH;
  const hlLine = running && running.line > 0 ? mix(st.prev && st.prev.line > 0 ? st.prev.line : running.line, running.line, out(t, running.at, 0.18)) : 0;
  const stripLine = ty.busy || !running?.line ? ty.line + 1 : running.line;
  const ideO = clamp(1 - slide);

  return (
    <div style={{ position: 'absolute', inset: 0, width, height, background: C.bg, overflow: 'hidden' }}>
      <style>{`@keyframes trm-b{0%,55%{opacity:1}56%,100%{opacity:.12}}.trm-blink{animation:${reducedMotion ? 'none' : 'trm-b 1.05s linear infinite'}}`}</style>
      <svg viewBox="0 0 1280 720" width={width} height={height} style={{ display: 'block' }} role="img" aria-label={cap && showIde ? cap.text : 'DSA, the big picture'}>
        <defs>
          <radialGradient id="trm-bg" cx="0.62" cy="0.35" r="0.8"><stop offset="0" stopColor="#12241e" /><stop offset="0.6" stopColor="#0a1310" /><stop offset="1" stopColor="#060a09" /></radialGradient>
          <linearGradient id="trm-pane" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#111d19" /><stop offset="1" stopColor="#0b1411" /></linearGradient>
          <linearGradient id="trm-beam" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={C.amber} stopOpacity="0.34" /><stop offset="1" stopColor={C.amber} stopOpacity="0.05" /></linearGradient>
          <linearGradient id="trm-beam2" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={C.violet} stopOpacity="0.3" /><stop offset="1" stopColor={C.violet} stopOpacity="0.05" /></linearGradient>
          <linearGradient id="trm-sweep" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={C.teal} stopOpacity="0" /><stop offset="1" stopColor={C.teal} stopOpacity="0.05" /></linearGradient>
          <clipPath id="trm-clip"><rect x={36} y={0} width={680} height={400} /></clipPath>
          <clipPath id="trm-mem"><rect x={MEM.x} y={MEM.y} width={MEM.w} height={MEM.h} rx={12} /></clipPath>
        </defs>
        <rect width={1280} height={720} fill="url(#trm-bg)" />
        <Backdrop t={amb ? t : 0} o={showIde ? clamp(slide) * (t > 100 ? 0.35 : 1) : t > 100 ? 0.35 : 1} />
        <Opening t={t} />
        <Closing t={t} />

        {showIde && !small && <g opacity={ideO}>
          {/* tab bar: one file per chapter */}
          <g transform={`translate(0 ${-60 * slide})`}>
            {[C.coral, C.amber, C.mint].map((c, i) => <circle key={i} cx={28 + i * 22} cy={29} r={7} fill={c} opacity={0.85} />)}
            {BEATS.map((b, i) => {
              const on = b === beat, x = 104 + i * 146;
              return <g key={b.id} opacity={on ? 1 : b.from < t ? 0.75 : 0.45}>
                <rect x={x} y={10} width={138} height={38} rx={9} fill={on ? C.paneHi : 'transparent'} stroke={on ? C.amber : 'transparent'} strokeWidth={1.5} strokeOpacity={0.6} />
                <T x={x + 69} y={29} s={19} c={on ? C.amber : C.dim} w={on ? 700 : 500}>{b.file}</T>
                {on && <rect x={x + 10} y={45} width={118 * lin(t, b.from, b.to)} height={3} rx={1.5} fill={C.amber} />}
              </g>;
            })}
            <T x={1262} y={29} s={18} a="end" c={ty.busy ? C.blue : C.mint} w={600}>{ty.busy ? 'typing' : 'running'}</T>
          </g>

          {/* editor */}
          <g transform={`translate(${-560 * slide} 0)`}>
            <Pane {...ED} title="editor" col={C.amber} right={`Ln ${stripLine}`} glow={ty.busy ? 0.35 : 0} />
            <g opacity={k}>
              {hlLine > 0 && <g>
                <rect x={ED.x + 2} y={lineY(hlLine) - LH / 2} width={ED.w - 4} height={LH} fill={C.amber} opacity={0.13 + 0.16 * recent} />
                <rect x={ED.x + 2} y={lineY(hlLine) - LH / 2} width={4} height={LH} fill={C.amber} />
              </g>}
              {beat.code.map((l, i) => <g key={beat.id + i}>
                <T x={ED.x + 40} y={lineY(i + 1)} s={17} a="end" c={Math.round(hlLine) === i + 1 ? C.amber : C.faint}>{i + 1}</T>
                {(ty.n[i] ?? 0) > 0 && <CodeLine text={l} n={ty.n[i] ?? 0} x={ED.x + 52} y={lineY(i + 1)} s={FS} />}
              </g>)}
              <rect className={ty.busy ? undefined : 'trm-blink'} x={ED.x + 53 + (ty.n[ty.line] ?? 0) * FS * 0.602} y={lineY(ty.line + 1) - 12} width={10} height={24} fill={C.amber} opacity={0.9} />
            </g>
          </g>

          {/* console */}
          <g transform={`translate(0 ${260 * slide})`}>
            <Pane {...CON} title="console" col={C.mint} glow={st.log.length ? flash(t, st.log[st.log.length - 1]!.at, 0.8) : 0} />
            <g opacity={k}>
              {(() => {
                const vis = st.log.slice(-3);
                return <>
                  {vis.map((l, i) => {
                    const y = CON.y + 50 + i * 27;
                    const n = l.in ? Math.floor(lin(t, l.at - 0.05, l.at + 0.7) * l.s.length) : l.s.length;
                    return <g key={l.at}><T x={CON.x + 20} y={y} s={20} a="start" c={l.in ? C.mint : C.faint}>{l.in ? '>>>' : ' ▸'}</T><T x={CON.x + 66} y={y} s={21} a="start" c={l.in ? C.text : C.mint} w={600} o={out(t, l.at, 0.25)}>{l.s.slice(0, n)}</T></g>;
                  })}
                  {vis.length < 3 && <rect className="trm-blink" x={CON.x + 22} y={CON.y + 40 + vis.length * 27} width={10} height={21} fill={C.mint} />}
                </>;
              })()}
            </g>
          </g>

          {/* memory inspector */}
          <g transform={`translate(${800 * slide} 0)`}>
            <Pane {...MEM} title="memory inspector" col={C.teal} right={beat.view} glow={recent * 0.8} />
            <g clipPath="url(#trm-mem)"><g opacity={k} transform={`translate(${MEM.x} ${MEM.y + 50 + (1 - k) * 10}) scale(${MEM.w / 752})`}><Scene t={t} /></g></g>
            <path d={`M${MEM.x + 16} ${MEM.y + 466}h${MEM.w - 32}`} stroke={C.line} strokeWidth={1.5} />
            <T x={MEM.x + 24} y={MEM.y + 486} s={17} c={C.dim} a="start" w={600}>watch</T>
            <g opacity={k}><WatchRow watch={st.watch} changed={st.changed} t={t} x={MEM.x + 18} y={MEM.y + 501} w={MEM.w - 36} /></g>
          </g>

          {/* a spark jumps from the running line into memory */}
          {running && running.line > 0 && recent > 0.05 && slide < 0.05 && <g opacity={k * recent}>
            <path d={`M${ED.x + ED.w - 4} ${lineY(running.line)}H${MEM.x + 2}`} stroke={C.amber} strokeWidth={3} />
            <circle cx={mix(ED.x + ED.w - 10, MEM.x + 4, out(t, running.at, 0.35))} cy={lineY(running.line)} r={6} fill="#fff" />
          </g>}

          <g opacity={1 - slide}><Caption text={cap?.text ?? ''} o={capO} y={676} s={36} n={(t - (cap?.at ?? 0)) * 60} /></g>
        </g>}

        {/* phones: the memory view fills the screen, with the running line and variables kept large */}
        {showIde && small && <g opacity={ideO}>
          <rect x={10} y={8} width={1260} height={60} rx={14} fill={C.pane} stroke={C.line} strokeWidth={2} />
          <g opacity={k}>
            <T x={34} y={38} s={34} c={C.amber} a="start" w={700}>{'›'}</T>
            {st.step?.in ? <CodeLine text={st.step.in} n={Math.floor(lin(t, st.step.at, st.step.at + 0.7) * st.step.in.length)} x={66} y={38} s={36} /> : <CodeLine text={(beat.code[stripLine - 1] ?? '').trim()} n={Math.max(0, (ty.n[stripLine - 1] ?? 0) - ((beat.code[stripLine - 1] ?? '').length - (beat.code[stripLine - 1] ?? '').trimStart().length))} x={66} y={38} s={36} />}
            <T x={1248} y={38} s={30} c={C.dim} a="end">{beat.file}</T>
          </g>
          <g opacity={k} transform="translate(8 88) scale(1.29)"><Scene t={t} /></g>
          <g opacity={k}>
            {st.watch.slice(-3).map(([n, v], i) => <Box key={n} x={1002} y={90 + i * 128} w={264} h={116} r={14} fill={C.pane} lit={flash(t, st.changed[n] ?? -9)} litC={C.amber}>
              <T x={0} y={-28} s={31} c={C.dim}>{n}</T><T x={0} y={20} s={v.length > 8 ? 36 : 44} c={C.amber} w={700}>{v || '–'}</T>
            </Box>)}
            {st.log.filter((l) => !l.in).slice(-1).map((l) => <Box key={l.at} x={1002} y={474} w={264} h={116} r={14} fill={C.pane} lit={flash(t, l.at)} litC={C.mint}>
              <T x={0} y={-28} s={31} c={C.dim}>prints</T><T x={0} y={20} s={Math.min(42, 236 / (l.s.length * 0.6))} c={C.mint} w={700}>{l.s}</T>
            </Box>)}
          </g>
          <Caption text={cap?.text ?? ''} o={capO} y={664} s={47} n={(t - (cap?.at ?? 0)) * 60} />
        </g>}

        {amb > 0 && <rect x={0} y={((t * 90) % 1000) - 200} width={1280} height={180} fill="url(#trm-sweep)" />}
      </svg>
      <div aria-hidden style={{ position: 'absolute', inset: 0, pointerEvents: 'none', background: 'repeating-linear-gradient(0deg, rgb(0 0 0 / 0.08) 0 1px, transparent 1px 3px)', boxShadow: `inset 0 0 ${Math.round(width * 0.06)}px rgb(0 0 0 / 0.32)` }} />
    </div>
  );
}

function WatchRow({ watch, changed, t, x, y, w }: { watch: Watch; changed: Record<string, number>; t: number; x: number; y: number; w: number }) {
  const cw = (w - 30) / 4;
  return <g>{watch.length === 0
    ? <T x={x + 8} y={y + 30} s={22} c={C.faint} a="start">waiting for the first line to run</T>
    : watch.map(([n, v], i) => <Box key={n} x={x + i * (cw + 10)} y={y} w={cw} h={60} r={10} fill={C.pane} lit={flash(t, changed[n] ?? -9)} litC={C.amber}>
      <T x={-cw / 2 + 12} y={-14} s={18} c={C.dim} a="start">{n}</T><T x={-cw / 2 + 12} y={12} s={27} c={C.amber} w={700} a="start">{v || '–'}</T>
    </Box>)}</g>;
}

function Caption({ text, o, y, s, n }: { text: string; o: number; y: number; s: number; n: number }) {
  return <g opacity={o}><text x={640} y={y + s * 0.35} fontSize={s} textAnchor="middle" fontFamily={SANS} fontWeight={600}>
    <tspan fill={C.text}>{text.slice(0, Math.max(0, Math.floor(n)))}</tspan><tspan fill="transparent">{text.slice(Math.max(0, Math.floor(n)))}</tspan>
  </text></g>;
}

/** Faint wall of memory bytes behind everything, with values that twinkle. */
function Backdrop({ t, o }: { t: number; o: number }) {
  return o <= 0.01 ? null : <g opacity={o}>{Array.from({ length: 9 }, (_, r) => Array.from({ length: 13 }, (_, c) => {
    const i = r * 13 + c;
    if (c > 1 && c < 11) return null;
    const tw = Math.max(0, Math.sin(t * 0.9 + i * 1.7)) ** 6;
    const v = ((i * 73 + 41 * Math.floor(t * 0.143 + i * 0.27)) % 256).toString(16).padStart(2, '0');
    return <T key={i} x={40 + c * 100} y={44 + r * 80} s={24} c={tw > 0.3 ? C.teal : '#1f332b'} o={0.5 + tw * 0.25}>{v}</T>;
  }))}</g>;
}

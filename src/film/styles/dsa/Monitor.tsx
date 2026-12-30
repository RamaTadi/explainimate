import type { CSSProperties, ReactNode } from 'react';
import { C, cardOn, clamp, outCubic, seg } from './ease';
import type { Program, Watch } from './segment';

/* The little clay-framed monitor: code types itself, a marker swipe follows the running line, variables and output react. */

const MONO = "ui-monospace, 'SF Mono', Menlo, Consolas, monospace";
const D = { frame: '#6b4437', frameHi: '#8a5c4a', screen: '#2a1b18', line: '#49322b', text: '#fbeed3', dim: '#bfa593', faint: '#8f7566', ochre: '#f2b552', sage: '#bcd48c', teal: '#84cfc6', rust: '#f59a78', plum: '#d9a5cf' };

export const CARD = { x: 26, y: 58, w: 470, h: 584 };
const FS = 18.4, LH = 25, TOP = 64;
/** Vertical middle of code line `n` in stage units. */
const lineMid = (n: number) => CARD.y + TOP + (n - 0.5) * LH;

const RE = /(#.*$)|(f?"[^"]*"?|'[^']*'?)|\b(def|class|for|while|if|in|return|not|from|import|global|try|except|else|elif|and|or|is|break|continue|with|as|lambda|yield|pass|raise|nonlocal|assert)\b|\b(None|True|False|self)\b|\b(\d+)\b|([A-Za-z_]\w*)(?=\()|(\s+|[A-Za-z_]\w*|.)/g;
const TOK = [D.faint, D.sage, D.rust, D.plum, D.ochre, D.teal, D.text];
/** The first `n` characters of a line, syntax coloured. */
function code(line: string, n = Infinity): ReactNode[] {
  let left = n;
  return [...line.matchAll(RE)].map((m, i) => {
    if (left <= 0) return null;
    let g = 1;
    while (g < 7 && m[g] === undefined) g++;
    const s = m[0].slice(0, left);
    left -= m[0].length;
    return <span key={i} style={{ color: TOK[g - 1] }}>{s}</span>;
  });
}

/** Characters visible per line, and where the typing caret is. */
function typed(p: Program, t: number) {
  const n = p.code.map(() => 0);
  let line = 0, busy = false;
  for (const s of p.typing) {
    if (t < s.from) break;
    const total = p.code.slice(s.a - 1, s.b).reduce((k, l) => k + l.length + 1, 0);
    let left = Math.floor(seg(t, s.from, s.to) * total);
    busy = t < s.to;
    for (let i = s.a - 1; i < s.b && left > 0; i++) {
      n[i] = Math.min(p.code[i]!.length, left);
      line = i;
      left -= p.code[i]!.length + 1;
    }
  }
  return { n, line, busy };
}

const BLANK: Program = { from: 0, to: 0, file: '', code: [], typing: [], steps: [] };
/** Everything the monitor needs to know about time t. */
export function readout(t: number, programs: Program[]) {
  const last = programs[programs.length - 1] ?? BLANK;
  const p = programs.find((q) => t < q.to - 0.32) ?? last;
  const fade = (p !== programs[0] ? seg(t, p.from - 0.32, p.from - 0.05) : 1) * (p === last ? 1 : 1 - seg(t, p.to - 0.55, p.to - 0.34));
  const done = p.steps.filter((s) => s.at <= t);
  const step = done[done.length - 1];
  const ty = typed(p, t);
  let watch: Watch = [];
  const changed: Record<string, number> = {};
  for (const s of done) {
    if (!s.watch) continue;
    for (const [k, v] of s.watch) if (watch.find((w) => w[0] === k)?.[1] !== v) changed[k] = s.at;
    watch = s.watch;
  }
  const log = done.flatMap((s) => [...(s.in !== undefined ? [{ s: s.in, at: s.at, in: true }] : []), ...(s.out !== undefined ? [{ s: s.out, at: s.at + (s.in ? 0.6 : 0), in: false }] : [])]).filter((l) => l.at <= t)
    // print(..., end=" ") keeps adding to one line, so only its newest state is shown
    .filter((l, i, all) => l.in || !all[i + 1]?.s.startsWith(`${l.s} `));
  return { p, fade, step, ty, watch, changed, log, running: step && !ty.busy ? step : undefined };
}

/** Where the thread to the 3D scene leaves the monitor, in stage units. */
export function threadFrom(t: number, programs: Program[]): { x: number; y: number } | null {
  const { running } = readout(t, programs);
  if (!running || cardOn(t) < 1) return null;
  return { x: CARD.x + CARD.w - 14, y: running.line ? lineMid(running.line) : CARD.y + TOP + 14 * LH + 48 };
}

/** Uneven marker swipe behind a line. */
const swipe = (w: number, h: number, seed: number) => {
  const j = (k: number) => Math.sin(seed * 3.1 + k * 1.7) * 1.8;
  return `M${3 + j(1)} ${2 + j(2)} Q${w * 0.4} ${-1 + j(3)} ${w - 6} ${2 + j(4)} L${w} ${h * 0.5} L${w - 4 + j(5)} ${h - 2 + j(6)} Q${w * 0.55} ${h + 1 + j(7)} ${2 + j(8)} ${h - 1} Z`;
};

const abs = (s: CSSProperties): CSSProperties => ({ position: 'absolute', ...s });

export function Monitor({ t, programs }: { t: number; programs: Program[] }) {
  const on = programs.length ? cardOn(t) : 0;
  if (on <= 0) return null;
  const { p, fade, ty, watch, changed, log, running } = readout(t, programs);
  const w = CARD.w - 24;
  const pulse = running ? 1 - seg(t, running.at, running.at + 0.7) : 0;
  const shown = log.slice(-2);
  return (
    <div style={abs({ left: CARD.x, top: CARD.y, width: CARD.w, height: CARD.h, transform: `translateX(${(1 - on) * -(CARD.w + 80)}px) rotate(${(1 - on) * -8}deg)`, fontFamily: MONO })}>
      <div style={abs({ left: CARD.w / 2 - 84, top: CARD.h - 10, width: 168, height: 46, background: `linear-gradient(${D.frame}, #54342a)`, clipPath: 'polygon(20% 0, 80% 0, 100% 100%, 0 100%)', borderRadius: 10 })} />
      <div style={abs({ inset: 0, borderRadius: 30, background: `linear-gradient(150deg, ${D.frameHi}, ${D.frame} 45%, #573629)`, border: `3px solid ${C.ink}`, boxShadow: '0 26px 44px rgba(59,24,12,0.45), inset 0 3px 0 rgba(255,225,190,0.28)' })} />
      <div style={abs({ left: 12, top: 12, width: w, height: CARD.h - 24, borderRadius: 20, background: `radial-gradient(ellipse at 40% 20%, #38251f, ${D.screen} 75%)`, boxShadow: 'inset 0 3px 14px rgba(0,0,0,0.55)', overflow: 'hidden', color: D.text })}>
        {[C.rust, C.ochre, C.sage].map((c, i) => <i key={c} style={abs({ left: 18 + i * 21, top: 15, width: 13, height: 13, borderRadius: '52% 48% 50% 50%', background: c })} />)}
        <div style={abs({ left: 92, top: 9, fontSize: 18, fontWeight: 700, color: D.ochre, opacity: fade })}>{p.file}</div>
        <div style={abs({ right: 18, top: 10, fontSize: 16, fontWeight: 600, color: ty.busy ? D.teal : D.sage })}>{ty.busy ? 'typing' : running ? 'running' : ''}</div>
        <div style={abs({ left: 0, right: 0, top: 42, height: 2, background: D.line })} />
        <div style={{ opacity: fade }}>
          {running && running.line > 0 && (
            <svg width={w} height={LH} style={abs({ left: 0, top: TOP - 12 + (running.line - 1) * LH, overflow: 'visible' })}>
              <path d={swipe(Math.max(40, (w - 14) * outCubic(seg(t, running.at, running.at + 0.22))), LH, running.line)} transform="translate(7 0)" fill={C.ochre} opacity={0.3 + 0.24 * pulse} />
              <circle cx={w} cy={LH / 2} r={7} fill={C.rust} />
            </svg>
          )}
          {p.code.map((l, i) => (
            <div key={i} style={abs({ left: 0, top: TOP - 12 + i * LH, height: LH, lineHeight: `${LH}px`, fontSize: FS, whiteSpace: 'pre', width: w })}>
              <span style={{ display: 'inline-block', width: 31, textAlign: 'right', marginRight: 11, fontSize: 14.5, color: running?.line === i + 1 ? D.ochre : D.faint }}>{ty.n[i] || i <= ty.line ? i + 1 : ''}</span>
              {code(l, ty.n[i] ?? 0)}
              {ty.busy && ty.line === i && <i style={{ display: 'inline-block', width: 10, height: 20, background: D.ochre, verticalAlign: -4 }} />}
            </div>
          ))}
          <div style={abs({ left: 0, right: 0, top: TOP - 6 + 14 * LH, bottom: 0, background: 'rgba(0,0,0,0.22)', borderTop: `2px solid ${D.line}` })} />
          <div style={abs({ left: 16, right: 10, top: TOP + 3 + 14 * LH, fontSize: 18, lineHeight: '26px', whiteSpace: 'pre' })}>
            {shown.map((l) => (
              <div key={`${l.at}${l.in}`} style={{ opacity: seg(t, l.at, l.at + 0.2) }}>
                <span style={{ color: D.faint }}>{l.in ? '>>> ' : '    '}</span>
                {l.in ? code(l.s, Math.floor(seg(t, l.at, l.at + 0.5) * l.s.length)) : <b style={{ color: D.sage }}>{l.s}</b>}
              </div>
            ))}
            {!shown.length && <span style={{ color: D.faint }}>{'>>> '}</span>}
          </div>
          <div style={abs({ left: 14, right: 12, bottom: 12, display: 'flex', gap: 9 })}>
            {watch.map(([k, v]) => {
              const f = 1 - seg(t, changed[k] ?? 0, (changed[k] ?? 0) + 0.8);
              return (
                <div key={k} style={{ flex: '0 1 auto', minWidth: 88, padding: '5px 12px 7px', borderRadius: 13, background: '#43302a', border: `2px solid ${f > 0 ? C.ochre : '#5e453b'}`, transform: `translateY(${-6 * Math.sin(Math.PI * f)}px)`, whiteSpace: 'nowrap' }}>
                  <div style={{ fontSize: 14.5, color: D.dim }}>{k}</div>
                  <div style={{ fontSize: 20, fontWeight: 700, lineHeight: 1.15, color: f > 0 ? D.ochre : D.text }}>{v}</div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
      <Tape x={-24} y={-12} r={-38} c={C.sage} />
      <Tape x={CARD.w - 78} y={-13} r={34} c={C.blush} />
    </div>
  );
}

export function Tape({ x, y, r, c, w = 100 }: { x: number; y: number; r: number; c: string; w?: number }) {
  return <i style={abs({ left: x, top: y, width: w, height: 30, background: c, opacity: 0.88, transform: `rotate(${r}deg)`, clipPath: 'polygon(0 0,3% 25%,0 50%,3% 75%,0 100%,100% 100%,97% 75%,100% 50%,97% 25%,100% 0)', boxShadow: '0 2px 6px rgba(0,0,0,0.25)' })} />;
}

/** Phone version: one strip with the line that matters now and the value it changed. */
export function Strip({ t, programs }: { t: number; programs: Program[] }) {
  const on = programs.length ? cardOn(t) : 0;
  if (on <= 0) return null;
  const { p, fade, ty, watch, changed, log, running } = readout(t, programs);
  const lastLog = log[log.length - 1];
  const console = running && !running.line ? running : undefined;
  const row = ty.busy || !running?.line ? ty.line : running.line - 1;
  const src = console?.in ?? (console && lastLog ? lastLog.s : p.code[row] ?? '');
  const vis = console ? src : src.slice(0, ty.busy ? ty.n[row] : undefined);
  const newest = [...watch].sort((a, b) => (changed[b[0]] ?? 0) - (changed[a[0]] ?? 0))[0];
  const out = lastLog && !lastLog.in && t - lastLog.at < 1.6 ? lastLog : undefined;
  const chip = out ? { k: 'prints', v: out.s } : newest ? { k: newest[0], v: newest[1] } : undefined;
  const text = vis.trimStart();
  const room = 1180 - (chip ? (chip.k.length + chip.v.length + 3) * 21 + 50 : 0) - 70;
  const size = Math.min(39, room / Math.max(1, src.trimStart().length * 0.605));
  return (
    <div style={abs({ left: 22, top: 612, width: 1236, height: 92, transform: `translateY(${(1 - on) * 140}px)`, borderRadius: 24, background: `linear-gradient(${D.frame}, #54342a)`, border: `4px solid ${C.ink}`, boxShadow: '0 10px 24px rgba(59,24,12,0.4)', fontFamily: MONO })}>
      <div style={abs({ inset: 7, borderRadius: 15, background: D.screen, display: 'flex', alignItems: 'center', gap: 16, padding: '0 14px', whiteSpace: 'pre', opacity: fade, color: D.text })}>
        <span style={{ color: D.ochre, fontSize: 30, fontWeight: 700, minWidth: 40, textAlign: 'right' }}>{console ? '>>' : row + 1}</span>
        <span style={{ flex: 1, fontSize: size, fontWeight: 600, padding: '4px 10px', borderRadius: 10, background: running ? 'rgba(235,166,58,0.26)' : 'transparent', overflow: 'hidden' }}>{code(text)}</span>
        {chip && <span style={{ fontSize: 35, fontWeight: 700 }}><span style={{ color: D.dim, fontWeight: 500 }}>{chip.k} </span><span style={{ color: out ? D.sage : D.ochre }}>{chip.v}</span></span>}
      </div>
    </div>
  );
}

export const threadOn = (t: number, programs: Program[]) => {
  const { running } = readout(t, programs);
  return running ? clamp((t - running.at) / 0.3) : 0;
};
/** The thread points things out, then lets go so it never sits on the picture. */
export const threadFade = (t: number, programs: Program[]) => {
  const { running } = readout(t, programs);
  return running ? 1 - seg(t, running.at + 1.3, running.at + 1.8) : 0;
};

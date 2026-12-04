'use client';
import { Arrow, Box, Label, SceneTitle, defineChapter, useLessonClock } from '@/lesson';
import type { Tone } from '@/lesson';

type N = { id: string; x: number; y: number; w: number; parent?: string };
const NODES: N[] = [
  { id: 'BaseException', x: 500, y: 200, w: 240 },
  { id: 'SystemExit', x: 130, y: 320, w: 190, parent: 'BaseException' },
  { id: 'KeyboardInterrupt', x: 365, y: 320, w: 240, parent: 'BaseException' },
  { id: 'Exception', x: 660, y: 320, w: 190, parent: 'BaseException' },
  { id: 'ArithmeticError', x: 380, y: 450, w: 210, parent: 'Exception' },
  { id: 'LookupError', x: 645, y: 450, w: 190, parent: 'Exception' },
  { id: 'ValueError', x: 880, y: 450, w: 170, parent: 'Exception' },
  { id: 'ZeroDivisionError', x: 330, y: 580, w: 250, parent: 'ArithmeticError' },
  { id: 'KeyError', x: 575, y: 580, w: 150, parent: 'LookupError' },
  { id: 'IndexError', x: 745, y: 580, w: 160, parent: 'LookupError' },
];
const H = 56;
const byId = new Map(NODES.map((n) => [n.id, n]));
const under = (root: string): Set<string> => {
  const out = new Set<string>([root]);
  let grew = true;
  while (grew) {
    grew = false;
    for (const n of NODES) if (n.parent && out.has(n.parent) && !out.has(n.id)) (out.add(n.id), (grew = true));
  }
  return out;
};
const ALL = under('BaseException');
const EXC = under('Exception');
const LOOK = under('LookupError');

const CODE: Record<number, string> = {
  1: 'except LookupError:',
  2: '{}["missing"]   raises KeyError',
  3: 'except Exception:',
  4: 'except Exception:   …user presses Ctrl+C',
  5: 'except:    (same as except BaseException:)',
  6: 'except KeyError:  …   then   except Exception:  …',
};
const NOTES: Record<number, { text: string; tone: Tone }> = {
  0: { text: 'every exception is a class; an arrow means "is a kind of"', tone: 'muted' },
  1: { text: 'catches LookupError and everything below it', tone: 'accent' },
  2: { text: 'a KeyError is a LookupError, so this clause matches', tone: 'success' },
  3: { text: 'catches every ordinary error', tone: 'accent' },
  4: { text: 'outside the Exception branch: not caught, Ctrl+C still works', tone: 'success' },
  5: { text: 'catches Ctrl+C and sys.exit() too: the program may refuse to stop', tone: 'danger' },
  6: { text: 'checked top to bottom, first match wins: specific first', tone: 'muted' },
};

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const caught = c.pick<Set<string>>({ 0: new Set(), 1: LOOK, 3: EXC, 5: ALL, 6: new Set(['KeyError']) });
  const zoneTone: Tone = s === 5 ? 'danger' : 'accent';
  const raised = s === 2 ? 'KeyError' : s === 4 ? 'KeyboardInterrupt' : null;
  const path = s === 2 ? new Set(['KeyError', 'LookupError']) : new Set<string>();
  return (
    <>
      <SceneTitle sub="an except clause catches a class and all its children">The exception family tree</SceneTitle>

      {NODES.map((n) => {
        const p = n.parent ? byId.get(n.parent) : undefined;
        if (!p) return null;
        const hot = path.has(n.id) && path.has(p.id);
        return <Arrow key={`e-${n.id}`} from={[n.x, n.y - H / 2]} to={[p.x, p.y + H / 2]} tone={hot ? 'success' : caught.has(n.id) && caught.has(p.id) ? zoneTone : 'faint'} width={hot ? 'bold' : 'base'} trim={[2, 2]} />;
      })}
      {NODES.map((n) => {
        const isRaised = raised === n.id;
        const inZone = caught.has(n.id);
        const tone: Tone = isRaised ? (s === 4 ? 'warning' : 'success') : inZone ? (s === 6 ? 'success' : zoneTone) : n.id === 'BaseException' || n.id === 'Exception' ? 'ink' : 'muted';
        return (
          <Box key={n.id} x={n.x} y={n.y} w={n.w} h={H} label={n.id} labelSize="sm" mono={false} tone={tone} fill={inZone || isRaised ? 'soft' : 'surface'} glow={isRaised || (s === 6 && n.id === 'KeyError')} />
        );
      })}

      {Object.entries(CODE).map(([k, t]) => (
        <Label key={k} x={500} y={662} size="sm" mono weight={620} tone={s === 5 ? 'danger' : 'accent'} show={s === Number(k)}>
          {t}
        </Label>
      ))}
      {Object.entries(NOTES).map(([k, n]) => (
        <Label key={k} x={500} y={Number(k) === 0 ? 662 : 708} size="sm" weight={620} tone={n.tone} wrap={940} show={s === Number(k)}>
          {n.text}
        </Label>
      ))}
    </>
  );
}

export default defineChapter({
  title: 'Catching a branch of the tree',
  steps: [
    { caption: 'Every exception is a **class**, and they form a family tree through inheritance. At the root is `BaseException`; ordinary errors live under `Exception`.' },
    { caption: 'An `except` clause catches the class you name **and every class below it**. `except LookupError:` covers `LookupError`, `KeyError` and `IndexError`.' },
    { caption: '`{}["missing"]` raises a `KeyError`. A `KeyError` **is a** `LookupError`, because it inherits from it, so the clause matches and catches it.', duration: 7500 },
    { caption: '`except Exception:` catches the whole `Exception` branch: every ordinary error, from `ValueError` to `ZeroDivisionError`.' },
    {
      caption: 'Now the user presses Ctrl+C, which raises `KeyboardInterrupt`. It sits **beside** `Exception`, not under it, so `except Exception` does not catch it, and the program stops as the user wanted.',
      duration: 9500,
      checkpoint: {
        prompt: 'Inside a try with except Exception:, the user presses Ctrl+C. Is the KeyboardInterrupt caught?',
        options: ['Yes: Exception catches everything', 'No: KeyboardInterrupt is not under Exception'],
        answer: 1,
        explanation: 'KeyboardInterrupt (like SystemExit) inherits directly from BaseException, so `except Exception` lets it through.',
      },
    },
    { caption: 'A bare `except:` means `except BaseException:`. It catches the whole tree, including Ctrl+C and `sys.exit()`, so a loop around it can become impossible to stop. Avoid it.', duration: 8500 },
    { caption: 'Clauses are checked top to bottom and **the first match wins**. So write the specific one, `except KeyError`, before the general `except Exception`, and catch the most specific class you can handle.', duration: 9000 },
  ],
  Scene,
});

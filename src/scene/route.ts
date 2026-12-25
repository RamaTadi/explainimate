/** Which scene a page shows. */
import type { View } from './engine';
import type { SceneId } from './scenes';

const TABS: Record<string, SceneId> = { '/': 'home', '/today': 'today', '/concepts': 'concepts', '/quiz': 'quiz', '/leaderboard': 'leaderboard', '/think': 'think', '/questions': 'think' };
const SUBJECTS = new Set<string>(['python', 'sql', 'ml', 'genai', 'dsa', 'aws', 'core-cs', 'data-engineering', 'system-design'] satisfies SceneId[]);

export function viewFor(path: string): View | null {
  const p = path.length > 1 ? path.replace(/\/$/, '') : path;
  if (TABS[p]) return { id: TABS[p], still: false };
  if (p.startsWith('/think/')) return { id: 'think', still: false };
  const m = /^\/(?:concepts|questions)\/([^/]+)(\/.+)?$/.exec(p);
  if (!m) return null;
  // Coding sets live in the landscape of their language. On a lesson the lesson's own animation is the star.
  const subject = m[1]!.replace(/-coding$/, '');
  return { id: SUBJECTS.has(subject) ? (subject as SceneId) : 'concepts', still: !!m[2] };
}

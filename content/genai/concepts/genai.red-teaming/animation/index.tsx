import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'genai.red-teaming',
  title: 'Red teaming',
  assumes: 'jailbreaks and prompt injection; evaluating LLM output',
  chapters: [{ slug: 'attack-loop', title: 'Attack, judge, fix, re-run', load: () => import('./chapters/01-attack-loop') }],
});

import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'genai.self-consistency',
  title: 'Self-consistency and sampling several answers',
  assumes: 'chain-of-thought prompting and temperature; Python 3 for the code',
  chapters: [{ slug: 'majority-vote', title: 'Many paths, one vote', load: () => import('./chapters/01-majority-vote') }],
});

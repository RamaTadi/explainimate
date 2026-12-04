import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'py.match-statement',
  title: "Structural pattern matching (match/case)",
  assumes: 'Python 3',
  chapters: [{ slug: 'falling-through-cases', title: "Falling through the cases", load: () => import('./chapters/01-falling-through-cases') }],
});

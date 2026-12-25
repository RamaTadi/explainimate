import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'py.hashability',
  title: "Hashable keys: why lists can't be dict keys",
  assumes: 'Python 3',
  chapters: [{ slug: 'the-hash-machine', title: 'The hash machine', load: () => import('./chapters/01-the-hash-machine') }],
});

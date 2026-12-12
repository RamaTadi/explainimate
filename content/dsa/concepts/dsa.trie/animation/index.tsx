import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'dsa.trie',
  title: 'Trie (prefix tree)',
  assumes: 'Python 3; dicts and tree terminology',
  chapters: [{ slug: 'shared-prefix-paths', title: 'Shared prefix paths', load: () => import('./chapters/01-shared-prefix-paths') }],
});

import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'cs.rest-principles',
  title: 'REST: resources, verbs, statelessness',
  assumes: 'HTTP methods, status codes and headers',
  chapters: [{ slug: 'nouns-verbs-no-memory', title: 'Nouns, verbs, no memory', load: () => import('./chapters/01-nouns-verbs-no-memory') }],
});

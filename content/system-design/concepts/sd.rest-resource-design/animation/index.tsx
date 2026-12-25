import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'sd.rest-resource-design',
  title: 'Designing REST resources and status codes',
  assumes: 'HTTP and REST',
  chapters: [{ slug: 'nouns-verbs-codes', title: 'Nouns, verbs and codes', load: () => import('./chapters/01-nouns-verbs-codes') }],
});

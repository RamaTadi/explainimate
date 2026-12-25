import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'de.structured-semi-structured-unstructured',
  title: 'Structured, semi-structured, unstructured data',
  assumes: 'no prior data engineering knowledge',
  chapters: [{ slug: 'three-shapes-of-data', title: 'Three shapes of data', load: () => import('./chapters/01-three-shapes-of-data') }],
});

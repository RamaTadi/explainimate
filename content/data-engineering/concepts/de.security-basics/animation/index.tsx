import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'de.security-basics',
  title: 'Access control, encryption at rest/in transit',
  assumes: 'a pipeline copying data from an app database into a lake or warehouse, and basic SQL',
  chapters: [{ slug: 'three-locks', title: 'Three locks', load: () => import('./chapters/01-three-locks') }],
});

import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'de.data-governance',
  title: 'Data governance and security basics (ownership, access, encryption)',
  assumes: 'a shared warehouse table that several teams want to read',
  chapters: [{ slug: 'the-policy-gate', title: 'The policy gate', load: () => import('./chapters/01-the-policy-gate') }],
});

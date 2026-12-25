import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'sd.capacity-planning-and-load-testing',
  title: 'Capacity planning and load testing',
  assumes: 'A stateless web service, illustrative numbers',
  chapters: [{ slug: 'find-the-knee', title: 'Find the knee', load: () => import('./chapters/01-find-the-knee') }],
});

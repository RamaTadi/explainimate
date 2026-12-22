import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'sd.cdn',
  title: 'CDN',
  assumes: 'A website served from one origin server; DNS turns names into addresses',
  chapters: [{ slug: 'serve-it-from-nearby', title: 'Serve it from nearby', load: () => import('./chapters/01-serve-it-from-nearby') }],
});

import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'cs.encapsulation',
  title: 'Encapsulation: headers wrapped layer by layer',
  assumes: 'The TCP/IP layer model',
  chapters: [{ slug: 'wrap-and-unwrap', title: 'Wrap and unwrap', load: () => import('./chapters/01-wrap-and-unwrap') }],
});

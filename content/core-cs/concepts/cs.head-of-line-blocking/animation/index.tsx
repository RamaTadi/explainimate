import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'cs.head-of-line-blocking',
  title: 'Head-of-line blocking',
  assumes: 'TCP numbers, acknowledges and resends packets; HTTP/2 multiplexes streams',
  chapters: [{ slug: 'one-gap-stalls-the-line', title: 'One gap stalls the line', load: () => import('./chapters/01-one-gap-stalls-the-line') }],
});

import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'cs.dns-basics',
  title: 'What DNS does; record types (A, CNAME, MX)',
  assumes: 'DNS on today\'s internet, Python 3 socket module',
  chapters: [{ slug: 'names-to-addresses', title: 'Names to addresses', load: () => import('./chapters/01-names-to-addresses') }],
});

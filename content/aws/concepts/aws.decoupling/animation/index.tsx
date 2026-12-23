import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'aws.decoupling',
  title: 'Why decouple with messages',
  assumes: 'Services that call each other over the network',
  chapters: [{ slug: 'break-the-chain', title: 'Break the chain', load: () => import('./chapters/01-break-the-chain') }],
});

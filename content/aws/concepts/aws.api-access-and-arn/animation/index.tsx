import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'aws.api-access-and-arn',
  title: 'Console, CLI, SDK, and ARNs',
  assumes: 'AWS has Regions and accounts; basic Python',
  chapters: [{ slug: 'one-api-one-name', title: 'One API, one name per resource', load: () => import('./chapters/01-one-api-one-name') }],
});

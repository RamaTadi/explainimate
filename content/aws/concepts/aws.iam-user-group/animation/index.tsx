import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'aws.iam-user-group',
  title: 'IAM users, groups and credentials',
  assumes: 'IAM checks who is calling and whether a policy allows the action',
  chapters: [{ slug: 'join-a-group', title: 'Join a group, inherit its permissions', load: () => import('./chapters/01-join-a-group') }],
});

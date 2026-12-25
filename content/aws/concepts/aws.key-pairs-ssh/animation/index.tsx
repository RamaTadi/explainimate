import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'aws.key-pairs-ssh',
  title: 'Key pairs and SSH access',
  assumes: 'what an EC2 instance is; using a terminal',
  chapters: [{ slug: 'sign-dont-send', title: 'Sign the challenge, never send the key', load: () => import('./chapters/01-sign-dont-send') }],
});

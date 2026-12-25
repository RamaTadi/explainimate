import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'aws.kms-envelope-encryption',
  title: 'Envelope encryption and key policies',
  assumes: 'AWS KMS keys and resource-based policies',
  chapters: [{ slug: 'a-key-for-the-key', title: 'A key that locks the key', load: () => import('./chapters/01-a-key-for-the-key') }],
});

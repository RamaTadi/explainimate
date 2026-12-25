import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'aws.s3-keys-prefixes',
  title: 'S3 keys, prefixes and the folder illusion',
  assumes: 'S3 buckets, objects and keys; Python 3 with boto3',
  chapters: [{ slug: 'folders-are-prefixes', title: 'Folders are prefixes', load: () => import('./chapters/01-folders-are-prefixes') }],
});

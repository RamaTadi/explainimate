import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'cs.files-inodes-links',
  title: 'Files, directories, inodes, hard and soft links',
  assumes: 'A Linux or macOS file system and shell',
  chapters: [{ slug: 'names-inodes-blocks', title: 'Names, inodes and blocks', load: () => import('./chapters/01-names-inodes-blocks') }],
});

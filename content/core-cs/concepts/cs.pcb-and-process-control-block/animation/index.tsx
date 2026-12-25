import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'cs.pcb-and-process-control-block',
  title: 'The process control block (PCB)',
  assumes: 'A general-purpose OS such as Linux, Windows or macOS',
  chapters: [{ slug: 'the-process-record-card', title: 'The process record card', load: () => import('./chapters/01-the-process-record-card') }],
});

import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'genai.prompt-vs-rag-vs-finetune',
  title: 'Prompting vs RAG vs fine-tuning',
  assumes: 'what RAG and fine-tuning are',
  chapters: [{ slug: 'which-tool-for-which-need', title: 'Which tool for which need?', load: () => import('./chapters/01-which-tool-for-which-need') }],
});

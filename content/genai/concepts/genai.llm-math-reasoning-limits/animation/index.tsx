import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'genai.llm-math-reasoning-limits',
  title: "Weak spots: arithmetic, counting, planning",
  assumes: "how an LLM predicts the next token",
  chapters: [{ slug: 'digits-drift-tool-fixes', title: "Digits that drift, and a tool that fixes them", load: () => import('./chapters/01-digits-drift-tool-fixes') }],
});

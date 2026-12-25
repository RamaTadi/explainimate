import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'genai.mcp',
  title: 'Model Context Protocol (MCP)',
  assumes: 'function calling',
  chapters: [{ slug: 'one-standard-plug', title: 'One standard plug', load: () => import('./chapters/01-one-standard-plug') }],
});

import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'dsa.grid-as-graph',
  title: 'Grids as graphs (flood fill, islands)',
  assumes: 'Python 3; 2D lists, graph BFS and DFS',
  chapters: [{ slug: 'cells-are-vertices', title: 'Cells are vertices', load: () => import('./chapters/01-cells-are-vertices') }],
});

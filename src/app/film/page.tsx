import type { Metadata } from 'next';
import Link from 'next/link';
import { PageHeader } from '@/components/PageHeader';
import { FILMS } from '@/film/registry';
import '@/film/film.css';

export const metadata: Metadata = { title: 'In-depth' };

export default function FilmIndex() {
  return (
    <div className="stack-lg">
      <PageHeader eyebrow="In-depth" title="Data structures and algorithms, as a film" lede="Long animated walkthroughs with a tutorial beside them. Pause anywhere and read. The full film comes first, then the intro styles we compared." />
      <div className="film-picker">
        {FILMS.map((f, i) => (
          <Link key={f.id} className="film-card" href={`/film/${f.id}`}>
            <span className="n">{f.id === 'dsa' ? 'Full film' : i <= 3 ? `Merged ${i}` : `Style ${i - 3}`} · {f.id === 'dsa' ? 'hours' : '3 min'}</span>
            <h2>{f.styleName}</h2>
            <p>{f.styleBlurb}</p>
          </Link>
        ))}
      </div>
    </div>
  );
}

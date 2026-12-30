import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { PageHeader } from '@/components/PageHeader';
import { FilmPlayer } from '@/film/FilmPlayer';
import { FILMS, filmById } from '@/film/registry';

export const dynamicParams = false;
export const generateStaticParams = () => FILMS.map((f) => ({ style: f.id }));

export async function generateMetadata({ params }: { params: Promise<{ style: string }> }): Promise<Metadata> {
  const f = filmById((await params).style);
  return { title: f ? `${f.styleName} · In-depth` : 'In-depth' };
}

export default async function FilmPage({ params }: { params: Promise<{ style: string }> }) {
  const film = filmById((await params).style);
  if (!film) notFound();
  return (
    <div className="stack-lg">
      <PageHeader back={{ href: '/film', label: 'All styles' }} eyebrow={film.id === 'dsa' ? 'Full film' : `Intro · ${film.styleName}`} title={film.title} lede={film.styleBlurb} />
      <FilmPlayer film={film} />
    </div>
  );
}

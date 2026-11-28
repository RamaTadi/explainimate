import Link from 'next/link';

export default function NotFound() {
  return (
    <div className="empty stack">
      <p className="eyebrow">404</p>
      <h1 className="h2">Nothing here.</h1>
      <p>
        <Link className="btn" href="/">
          Go home
        </Link>
      </p>
    </div>
  );
}

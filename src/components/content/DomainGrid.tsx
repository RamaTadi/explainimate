import Link from 'next/link';
import type { ManifestDomain } from '@/content/schema';
import { DomainMeter } from './ItemState';

export function DomainGrid({ domains, base, kind }: { domains: ManifestDomain[]; base: string; kind: 'concepts' | 'questions' }) {
  return (
    <div className="grid">
      {domains.map((d) => {
        return (
          <Link key={d.id} href={`${base}/${d.id}`} className="card card-link domain-card">
            <div className="row">
              <span className="monogram">{d.icon}</span>
            </div>
            <div>
              <h2 className="h3">{d.title}</h2>
              <p className="small muted" style={{ margin: '6px 0 0' }}>
                {d.description}
              </p>
            </div>
            <span className="spacer" />
            {kind === 'concepts' ? <DomainMeter domain={d.id} /> : <p className="tiny faint">{d.counts.questions} questions</p>}
          </Link>
        );
      })}
    </div>
  );
}

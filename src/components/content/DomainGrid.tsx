import type { ManifestDomain } from '@/content/schema';
import { DomainMeter } from './ItemState';
import { PlateLink } from './PlateLink';

export function DomainGrid({ domains, base, kind }: { domains: ManifestDomain[]; base: string; kind: 'concepts' | 'questions' }) {
  return (
    <div className="grid">
      {domains.map((d, i) => {
        const n = kind === 'concepts' ? d.counts.concepts : d.counts.questions;
        const target = kind === 'concepts' ? d.softTarget.concepts : d.softTarget.questions;
        return (
          <PlateLink key={d.id} index={i} href={`${base}/${d.id}`} className="card card-link domain-card">
            <div className="row" style={{ justifyContent: 'space-between' }}>
              <span className="monogram">{d.icon}</span>
              <span className="tiny faint">
                {n} / ~{target}
              </span>
            </div>
            <div>
              <h2 className="h3">{d.title}</h2>
              <p className="small muted" style={{ margin: '6px 0 0' }}>
                {d.description}
              </p>
            </div>
            <span className="spacer" />
            <DomainMeter domain={d.id} />
          </PlateLink>
        );
      })}
    </div>
  );
}

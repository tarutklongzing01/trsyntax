'use client';

import Link from 'next/link';
import { useHomePrograms, type HomeProgram } from '@/hooks/use-home-programs';
import { visiblePrograms } from '@/lib/mock-data';
import { DownloadButton } from './download-button';
import { ProgramCard } from './program-card';

export function HomePrograms() {
  const { items } = useHomePrograms();
  const featured = items.filter(item => item.visible);
  if (!featured.length) return <p>ยังไม่มีโปรแกรมแนะนำ</p>;
  return <div className="program-grid">{featured.map(item => <HomeProgramCard key={item.id} item={item} />)}</div>;
}

export function HomeProgramCard({ item }: { item: HomeProgram }) {
    const original = visiblePrograms.find(program => program.id === item.id);
    const actions = <>
      {item.download && <DownloadButton downloadUrl={item.download} />}
      {item.website
        ? <a className="btn btn-outline" href={item.website} target="_blank" rel="noopener noreferrer">เว็บไซต์โปรแกรม ↗</a>
        : original && <Link className="btn btn-outline" href={`/software/${original.slug}`}>รายละเอียด</Link>}
    </>;
    if (original) return <ProgramCard key={item.id} program={{ ...original, name: item.name, description: item.description, category: item.category }} actions={actions} />;
    return <article key={item.id} className="program-card">
      <div className="program-visual"><span className="program-code">{item.name.slice(0, 2)}</span></div>
      <div className="program-content"><p className="eyebrow">{item.category}</p><h3>{item.name}</h3><p className="program-description">{item.description}</p>
        <div className="card-actions">{actions}</div>
      </div>
    </article>;

}

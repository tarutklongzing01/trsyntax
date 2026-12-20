'use client';

import Link from 'next/link';
import { useHomePrograms, type HomeProgram } from '@/hooks/use-home-programs';
import { visiblePrograms } from '@/lib/mock-data';
import { DownloadButton } from './download-button';
import { ProgramCard } from './program-card';

export function HomePrograms() {
  const { items, ready } = useHomePrograms();
  if (!ready && items.length === 0) return null;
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
    return <ProgramCard program={{
      ...original,
      name: item.name,
      category: item.category,
      description: item.description,
      image: item.imageUrl || original?.image,
      version: item.version,
      platform: item.platform,
      price: item.price,
      status: item.status,
    }} actions={actions} />;
}

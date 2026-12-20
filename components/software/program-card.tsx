import Link from 'next/link';
import { ArrowUpRight, Monitor } from 'lucide-react';
import type { SoftwareProgram } from '@/types';
import { DownloadButton } from './download-button';

type CardData = Pick<SoftwareProgram, 'name' | 'category' | 'description'> & Partial<SoftwareProgram>;

export function ProgramCard({ program, actions }: { program: CardData; actions?: React.ReactNode }) {
  const hasImage = Boolean(program.image);

  return (
    <article className="program-card">
      <div className={`program-visual${hasImage ? ' has-image' : ''}`} style={{ '--accent': program.accent } as React.CSSProperties}>
        {hasImage ? <img className="program-screenshot" src={program.image} alt={`หน้าจอโปรแกรม ${program.name}`} /> : <><div className="window-dots"><i /><i /><i /></div><span className="program-code">{program.name.slice(0, 2).toUpperCase()}</span><div className="visual-lines"><i /><i /><i /></div></>}
        {program.status && <span className={`status-badge ${program.status.toLowerCase()}`}>{program.status}</span>}
      </div>
      <div className="program-content">
        <div className="program-heading"><div><p className="eyebrow">{program.category}</p><h3>{program.name}</h3></div>{program.version && <span className="version">{program.version}</span>}</div>
        <p className="program-description">{program.description}</p>
        {program.platform && <div className="compat"><Monitor size={15} /> {program.platform}</div>}
        {typeof program.price === 'number' && <div className="price-row"><strong>{program.price === 0 ? 'ดาวน์โหลดฟรี' : `${program.price.toLocaleString('th-TH')} THB`}</strong></div>}
        <div className="card-actions">
          {actions ?? <>
          {program.downloadUrl && <DownloadButton downloadUrl={program.downloadUrl} />}
          {!program.downloadUrl && program.type === 'PAID' && <Link className="btn btn-primary" href={`/software/${program.slug}`}>ซื้อเลย</Link>}
          <Link className="btn btn-ghost" href={`/software/${program.slug}`}>รายละเอียด <ArrowUpRight size={16} /></Link>
          </>}
        </div>
      </div>
    </article>
  );
}

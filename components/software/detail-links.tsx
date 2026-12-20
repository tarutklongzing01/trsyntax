'use client';

import { useHomePrograms } from '@/hooks/use-home-programs';
import type { SoftwareProgram } from '@/types';
import { DownloadButton } from './download-button';

export function DetailLinks({ program }: { program: SoftwareProgram }) {
  const { items } = useHomePrograms();
  const saved = items.find(item => item.id === program.id);
  const download = saved?.download ?? program.downloadUrl;
  return <>
    {download && <DownloadButton downloadUrl={download} returnTo={`/software/${program.slug}`} className="btn-lg" />}
    {saved?.website && <a className="btn btn-outline btn-lg" href={saved.website} target="_blank" rel="noopener noreferrer">เว็บไซต์โปรแกรม ↗</a>}
    {!download && !saved?.website && <span>ยังไม่มีลิงก์สำหรับโปรแกรมนี้</span>}
  </>;
}

import { Download } from 'lucide-react';

export function DownloadButton({ downloadUrl, className = '' }: { downloadUrl: string; className?: string }) {
  if (!/^https?:\/\//i.test(downloadUrl)) return null;
  return (
    <a className={`btn btn-primary ${className}`.trim()} href={downloadUrl} target="_blank" rel="noopener noreferrer">
      <Download size={17} aria-hidden="true" /> ดาวน์โหลด
    </a>
  );
}

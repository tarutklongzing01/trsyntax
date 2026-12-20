'use client';

import { Search, SlidersHorizontal } from 'lucide-react';
import { Suspense, useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { categories, visiblePrograms, visibleProgramSlugs } from '@/lib/mock-data';
import { getPublishedPrograms } from '@/lib/firebase/programs';
import type { SoftwareProgram } from '@/types';
import { useHomePrograms } from '@/hooks/use-home-programs';
import { HomeProgramCard } from './home-programs';
import { ProgramCard } from './program-card';

const filters = ['ทั้งหมด', ...categories.map(([name]) => name).filter(name => name !== 'All Programs')];

export function SoftwareExplorer() {
  return <Suspense fallback={<p>กำลังโหลดรายการโปรแกรม…</p>}><Catalog /></Suspense>;
}

function Catalog() {
  const selected = useSearchParams().get('category') || '';
  const { items } = useHomePrograms();
  const managed = items.filter(item => item.managed);
  const [query, setQuery] = useState('');
  const [chosen, setCategory] = useState<string | null>(null);
  const category = chosen ?? (filters.includes(selected) ? selected : 'ทั้งหมด');
  const [availablePrograms, setAvailablePrograms] = useState<SoftwareProgram[]>(visiblePrograms);

  useEffect(() => {
    void getPublishedPrograms().then((items) => {
      setAvailablePrograms(items.filter((program) => visibleProgramSlugs.has(program.slug)));
    });
  }, []);

  const found = useMemo(() => availablePrograms.filter((p) => {
    if (items.some(item => item.managed && item.id === p.id)) return false;
    const text = `${p.name} ${p.description} ${p.category}`.toLowerCase();
    return text.includes(query.toLowerCase()) && (category === 'ทั้งหมด' || p.category === category);
  }), [availablePrograms, query, category, items]);
  const matching = managed.filter(item => (category === 'ทั้งหมด' || category === item.category) &&
    [item.name, item.category, item.description].join(' ').toLowerCase().includes(query.toLowerCase()));
  const count = found.length + matching.length;

  return <>
    <div className="explorer-toolbar">
      <label className="search-field"><Search size={19} /><input value={query} onChange={(e)=>setQuery(e.target.value)} placeholder="ค้นหาชื่อโปรแกรม หมวดหมู่ หรือความสามารถ..." aria-label="ค้นหาโปรแกรม" /></label>
      <div className="filter-label"><SlidersHorizontal size={17} /> หมวดหมู่</div>
      <div className="filter-pills">{filters.map(f=><button key={f} className={category===f?'active':''} onClick={()=>setCategory(f)}>{f}</button>)}</div>
    </div>
    <div className="result-line"><strong>{count}</strong> โปรแกรมที่พบ</div>
    {count ? <div className="program-grid listing-grid">
      {found.map(p => <ProgramCard key={p.id} program={p} />)}
      {matching.map(item => <HomeProgramCard key={item.id} item={item} />)}
    </div> : <div className="empty-state"><Search /><h2>ไม่พบโปรแกรม</h2><p>ลองใช้คำค้นอื่นหรือเลือกหมวดหมู่ “ทั้งหมด”</p></div>}
  </>;
}

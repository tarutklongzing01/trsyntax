'use client';

import { useEffect, useState } from 'react';
import { BarChart3, BookOpen, Boxes, Download, FolderTree, KeyRound, LayoutDashboard, ListRestart, Plus, Settings, Users } from 'lucide-react';
import { programs } from '@/lib/mock-data';
import { Button } from '@/components/ui/button';
import { HomeManager } from './home-manager';
import { HwidManager } from './hwid-manager';
import { UserManager } from './user-manager';
import { collection, getDocs } from 'firebase/firestore';
import { getFirebase } from '@/lib/firebase/client';

const nav = [
  ['Dashboard', LayoutDashboard, 'dashboard'], ['โปรแกรมหน้าแรก', Boxes, 'programs'], ['Categories', FolderTree, ''],
  ['Versions', ListRestart, ''], ['Guides', BookOpen, ''], ['Users', Users, 'users'],
  ['HWID', KeyRound, 'hwid'], ['Downloads', Download, ''], ['Settings', Settings, ''],
] as const;

export function AdminShell({ initialView = 'dashboard' }: { initialView?: 'dashboard' | 'users' | 'hwid' | 'programs' }) {
  const [view, setView] = useState<'dashboard' | 'users' | 'hwid' | 'programs'>(initialView);
  function changeView(target: 'dashboard' | 'users' | 'hwid' | 'programs') {
    setView(target);
    window.history.replaceState(null, '', target === 'dashboard' ? '/admin' : `/admin/${target}`);
  }
  return <div className="admin-app">
    <aside className="admin-sidebar">
      <div className="admin-logo"><span className="brand-mark">TR</span><div><strong>TR-SYNTAX</strong><small>ADMIN CONSOLE</small></div></div>
      <nav>{nav.map(([label, Icon, target]) => <button className={view === target ? 'active' : ''} key={label} onClick={() => target && changeView(target)}><Icon/>{label}</button>)}</nav>
      <div className="admin-user"><span>TS</span><div><strong>TR-SYNTAX Admin</strong><small>Firebase Admin</small></div></div>
    </aside>
    <main className="admin-main">{view === 'hwid' ? <HwidManager/> : view === 'users' ? <UserManager/> : view === 'programs' ? <HomeManager/> : <Dashboard openPrograms={() => changeView('programs')}/>}</main>
  </div>;
}

function Dashboard({ openPrograms }: { openPrograms: () => void }) {
  const [counts, setCounts] = useState({ programs: programs.length, users: 0, downloads: 0, paid: 1, free: 3 });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const firebase = getFirebase();
    if (!firebase) {
      setLoading(false);
      return;
    }
    void Promise.all([
      getDocs(collection(firebase.db, 'products')),
      getDocs(collection(firebase.db, 'users')),
      getDocs(collection(firebase.db, 'downloads')),
      getDocs(collection(firebase.db, 'orders')),
    ]).then(([productDocs, userDocs, downloadDocs, orderDocs]) => {
      const source = productDocs.empty ? programs : productDocs.docs.map(snapshot => snapshot.data());
      const paid = source.filter(item => item.type === 'PAID' || Number(item.price) > 0).length;
      setCounts({
        programs: source.length,
        users: userDocs.size,
        downloads: downloadDocs.size,
        paid,
        free: Math.max(source.length - paid, 0),
      });
    }).catch(() => undefined).finally(() => setLoading(false));
  }, []);

  const display = (value: number) => loading ? '…' : value.toLocaleString('th-TH');
  return <>
      <header><div><p>ยินดีต้อนรับกลับ</p><h1>Dashboard Overview</h1></div><Button className="admin-add" onClick={openPrograms}><Plus/> เพิ่มโปรแกรม</Button></header>
      <section className="stat-grid">{[
        ['Programs', display(counts.programs), 'ข้อมูลจาก Firestore', Boxes], ['Users', display(counts.users), 'บัญชีทั้งหมด', Users],
        ['Downloads', display(counts.downloads), 'รายการดาวน์โหลด', Download], ['Paid Software', display(counts.paid), 'โปรแกรมแบบชำระเงิน', KeyRound],
        ['Free Software', display(counts.free), 'โปรแกรมฟรี', BarChart3],
      ].map(([label, value, sub, Icon]) => <article key={String(label)}><Icon/><p>{String(label)}</p><strong>{String(value)}</strong><small>{String(sub)}</small></article>)}</section>
      <div className="admin-grid">
        <section className="admin-panel program-table"><div className="panel-title"><h2>Programs</h2><button onClick={openPrograms}>ดูทั้งหมด</button></div><div className="table-scroll"><table><thead><tr><th>Program</th><th>Version</th><th>Type</th><th>Status</th><th>Downloads</th></tr></thead><tbody>{programs.map((program, index) => <tr key={program.id}><td><span className="table-icon">{program.name.slice(0, 2)}</span><strong>{program.name}</strong></td><td>{program.version}</td><td>{program.type}</td><td><i className="published">Published</i></td><td>{[3240, 1854, 2210, 1188][index].toLocaleString()}</td></tr>)}</tbody></table></div></section>
        <section className="admin-panel"><div className="panel-title"><h2>Latest Updates</h2></div><div className="activity-list">{programs.slice(0, 3).map((program) => <div key={program.id}><span>{program.name.slice(0, 2)}</span><p><strong>{program.name}</strong><small>{program.version} · {program.updatedAt}</small></p></div>)}</div></section>
      </div>
  </>;
}

'use client';

import { useRef, useState, type FormEvent } from 'react';
import { Eye, EyeOff, Plus } from 'lucide-react';
import { collection, doc, setDoc } from 'firebase/firestore';
import { getFirebase } from '@/lib/firebase/client';
import { categories, visiblePrograms } from '@/lib/mock-data';
import { useHomePrograms, webLink, type HomeProgram } from '@/hooks/use-home-programs';

const blank: HomeProgram = {
  id: '', name: '', description: '', category: 'Utilities', website: '', download: '', imageUrl: '',
  version: 'v1.0.0', platform: 'Windows 10 / 11', price: 0, status: 'NEW', visible: true,
  comingSoon: false,
};

export function HomeManager() {
  const { items, ready, error } = useHomePrograms();
  const [draft, setDraft] = useState(blank);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');
  const nameField = useRef<HTMLInputElement>(null);

  function edit(item: HomeProgram) {
    setDraft(item);
    setMessage('');
    nameField.current?.focus();
  }

  async function toggleVisible(item: HomeProgram) {
    const firebase = getFirebase();
    if (!firebase || !ready || saving) return;
    setSaving(true);
    setMessage('');
    try {
      await setDoc(doc(collection(firebase.db, 'homePrograms'), item.id), { visible: !item.visible }, { merge: true });
      setMessage(item.visible ? 'ซ่อนโปรแกรมแล้ว' : 'แสดงโปรแกรมบนหน้าแรกแล้ว');
    } catch {
      setMessage('เปลี่ยนสถานะไม่ได้ กรุณาตรวจสิทธิ์แอดมินและ Firestore Rules');
    } finally {
      setSaving(false);
    }
  }

  async function save(event: FormEvent) {
    event.preventDefault();
    const firebase = getFirebase();
    if (!firebase || !ready || saving) return;
    const name = draft.name.trim();
    const website = webLink(draft.website.trim());
    const download = webLink(draft.download.trim());
    const imageUrl = webLink(draft.imageUrl?.trim());
    if (draft.imageUrl?.trim() && !imageUrl) return setMessage('URL ภาพปกต้องขึ้นต้นด้วย https:// หรือ http://');
    if (!name) return setMessage('กรุณาระบุชื่อโปรแกรม');
    if ((draft.website.trim() && !website) || (draft.download.trim() && !download)) {
      return setMessage('URL ต้องขึ้นต้นด้วย https:// หรือ http://');
    }
    if (!website && !download && !draft.comingSoon && !visiblePrograms.some(program => program.id === draft.id)) {
      return setMessage('กรุณาใส่เว็บไซต์หรือ URL ดาวน์โหลดอย่างน้อยหนึ่งช่อง');
    }
    setSaving(true);
    setMessage('');
    try {
      const records = collection(firebase.db, 'homePrograms');
      const ref = draft.id ? doc(records, draft.id) : doc(records);
      await setDoc(ref, {
        name, website, download, imageUrl, description: draft.description.trim(),
        category: draft.category, version: draft.version.trim(), platform: draft.platform.trim(),
        price: Number(draft.price) || 0, status: draft.status, comingSoon: draft.comingSoon === true, visible: draft.visible,
      }, { merge: true });
      setDraft(blank);
      setMessage('บันทึกแล้ว');
    } catch {
      setMessage('บันทึกไม่ได้ กรุณาตรวจสิทธิ์แอดมินและการเชื่อมต่อ');
    } finally {
      setSaving(false);
    }
  }

  return <>
    <header><h1>จัดการโปรแกรมหน้าแรก</h1></header>
    <p>รายการที่บันทึกจะแสดงในหน้ารวมโปรแกรม เลือก “แสดงบนหน้าแรก” เพื่อแนะนำโปรแกรมนั้นด้วย</p>
    <div className="home-manager">
      <section className="admin-panel"><div className="panel-title"><h2>รายการโปรแกรม</h2>
        <button type="button" className="btn btn-primary" disabled={saving} onClick={() => edit(blank)}>
          <Plus size={16} aria-hidden="true" /> เพิ่มโปรแกรม
        </button>
      </div>
        {items.map(item => <div className="home-manager-row" key={item.id}>
          <button type="button" disabled={saving} onClick={() => edit(item)}>
            <strong>{item.name}</strong><span>{item.category} · {item.visible ? 'แสดงบนหน้าแรก' : 'ซ่อนจากหน้าแรก'}</span>
          </button>
          <button type="button" className="home-manager-toggle" disabled={saving} onClick={() => void toggleVisible(item)} title={item.visible ? 'ซ่อนโปรแกรม' : 'แสดงโปรแกรม'}>
            {item.visible ? <Eye size={17} /> : <EyeOff size={17} />}<small>{item.visible ? 'ซ่อน' : 'แสดง'}</small>
          </button>
        </div>)}
      </section>
      <form className="admin-panel home-manager-form" onSubmit={save}>
        <h2>{draft.id ? 'แก้ไขโปรแกรม' : 'เพิ่มโปรแกรม'}</h2>
        <fieldset disabled={saving}>
          <label>ชื่อโปรแกรม<input ref={nameField} required maxLength={120} value={draft.name} onChange={e => setDraft({ ...draft, name: e.target.value })} /></label>
          <label>หมวดหมู่<select value={draft.category} onChange={e => setDraft({ ...draft, category: e.target.value })}>
            {categories.filter(([name]) => name !== 'All Programs').map(([name]) => <option key={name}>{name}</option>)}
          </select></label>
          <div className="home-manager-fields">
            <label>เวอร์ชัน<input value={draft.version} onChange={e => setDraft({ ...draft, version: e.target.value })} /></label>
            <label>ระบบที่รองรับ<input value={draft.platform} onChange={e => setDraft({ ...draft, platform: e.target.value })} /></label>
          </div>
          <div className="home-manager-fields">
            <label>ราคา (บาท)<input type="number" min="0" value={draft.price} onChange={e => setDraft({ ...draft, price: Number(e.target.value) })} /></label>
            <label>สถานะ<select value={draft.status} onChange={e => setDraft({ ...draft, status: e.target.value as HomeProgram['status'] })}><option>NEW</option><option>UPDATED</option><option>FREE</option><option>PAID</option></select></label>
          </div>
          <label>คำอธิบาย<textarea maxLength={500} value={draft.description} onChange={e => setDraft({ ...draft, description: e.target.value })} /></label>
          <label>URL ภาพปก<input type="url" placeholder="https://example.com/cover.jpg" value={draft.imageUrl ?? ''} onChange={e => setDraft({ ...draft, imageUrl: e.target.value })} /></label>
          <label>URL เว็บไซต์โปรแกรม<input type="url" placeholder="https://" value={draft.website} onChange={e => setDraft({ ...draft, website: e.target.value })} /></label>
          <label>URL ดาวน์โหลด<input type="url" placeholder="https://" value={draft.download} onChange={e => setDraft({ ...draft, download: e.target.value })} /></label>
          <label><span><input type="checkbox" checked={draft.comingSoon === true} onChange={e => setDraft({ ...draft, comingSoon: e.target.checked })} /> เร็วๆ นี้ (ยังไม่มีลิงก์)</span></label>
          <label><span><input type="checkbox" checked={draft.visible} onChange={e => setDraft({ ...draft, visible: e.target.checked })} /> แสดงบนหน้าแรก</span></label>
          <div><button className="btn btn-primary" disabled={!ready}>{saving ? 'กำลังบันทึก…' : draft.id ? 'บันทึกการแก้ไข' : 'เพิ่มรายการใหม่'}</button>
            {draft.id && <button className="btn btn-outline" type="button" onClick={() => edit(blank)}>ยกเลิก</button>}</div>
        </fieldset>
        <output>{error || message || (!ready && 'กำลังเชื่อมต่อ Firestore…')}</output>
      </form>
    </div>
  </>;
}

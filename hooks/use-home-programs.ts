'use client';

import { useEffect, useState } from 'react';
import { collection, onSnapshot } from 'firebase/firestore';
import { getFirebase, isFirebaseConfigured } from '@/lib/firebase/client';
import { visiblePrograms } from '@/lib/mock-data';

export interface HomeProgram {
  id: string;
  name: string;
  description: string;
  website: string;
  download: string;
  imageUrl?: string;
  version: string;
  platform: string;
  price: number;
  status: 'FREE' | 'PAID' | 'NEW' | 'UPDATED';
  comingSoon?: boolean;
  category: string;
  managed?: boolean;
  visible: boolean;
}

export const homeDefaults: HomeProgram[] = visiblePrograms.map(program => ({
  id: program.id,
  name: program.name,
  description: program.description,
  website: '',
  download: program.downloadUrl || '',
  category: program.category,
  version: program.version,
  platform: program.platform,
  price: program.price,
  status: program.status,
  comingSoon: false,
  visible: true,
}));

export function webLink(value: unknown): string {
  if (typeof value !== 'string') return '';
  try {
    const url = new URL(value);
    return ['https:', 'http:'].includes(url.protocol) ? url.href : '';
  } catch {
    return '';
  }
}

export function useHomePrograms() {
  const [items, setItems] = useState<HomeProgram[]>(isFirebaseConfigured ? [] : homeDefaults);
  const [ready, setReady] = useState(false);
  const [error, setError] = useState(isFirebaseConfigured ? '' : 'กรุณาตั้งค่า Firebase เพื่อจัดการหน้าแรก');
  useEffect(() => {
    const firebase = getFirebase();
    if (!firebase) return;
    return onSnapshot(collection(firebase.db, 'homePrograms'), { includeMetadataChanges: true }, snapshot => {
      const merged = new Map(homeDefaults.map(item => [item.id, item]));
      for (const record of snapshot.docs) {
        const data = record.data();
        if (typeof data.name !== 'string' || !data.name.trim()) continue;
        merged.set(record.id, {
          id: record.id, name: data.name,
          description: typeof data.description === 'string' ? data.description : '',
          website: webLink(data.website), download: webLink(data.download),
          imageUrl: webLink(data.imageUrl),
          version: typeof data.version === 'string' ? data.version : 'v1.0.0',
          platform: typeof data.platform === 'string' ? data.platform : 'Windows 10 / 11',
          price: typeof data.price === 'number' ? data.price : 0,
          status: ['FREE', 'PAID', 'NEW', 'UPDATED'].includes(data.status) ? data.status : 'NEW',
          comingSoon: data.comingSoon === true,
          managed: true, category: data.category === 'File Tools' ? 'Program' : typeof data.category === 'string' ? data.category : 'Utilities',
          visible: data.visible === true,
        });
      }
      setItems([...merged.values()]);
      setReady(!snapshot.metadata.fromCache);
      setError('');
    }, () => {
      setReady(false);
      setError('อ่านข้อมูลหน้าแรกไม่ได้ กรุณาตรวจสิทธิ์และ Firestore Rules');
    });
  }, []);
  return { items, ready, error };
}

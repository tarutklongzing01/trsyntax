'use client';

import { useEffect, useMemo, useState } from 'react';
import { getRedirectResult, onAuthStateChanged, type User } from 'firebase/auth';
import { getFirebase } from '@/lib/firebase/client';

export function useFirebaseUser() {
  const firebase = useMemo(() => getFirebase(), []);
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(Boolean(firebase));

  useEffect(() => {
    if (!firebase) {
      return;
    }

    const unsubscribe = onAuthStateChanged(firebase.auth, (nextUser) => {
      setUser(nextUser);
      setLoading(false);
    });
    void getRedirectResult(firebase.auth).then((result) => {
      if (result?.user) setUser(result.user);
    }).catch(() => undefined);
    return unsubscribe;
  }, [firebase]);

  return { user, loading, configured: Boolean(firebase) };
}

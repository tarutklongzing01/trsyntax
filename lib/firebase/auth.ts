import {
  GoogleAuthProvider,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signInWithRedirect,
  getRedirectResult,
  setPersistence,
  browserLocalPersistence,
  signOut,
  updateProfile,
  type User,
} from 'firebase/auth';
import { doc, getDoc, serverTimestamp, setDoc } from 'firebase/firestore';
import { getFirebase } from './client';

function requireFirebase() {
  const firebase = getFirebase();
  if (!firebase) throw new Error('ยังไม่ได้ตั้งค่า Firebase');
  return firebase;
}

async function syncUser(user: User, displayName?: string, isRegistration = false) {
  const { db } = requireFirebase();
  const userRef = doc(db, 'users', user.uid);
  const userDocument = await getDoc(userRef);
  const profile = {
    displayName: displayName || user.displayName || '',
    email: user.email,
    photoURL: user.photoURL || '',
    provider: user.providerData.some((item) => item.providerId === 'google.com') ? 'google.com' : 'password',
    lastLoginAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  if (!userDocument.exists() || isRegistration) {
    await setDoc(userRef, {
      ...profile,
      createdAt: serverTimestamp(),
    });
    return;
  }

  await setDoc(userRef, profile, { merge: true });
}

export async function registerWithEmail(name: string, email: string, password: string) {
  const { auth } = requireFirebase();
  const credential = await createUserWithEmailAndPassword(auth, email, password);
  await updateProfile(credential.user, { displayName: name });
  await syncUser(credential.user, name, true);
  return credential.user;
}

export async function loginWithEmail(email: string, password: string) {
  const { auth } = requireFirebase();
  const credential = await signInWithEmailAndPassword(auth, email, password);
  void syncUser(credential.user).catch(() => undefined);
  return credential.user;
}

export async function loginWithGoogle() {
  const { auth } = requireFirebase();
  await setPersistence(auth, browserLocalPersistence);
  await signInWithRedirect(auth, new GoogleAuthProvider());
}

export async function completeGoogleRedirect() {
  const { auth } = requireFirebase();
  const result = await getRedirectResult(auth);
  if (!result) return null;
  void syncUser(result.user).catch(() => undefined);
  return result.user;
}

export async function logout() {
  const { auth } = requireFirebase();
  await signOut(auth);
}

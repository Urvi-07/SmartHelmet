import {
  collection, doc, getDocs, addDoc, updateDoc,
  deleteDoc, query, orderBy, limit, getDoc,
} from 'firebase/firestore';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { db } from '../../firebase';

const CONTACTS_KEY = (uid) => `@contacts_${uid}`;

// ─── CONTACTS ────────────────────────────────────────────────────────────────

export async function getContacts(uid) {
  // Try Firestore first, fallback to AsyncStorage
  try {
    const snap = await getDocs(collection(db, 'users', uid, 'contacts'));
    const contacts = snap.docs.map(d => ({ id: d.id, ...d.data() }));
    // Mirror to AsyncStorage
    await AsyncStorage.setItem(CONTACTS_KEY(uid), JSON.stringify(contacts));
    return contacts;
  } catch (e) {
    // Fallback to AsyncStorage
    const cached = await AsyncStorage.getItem(CONTACTS_KEY(uid));
    return cached ? JSON.parse(cached) : [];
  }
}

export async function addContact(uid, contactData) {
  const docRef = await addDoc(collection(db, 'users', uid, 'contacts'), {
    ...contactData,
    createdAt: Date.now(),
  });
  // Refresh cache
  await getContacts(uid);
  return docRef.id;
}

export async function updateContact(uid, contactId, contactData) {
  await updateDoc(doc(db, 'users', uid, 'contacts', contactId), contactData);
  await getContacts(uid);
}

export async function deleteContact(uid, contactId) {
  await deleteDoc(doc(db, 'users', uid, 'contacts', contactId));
  await getContacts(uid);
}

// ─── ACCIDENT HISTORY ────────────────────────────────────────────────────────

export async function saveAccidentToHistory(uid, latitude, longitude, status = 'sent') {
  await addDoc(collection(db, 'accidentHistory', uid, 'events'), {
    timestamp: Date.now(),
    latitude,
    longitude,
    status,
  });
}

export async function getAccidentHistory(uid) {
  try {
    const q = query(
      collection(db, 'accidentHistory', uid, 'events'),
      orderBy('timestamp', 'desc'),
      limit(50)
    );
    const snap = await getDocs(q);
    return snap.docs.map(d => ({ id: d.id, ...d.data() }));
  } catch (e) {
    console.log('getAccidentHistory error:', e.message);
    return [];
  }
}

export async function getLastAccident(uid) {
  try {
    const q = query(
      collection(db, 'accidentHistory', uid, 'events'),
      orderBy('timestamp', 'desc'),
      limit(1)
    );
    const snap = await getDocs(q);
    if (snap.empty) return null;
    const d = snap.docs[0];
    return { id: d.id, ...d.data() };
  } catch {
    return null;
  }
}

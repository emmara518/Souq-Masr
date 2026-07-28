import { initializeApp } from 'firebase/app';
import { initializeFirestore, collection, getDocs } from 'firebase/firestore';
import { readFileSync } from 'fs';

const config = JSON.parse(readFileSync('./firebase-applet-config.json', 'utf8'));
const app = initializeApp(config);
const db = initializeFirestore(app, { experimentalForceLongPolling: true }, config.firestoreDatabaseId);

async function test() {
  try {
    const catSnap = await getDocs(collection(db, 'categories'));
    console.log('Categories:', catSnap.docs.map(d => ({id: d.id, ...d.data()})));
    const prodSnap = await getDocs(collection(db, 'products'));
    console.log('Products:', prodSnap.docs.map(d => ({id: d.id, ...d.data()})));
  } catch (e) {
    console.error(e);
  }
}
test();

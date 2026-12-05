// Firebase の初期化と共通処理
import { initializeApp } from 'https://www.gstatic.com/firebasejs/13.4.0/firebase-app.js';
import { getAuth, signInAnonymously, onAuthStateChanged } from 'https://www.gstatic.com/firebasejs/13.4.0/firebase-auth.js';
import {
  getDatabase, ref, get, set, update, remove, push, onValue, onChildAdded, onDisconnect,
  serverTimestamp, query, orderByChild, endAt,
} from 'https://www.gstatic.com/firebasejs/13.4.0/firebase-database.js';
import { firebaseConfig } from './firebase-config.js';

export { get, set, update, remove, push, onValue, onChildAdded, onDisconnect, serverTimestamp };

/** 部屋の有効期限（24時間）。database.rules.json の 86400000 と合わせる */
export const ROOM_TTL = 24 * 60 * 60 * 1000;

export const isConfigured = !!firebaseConfig.apiKey && !firebaseConfig.apiKey.startsWith('ここに') && !!firebaseConfig.databaseURL;

let db = null;
let offset = 0;

/** Firebase に接続して匿名ログインし、uid を返す */
export async function start() {
  if (!isConfigured) throw new Error('firebase-config.js が未設定です');
  const app = initializeApp(firebaseConfig, 'fueoni'); // チャッピーGameセンターの Firebase と ぶつからないように 名前をつける
  const auth = getAuth(app);
  db = getDatabase(app);
  onValue(ref(db, '.info/serverTimeOffset'), (s) => { offset = s.val() || 0; });
  const user = await new Promise((resolve, reject) => {
    let asked = false;
    const off = onAuthStateChanged(auth, (u) => {
      if (u) { off(); resolve(u); }
      else if (!asked) { asked = true; signInAnonymously(auth).catch(reject); }
    }, reject);
  });
  return user.uid;
}

/** Firebase サーバーの時刻（端末の時計のずれを補正） */
export const serverNow = () => Date.now() + offset;

export const roomRef = (code, path) => ref(db, `rooms/${code}${path ? '/' + path : ''}`);

export function onConnected(cb) {
  onValue(ref(db, '.info/connected'), (s) => cb(!!s.val()));
}

export const isExpired = (createdAt) => !createdAt || serverNow() - createdAt > ROOM_TTL;

/** 24時間を過ぎた部屋をまとめて削除する */
export async function cleanupExpired() {
  const cutoff = serverNow() - ROOM_TTL - 5 * 60 * 1000;
  const snap = await get(query(ref(db, 'rooms'), orderByChild('createdAt'), endAt(cutoff)));
  const jobs = [];
  snap.forEach((child) => { jobs.push(remove(child.ref)); });
  await Promise.allSettled(jobs);
  return jobs.length;
}

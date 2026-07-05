import { initializeApp, getApps, type FirebaseApp } from "firebase/app";
import { getAuth, type Auth } from "firebase/auth";
import { getFirestore, type Firestore } from "firebase/firestore";

let appPromise: Promise<FirebaseApp> | null = null;

async function loadApp(): Promise<FirebaseApp> {
  if (getApps().length) return getApps()[0]!;
  const res = await fetch("/api/firebase-config");
  if (!res.ok) throw new Error("Failed to load Firebase config");
  const config = await res.json();
  return initializeApp(config);
}

export function firebaseApp(): Promise<FirebaseApp> {
  if (!appPromise) appPromise = loadApp();
  return appPromise;
}

export async function fbAuth(): Promise<Auth> {
  return getAuth(await firebaseApp());
}

export async function fbDb(): Promise<Firestore> {
  return getFirestore(await firebaseApp());
}

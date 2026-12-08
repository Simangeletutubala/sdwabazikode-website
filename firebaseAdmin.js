import dotenv from "dotenv";

dotenv.config({
  path: process.env.NODE_ENV === "production" ? undefined : ".env.local",
});

import {
  initializeApp,
  applicationDefault,
  getApps,
  cert,
} from "firebase-admin/app";

import { getFirestore } from "firebase-admin/firestore";
import { getAuth } from "firebase-admin/auth";

const privateKey = process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, "\n")
  .replace(/^"|"$/g, "")
  .trim();

const credential =
  process.env.FIREBASE_CLIENT_EMAIL && privateKey
    ? cert({
        projectId: process.env.FIREBASE_PROJECT_ID,
        clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
        privateKey,
      })
    : applicationDefault();

const adminApp = getApps().length
  ? getApps()[0]
  : initializeApp({
      credential,
      projectId: process.env.FIREBASE_PROJECT_ID,
    });

export const adminDb = getFirestore(adminApp);
export const adminAuth = getAuth(adminApp);

import dotenv from "dotenv";

dotenv.config({
  path: process.env.NODE_ENV === "production" ? undefined : ".env.local",
});

import { initializeApp, applicationDefault, getApps } from "firebase-admin/app";

import { getFirestore } from "firebase-admin/firestore";
import { getAuth } from "firebase-admin/auth";

const adminApp = getApps().length
  ? getApps()[0]
  : initializeApp({
      credential: applicationDefault(),
      projectId: process.env.FIREBASE_PROJECT_ID,
    });

export const adminDb = getFirestore(adminApp);
export const adminAuth = getAuth(adminApp);

import dotenv from "dotenv";
dotenv.config({ path: ".env.local" });

import { adminAuth } from "./firebaseAdmin.js";

async function setAdmin() {
  try {
    const email = process.env.ADMIN_EMAIL;

    if (!email) {
      throw new Error("ADMIN_EMAIL is missing from .env.local");
    }

    const user = await adminAuth.getUserByEmail(email);

    await adminAuth.setCustomUserClaims(user.uid, {
      ...user.customClaims,
      admin: true,
    });

    const updatedUser = await adminAuth.getUser(user.uid);

    console.log(`Administrator privileges assigned to ${email}`);
    console.log("Custom claims:", updatedUser.customClaims);
  } catch (error) {
    console.error("Admin setup failed:", error.message);
    process.exitCode = 1;
  }
}

setAdmin();

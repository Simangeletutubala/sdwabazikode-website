import dotenv from "dotenv";
dotenv.config({ path: ".env.local" });

import { adminAuth } from "./firebaseAdmin.js";

async function checkAdmin() {
  try {
    const user = await adminAuth.getUserByEmail(process.env.ADMIN_EMAIL);

    console.log("Email:", user.email);
    console.log("Custom claims:", user.customClaims);

    process.exit(0);
  } catch (error) {
    console.error(error.message);
    process.exit(1);
  }
}

checkAdmin();

import { adminDb, adminAuth } from "../../firebaseAdmin.js";

const json = (status, data) =>
  new Response(JSON.stringify(data), {
    status,
    headers: { "Content-Type": "application/json" },
  });

export default async (request) => {
  if (request.method !== "GET") {
    return json(405, { message: "Method not allowed." });
  }

  const authHeader = request.headers.get("authorization");

  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return json(401, { message: "Authentication required." });
  }

  try {
    const token = authHeader.split(" ")[1];
    const decodedToken = await adminAuth.verifyIdToken(token);

    if (decodedToken.admin !== true) {
      return json(403, {
        message: "Administrator access required.",
      });
    }

    const snapshot = await adminDb
      .collection("enquiries")
      .orderBy("createdAt", "desc")
      .get();

    const enquiries = snapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
      createdAt: doc.data().createdAt?.toDate
        ? doc.data().createdAt.toDate().toISOString()
        : null,
    }));

    return json(200, {
      success: true,
      enquiries,
    });
  } catch (error) {
    console.error("Failed to retrieve enquiries:", error);

    return json(500, {
      message: "Could not retrieve enquiries.",
    });
  }
};

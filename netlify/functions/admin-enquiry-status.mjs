import { adminDb, adminAuth } from "../../firebaseAdmin.js";

const json = (status, data) =>
  new Response(JSON.stringify(data), {
    status,
    headers: { "Content-Type": "application/json" },
  });

export default async (request) => {
  if (request.method !== "PATCH") {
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

    const url = new URL(request.url);
    const enquiryId = url.searchParams.get("id");

    if (!enquiryId) {
      return json(400, { message: "Enquiry ID is required." });
    }

    let body;

    try {
      body = await request.json();
    } catch {
      return json(400, { message: "Invalid request body." });
    }

    const { status } = body || {};
    const allowedStatuses = ["New", "In Progress", "Resolved"];

    if (!allowedStatuses.includes(status)) {
      return json(400, { message: "Invalid enquiry status." });
    }

    const enquiryRef = adminDb.collection("enquiries").doc(enquiryId);
    const enquiry = await enquiryRef.get();

    if (!enquiry.exists) {
      return json(404, { message: "Enquiry not found." });
    }

    await enquiryRef.update({
      status,
      updatedAt: new Date(),
    });

    return json(200, {
      success: true,
      message: "Enquiry status updated successfully.",
    });
  } catch (error) {
    console.error("Failed to update enquiry status:", error);

    return json(500, {
      message: "Could not update enquiry status.",
    });
  }
};

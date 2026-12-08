import nodemailer from "nodemailer";
import { adminDb } from "../../firebaseAdmin.js";

const json = (status, data) =>
  new Response(JSON.stringify(data), {
    status,
    headers: { "Content-Type": "application/json" },
  });

const escapeHtml = (value) =>
  String(value).replace(
    /[&<>"']/g,
    (char) =>
      ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;",
      })[char],
  );

export default async (request) => {
  if (request.method !== "POST") {
    return json(405, { message: "Method not allowed." });
  }

  let body;

  try {
    body = await request.json();
  } catch {
    return json(400, { message: "Invalid request." });
  }

  const { name, email, phone, service, message } = body || {};

  if (
    typeof name !== "string" ||
    typeof email !== "string" ||
    typeof service !== "string" ||
    typeof message !== "string" ||
    !name.trim() ||
    !email.trim() ||
    !service.trim() ||
    !message.trim() ||
    name.length > 150 ||
    email.length > 254 ||
    service.length > 150 ||
    message.length > 10000 ||
    (phone != null && (typeof phone !== "string" || phone.length > 50)) ||
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())
  ) {
    return json(400, {
      message: "Please check the required fields and try again.",
    });
  }

  const safeName = name.trim();
  const safeEmail = email.trim();
  const safePhone = phone?.trim() || "";
  const safeService = service.trim();
  const safeMessage = message.trim();

  // Save the enquiry to Firestore first.
  let enquiryRef;

  try {
    enquiryRef = await adminDb.collection("enquiries").add({
      name: safeName,
      email: safeEmail,
      phone: safePhone,
      service: safeService,
      message: safeMessage,
      status: "New",
      createdAt: new Date(),
      source: "Website",
    });
  } catch (error) {
    console.error("Firestore enquiry save failed:", error.message);

    return json(500, {
      message: "We could not save your enquiry. Please try again later.",
    });
  }

  const {
    SMTP_HOST,
    SMTP_PORT = "587",
    SMTP_USER,
    SMTP_PASS,
    SMTP_FROM,
    SMTP_TO,
    SMTP_SECURE = "false",
  } = process.env;

  if (!SMTP_HOST || !SMTP_USER || !SMTP_PASS || !SMTP_FROM) {
    console.error("SMTP configuration is incomplete.");

    return json(200, {
      success: true,
      saved: true,
      emailSent: false,
      enquiryId: enquiryRef.id,
      message: "Your enquiry was received and saved successfully.",
    });
  }

  const port = Number(SMTP_PORT);

  if (![465, 587].includes(port)) {
    console.error("Invalid SMTP port.");

    return json(200, {
      success: true,
      saved: true,
      emailSent: false,
      enquiryId: enquiryRef.id,
      message: "Your enquiry was received and saved successfully.",
    });
  }

  const transporter = nodemailer.createTransport({
    host: SMTP_HOST,
    port,
    secure: SMTP_SECURE === "true",
    auth: {
      user: SMTP_USER,
      pass: SMTP_PASS,
    },
  });

  const formattedMessage = [
    `Name: ${safeName}`,
    `Email: ${safeEmail}`,
    `Phone: ${safePhone || "Not provided"}`,
    `Service: ${safeService}`,
    "",
    "Message:",
    safeMessage,
    "",
    `Firestore enquiry ID: ${enquiryRef.id}`,
  ].join("\n");

  try {
    await transporter.sendMail({
      from: SMTP_FROM,
      to: SMTP_TO || SMTP_USER,
      replyTo: safeEmail,
      subject: `Website enquiry: ${safeService}`,
      text: formattedMessage,
      html: `<pre style="font-family:Arial,sans-serif;white-space:pre-wrap">${escapeHtml(formattedMessage)}</pre>`,
    });

    return json(200, {
      success: true,
      saved: true,
      emailSent: true,
      enquiryId: enquiryRef.id,
      message: "Your enquiry was sent successfully.",
    });
  } catch (error) {
    console.error("SMTP send failed:", error.message);

    return json(200, {
      success: true,
      saved: true,
      emailSent: false,
      enquiryId: enquiryRef.id,
      message: "Your enquiry was received and saved successfully.",
    });
  } finally {
    transporter.close();
  }
};

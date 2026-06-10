// src/lib/email.ts
// Email notification service.
// Requires SMTP_HOST, SMTP_USER, SMTP_PASS env vars to actually send emails.
// If not configured, email sending is skipped silently (in-app notifications still work).

import nodemailer from 'nodemailer';

const SMTP_CONFIGURED =
  !!process.env.SMTP_HOST && !!process.env.SMTP_USER && !!process.env.SMTP_PASS;

const transporter = SMTP_CONFIGURED
  ? nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: Number(process.env.SMTP_PORT ?? 587),
      secure: false,
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS,
      },
    })
  : null;

const FROM    = process.env.SMTP_FROM ?? '"NotesSphere" <noreply@example.com>';
const BASE_URL = process.env.NEXT_PUBLIC_BASE_URL ?? 'http://localhost:3000';

async function send(to: string, subject: string, html: string): Promise<void> {
  if (!transporter) {
    // SMTP not configured — log and skip
    console.log(`[Email skipped — SMTP not configured] To: ${to} | Subject: ${subject}`);
    return;
  }
  await transporter.sendMail({ from: FROM, to, subject, html });
}

function wrap(body: string): string {
  return `<div style="font-family:Arial,sans-serif;max-width:560px;margin:0 auto;padding:24px">
    <h2 style="color:#1a9e70">NotesSphere</h2>
    ${body}
    <p style="color:#999;font-size:11px;margin-top:24px">NotesSphere Academic Platform</p>
  </div>`;
}

export async function sendApprovalEmail(
  to: string, studentName: string, noteTitle: string, noteId: string
): Promise<void> {
  await send(
    to,
    `Your note "${noteTitle}" has been approved`,
    wrap(`<p>Hi ${studentName},</p>
    <p>Your note <strong>"${noteTitle}"</strong> has been approved and is now publicly visible.</p>
    <a href="${BASE_URL}/browse/${noteId}" style="color:#1a9e70">View your note →</a>`)
  );
}

export async function sendRejectionEmail(
  to: string, studentName: string, noteTitle: string, reason: string
): Promise<void> {
  await send(
    to,
    `Note review update: "${noteTitle}"`,
    wrap(`<p>Hi ${studentName},</p>
    <p>Your note <strong>"${noteTitle}"</strong> requires changes before it can be published.</p>
    <div style="background:#fef0f0;padding:12px;border-radius:8px;margin:16px 0">
      <strong>Teacher Feedback:</strong><br>${reason}
    </div>
    <a href="${BASE_URL}/upload" style="color:#1a9e70">Re-upload →</a>`)
  );
}

export async function sendSubmissionConfirmationEmail(
  to: string, studentName: string, noteTitle: string
): Promise<void> {
  await send(
    to,
    `Note submitted: "${noteTitle}"`,
    wrap(`<p>Hi ${studentName},</p>
    <p>Your note <strong>"${noteTitle}"</strong> has been received and added to the review queue.</p>
    <p>You will be notified once a teacher reviews it.</p>`)
  );
}

export async function sendContentRemovedEmail(
  to: string, userName: string, noteTitle: string, reason: string
): Promise<void> {
  await send(
    to,
    `Content removed: "${noteTitle}"`,
    wrap(`<p>Hi ${userName},</p>
    <p>Your note <strong>"${noteTitle}"</strong> has been removed by an administrator.</p>
    <div style="background:#fef0f0;padding:12px;border-radius:8px;margin:16px 0">
      <strong>Reason:</strong><br>${reason}
    </div>`)
  );
}

export async function sendWelcomeEmail(
  to: string, name: string, role: string
): Promise<void> {
  await send(
    to,
    `Welcome to NotesSphere, ${name}!`,
    wrap(`<p>Hi ${name},</p>
    <p>Welcome to NotesSphere! Your account has been created as a <strong>${role}</strong>.</p>
    <a href="${BASE_URL}/dashboard" style="color:#1a9e70">Go to Dashboard →</a>`)
  );
}

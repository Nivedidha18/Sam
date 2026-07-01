import nodemailer from "nodemailer";

function getTransport() {
  const { SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS } = process.env;
  if (!SMTP_HOST) return null;
  return nodemailer.createTransport({
    host: SMTP_HOST,
    port: Number(SMTP_PORT ?? 587),
    secure: Number(SMTP_PORT) === 465,
    auth: SMTP_USER ? { user: SMTP_USER, pass: SMTP_PASS } : undefined,
  });
}

export async function sendVerificationEmail(to: string, token: string): Promise<void> {
  const url = `${process.env.NEXTAUTH_URL ?? "http://localhost:3000"}/api/auth/verify-email?token=${token}`;
  console.log(`[UKBIC] Email verification link for ${to}:\n${url}`);
  const transport = getTransport();
  if (!transport) return; // no SMTP configured — link logged above
  try {
    await transport.sendMail({
      from: process.env.SMTP_FROM ?? "noreply@ukbic.co.uk",
      to,
      subject: "Verify your UKBIC email address",
      html: `
        <p>Welcome to the UKBIC Battery Simulation Platform.</p>
        <p>Click the button below to verify your email. This link expires in 24 hours.</p>
        <p><a href="${url}" style="background:#B87333;color:#fff;padding:10px 24px;border-radius:6px;text-decoration:none;font-weight:600;">Verify Email</a></p>
        <p style="color:#888;font-size:12px">Or paste: ${url}</p>
      `,
    });
  } catch (err) {
    console.error("[UKBIC] Failed to send verification email:", err);
  }
}

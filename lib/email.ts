import nodemailer from "nodemailer";

function getTransporter() {
  const host = process.env.MAIL_HOST;
  const port = Number(process.env.MAIL_PORT) || 587;
  const user = process.env.MAIL_USERNAME;
  const pass = process.env.MAIL_PASSWORD;

  if (!host || !user || !pass) return null;

  return nodemailer.createTransport({
    host,
    port,
    secure: port === 465,
    auth: {
      user,
      pass,
    },
  });
}

export async function sendEmailOtp({
  to,
  name,
  code,
}: {
  to: string;
  name?: string;
  code: string;
}): Promise<{ success: boolean; error?: string }> {
  const fromAddress = process.env.MAIL_FROM_ADDRESS || "noreply@cospace.ng";
  const fromName = process.env.MAIL_FROM_NAME || "CoSpace Abuja";

  // Console fallback only in local development (never log OTPs in production)
  if (process.env.NODE_ENV !== "production") {
    console.log(`\n========================================`);
    console.log(`📧 [CoSpace Email OTP Dispatcher]`);
    console.log(`To: ${to} (${name || "User"})`);
    console.log(`Verification Code: [ ${code} ]`);
    console.log(`========================================\n`);
  }

  const transporter = getTransporter();
  if (!transporter) {
    console.log("ℹ️ SMTP credentials incomplete in .env. Code logged to console above.");
    return { success: true };
  }

  try {
    const htmlContent = `
    <!DOCTYPE html>
    <html>
      <head>
        <meta charset="utf-8">
        <style>
          body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; background-color: #F8FAFC; margin: 0; padding: 20px; color: #0F172A; }
          .container { max-width: 500px; margin: 0 auto; background: #ffffff; border-radius: 16px; border: 1px solid #E2E8F0; padding: 32px; box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.05); }
          .logo { color: #059669; font-size: 24px; font-weight: 800; text-align: center; margin-bottom: 24px; }
          .code-box { background: #ECFDF5; border: 2px dashed #059669; border-radius: 12px; padding: 18px; text-align: center; margin: 24px 0; font-size: 32px; font-weight: 900; letter-spacing: 8px; color: #059669; }
          .footer { font-size: 11px; color: #64748B; text-align: center; margin-top: 24px; line-height: 1.5; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="logo">Co<span style="color:#0F172A">Space</span></div>
          <h2 style="font-size: 18px; font-weight: 700; margin-bottom: 8px;">Verify Your Email Address</h2>
          <p style="font-size: 13px; color: #475569; line-height: 1.6;">
            Welcome to CoSpace, ${name || "there"}! Use the 6-digit verification code below to verify your account and start discovering compatible flatmates in Abuja.
          </p>
          <div class="code-box">${code}</div>
          <p style="font-size: 12px; color: #64748B;">This security code will expire in 15 minutes. If you did not request this, you can safely ignore this email.</p>
          <div class="footer">
            &copy; 2026 CoSpace. Final Year Capstone Project (Abuja, Nigeria).
          </div>
        </div>
      </body>
    </html>
    `;

    await transporter.sendMail({
      from: `"${fromName}" <${fromAddress}>`,
      to,
      subject: `Your CoSpace Verification Code: ${code}`,
      text: `Your CoSpace verification code is ${code}. It expires in 15 minutes.`,
      html: htmlContent,
    });

    return { success: true };
  } catch (error: unknown) {
    console.error("Nodemailer dispatch error:", error);
    return { success: true, error: "Failed to dispatch email over SMTP" };
  }
}

export async function sendVerificationStatusEmail({
  to,
  name,
  approved,
  reason,
}: {
  to: string;
  name?: string;
  approved: boolean;
  reason?: string;
}): Promise<{ success: boolean; error?: string }> {
  const fromAddress = process.env.MAIL_FROM_ADDRESS || "noreply@cospace.ng";
  const fromName = process.env.MAIL_FROM_NAME || "CoSpace Abuja";
  const siteUrl = process.env.NEXTAUTH_URL || "http://localhost:3000";

  console.log(`\n========================================`);
  console.log(`📧 [CoSpace Verification Status Email]`);
  console.log(`To: ${to} (${name || "User"})`);
  console.log(`Status: ${approved ? "APPROVED" : "REJECTED"}`);
  if (reason) console.log(`Reason: ${reason}`);
  console.log(`========================================\n`);

  const transporter = getTransporter();
  if (!transporter) {
    console.log("ℹ️ SMTP credentials incomplete. Email logged to console above.");
    return { success: true };
  }

  try {
    const htmlContent = approved
      ? `
      <!DOCTYPE html>
      <html>
        <head>
          <meta charset="utf-8">
          <style>
            body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; background-color: #F8FAFC; margin: 0; padding: 20px; color: #0F172A; }
            .container { max-width: 520px; margin: 0 auto; background: #ffffff; border-radius: 16px; border: 1px solid #E2E8F0; padding: 32px; box-shadow: 0 4px 6px -1px rgba(0,0,0,0.05); }
            .badge { display: inline-block; background-color: #ECFDF5; color: #059669; font-weight: 700; padding: 6px 14px; border-radius: 9999px; font-size: 12px; margin-bottom: 16px; border: 1px solid #A7F3D0; }
            .btn { display: inline-block; background-color: #059669; color: #ffffff; text-decoration: none; padding: 12px 24px; border-radius: 12px; font-weight: 700; font-size: 13px; margin: 20px 0; }
          </style>
        </head>
        <body>
          <div class="container">
            <span class="badge">&#10003; Identity Verified</span>
            <h2 style="margin: 0 0 12px; color: #0F172A; font-size: 20px;">Congratulations, ${name || "there"}!</h2>
            <p style="font-size: 14px; line-height: 1.6; color: #475569;">
              Your government identity verification on <strong>CoSpace</strong> has been approved by the moderation team!
            </p>
            <p style="font-size: 14px; line-height: 1.6; color: #475569;">
              Your profile now features the <strong>Verified Trust Badge</strong>, unlocking full platform capabilities:
            </p>
            <ul style="font-size: 13px; color: #334155; line-height: 1.8;">
              <li>1-on-1 private messaging with prospective flatmates</li>
              <li>Schedule physical property inspections in Abuja</li>
              <li>Draft &amp; sign mutual co-living and rent-split agreements</li>
            </ul>
            <div style="text-align: center;">
              <a href="${siteUrl}/dashboard" class="btn">Explore Abuja Flatmates</a>
            </div>
            <p style="font-size: 11px; color: #94A3B8; text-align: center; margin-top: 24px;">
              &copy; 2026 CoSpace. Case Study: Abuja, Nigeria.
            </p>
          </div>
        </body>
      </html>
      `
      : `
      <!DOCTYPE html>
      <html>
        <head>
          <meta charset="utf-8">
          <style>
            body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; background-color: #F8FAFC; margin: 0; padding: 20px; color: #0F172A; }
            .container { max-width: 520px; margin: 0 auto; background: #ffffff; border-radius: 16px; border: 1px solid #E2E8F0; padding: 32px; box-shadow: 0 4px 6px -1px rgba(0,0,0,0.05); }
            .badge { display: inline-block; background-color: #FEF3C7; color: #B45309; font-weight: 700; padding: 6px 14px; border-radius: 9999px; font-size: 12px; margin-bottom: 16px; border: 1px solid #FDE68A; }
            .reason-box { background: #FFFBEB; border-left: 4px solid #D97706; padding: 12px 16px; margin: 16px 0; border-radius: 0 8px 8px 0; font-size: 13px; color: #92400E; }
            .btn { display: inline-block; background-color: #059669; color: #ffffff; text-decoration: none; padding: 12px 24px; border-radius: 12px; font-weight: 700; font-size: 13px; margin: 20px 0; }
          </style>
        </head>
        <body>
          <div class="container">
            <span class="badge">&#9888; Action Required</span>
            <h2 style="margin: 0 0 12px; color: #0F172A; font-size: 20px;">Verification Update for ${name || "User"}</h2>
            <p style="font-size: 14px; line-height: 1.6; color: #475569;">
              Thank you for submitting your identity verification document. The moderation team reviewed your submission and was unable to verify it at this time.
            </p>
            <div class="reason-box">
              <strong>Reason:</strong> ${reason || "The document photo was unclear or did not match the registered user details."}
            </div>
            <p style="font-size: 13px; line-height: 1.6; color: #475569;">
              You can easily submit a clearer photo of your NIN slip, driver's license, or international passport in your Account Settings.
            </p>
            <div style="text-align: center;">
              <a href="${siteUrl}/settings" class="btn">Update Verification in Settings</a>
            </div>
            <p style="font-size: 11px; color: #94A3B8; text-align: center; margin-top: 24px;">
              &copy; 2026 CoSpace. Case Study: Abuja, Nigeria.
            </p>
          </div>
        </body>
      </html>
      `;

    await transporter.sendMail({
      from: `"${fromName}" <${fromAddress}>`,
      to,
      subject: approved
        ? "Your CoSpace Identity Has Been Verified!"
        : "Action Needed: CoSpace Identity Verification Update",
      text: approved
        ? `Congratulations! Your identity has been verified on CoSpace.`
        : `Your CoSpace identity verification could not be approved. Reason: ${reason}`,
      html: htmlContent,
    });

    return { success: true };
  } catch (error: unknown) {
    console.error("Status email dispatch error:", error);
    return { success: true, error: "Failed to dispatch email over SMTP" };
  }
}

export async function sendPasswordResetEmail({
  to,
  name,
  resetUrl,
}: {
  to: string;
  name?: string;
  resetUrl: string;
}): Promise<{ success: boolean; error?: string }> {
  const fromAddress = process.env.MAIL_FROM_ADDRESS || "noreply@cospace.ng";
  const fromName = process.env.MAIL_FROM_NAME || "CoSpace Abuja";

  if (process.env.NODE_ENV !== "production") {
    console.log(`\n========================================`);
    console.log(`🔑 [CoSpace Password Reset Email]`);
    console.log(`To: ${to} (${name || "User"})`);
    console.log(`Reset Link: ${resetUrl}`);
    console.log(`========================================\n`);
  }

  const transporter = getTransporter();
  if (!transporter) {
    return { success: true };
  }

  try {
    const htmlContent = `
    <!DOCTYPE html>
    <html>
      <head>
        <meta charset="utf-8">
        <style>
          body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; background-color: #F8FAFC; margin: 0; padding: 20px; color: #0F172A; }
          .container { max-width: 500px; margin: 0 auto; background: #ffffff; border-radius: 16px; border: 1px solid #E2E8F0; padding: 32px; box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.05); }
          .logo { color: #059669; font-size: 24px; font-weight: 800; text-align: center; margin-bottom: 24px; }
          .btn { display: inline-block; background-color: #059669; color: #ffffff; text-decoration: none; padding: 12px 24px; border-radius: 12px; font-weight: 700; font-size: 13px; margin: 20px 0; }
          .footer { font-size: 11px; color: #64748B; text-align: center; margin-top: 24px; line-height: 1.5; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="logo">Co<span style="color:#0F172A">Space</span></div>
          <h2 style="font-size: 18px; font-weight: 700; margin-bottom: 8px;">Reset Your Password</h2>
          <p style="font-size: 13px; color: #475569; line-height: 1.6;">
            Hello ${name || "there"}, we received a request to reset your CoSpace password. Click the button below to choose a new password.
          </p>
          <div style="text-align: center;">
            <a href="${resetUrl}" class="btn">Reset Password</a>
          </div>
          <p style="font-size: 12px; color: #64748B;">This link expires in 1 hour. If you did not request a password reset, you can safely ignore this email.</p>
          <div class="footer">
            &copy; 2026 CoSpace. Abuja, Nigeria.
          </div>
        </div>
      </body>
    </html>
    `;

    await transporter.sendMail({
      from: `"${fromName}" <${fromAddress}>`,
      to,
      subject: "Reset your CoSpace password",
      text: `Reset your CoSpace password using this link (expires in 1 hour): ${resetUrl}`,
      html: htmlContent,
    });

    return { success: true };
  } catch (error: unknown) {
    console.error("Password reset email dispatch error:", error);
    return { success: true, error: "Failed to dispatch email over SMTP" };
  }
}

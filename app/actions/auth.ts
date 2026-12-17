"use server";

import crypto from "crypto";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { signupSchema, forgotPasswordSchema, resetPasswordSchema } from "@/lib/validations";
import { sendEmailOtp, sendPasswordResetEmail } from "@/lib/email";

export async function registerUser(formData: {
  name: string;
  email: string;
  password: string;
  confirmPassword: string;
}) {
  try {
    const parsed = signupSchema.safeParse(formData);
    if (!parsed.success) {
      return { success: false, error: parsed.error.issues[0].message };
    }

    const { name, email, password } = parsed.data;
    const lowerEmail = email.toLowerCase();

    const existingUser = await prisma.user.findUnique({
      where: { email: lowerEmail },
    });

    if (existingUser) {
      return { success: false, error: "An account with this email already exists" };
    }

    const passwordHash = await bcrypt.hash(password, 10);

    const user = await prisma.user.create({
      data: {
        name,
        email: lowerEmail,
        passwordHash,
        role: "USER",
        verificationStatus: "UNVERIFIED",
        onboardingCompleted: false,
      },
    });

    // Generate cryptographically secure 6-digit OTP code for email verification
    const code = crypto.randomInt(100000, 1000000).toString();
    const expiresAt = new Date(Date.now() + 1000 * 60 * 15); // 15 mins

    await prisma.emailVerificationCode.create({
      data: {
        email: lowerEmail,
        code,
        expiresAt,
      },
    });

    await sendEmailOtp({
      to: lowerEmail,
      name,
      code,
    });

    return { success: true, userId: user.id };
  } catch (error) {
    console.error("Registration error:", error);
    return { success: false, error: "Something went wrong creating your account" };
  }
}

export async function resendVerificationCode(email: string) {
  try {
    const lowerEmail = email.toLowerCase().trim();
    const user = await prisma.user.findUnique({
      where: { email: lowerEmail },
    });

    if (!user) {
      return { success: false, error: "User not found" };
    }

    // Invalidate existing codes
    await prisma.emailVerificationCode.deleteMany({
      where: { email: lowerEmail },
    });

    const code = crypto.randomInt(100000, 1000000).toString();
    const expiresAt = new Date(Date.now() + 1000 * 60 * 15);

    await prisma.emailVerificationCode.create({
      data: {
        email: lowerEmail,
        code,
        expiresAt,
      },
    });

    await sendEmailOtp({
      to: lowerEmail,
      name: user.name,
      code,
    });

    return { success: true, message: "A new 6-digit code has been sent to your email." };
  } catch (error) {
    console.error("Resend verification code error:", error);
    return { success: false, error: "Failed to resend verification code" };
  }
}

export async function verifyEmailCode(email: string, code: string) {
  try {
    const lowerEmail = email.toLowerCase().trim();
    const cleanCode = code.trim();

    const record = await prisma.emailVerificationCode.findFirst({
      where: {
        email: lowerEmail,
        code: cleanCode,
      },
      orderBy: { createdAt: "desc" },
    });

    if (!record || record.expiresAt < new Date()) {
      return { success: false, error: "Invalid or expired 6-digit code. Please request a new one." };
    }

    // Mark user email verified
    await prisma.user.update({
      where: { email: lowerEmail },
      data: { emailVerified: new Date() },
    });

    // Delete used code
    await prisma.emailVerificationCode.deleteMany({
      where: { email: lowerEmail },
    });

    return { success: true };
  } catch (error) {
    console.error("Verify email code error:", error);
    return { success: false, error: "Failed to verify email" };
  }
}

export async function requestPasswordReset(email: string) {
  try {
    const parsed = forgotPasswordSchema.safeParse({ email });
    if (!parsed.success) {
      return { success: false, error: parsed.error.issues[0].message };
    }

    const user = await prisma.user.findUnique({
      where: { email: parsed.data.email.toLowerCase() },
    });

    if (!user) {
      return { success: true, message: "If an account exists for that email, a password reset link has been sent." };
    }

    const token = crypto.randomBytes(32).toString("hex");
    const expiresAt = new Date(Date.now() + 1000 * 60 * 60); // 1 hour

    await prisma.passwordResetToken.create({
      data: {
        email: user.email,
        token,
        expiresAt,
      },
    });

    const baseUrl = (process.env.NEXTAUTH_URL || process.env.AUTH_URL || "http://localhost:3000").replace(/\/$/, "");
    const resetUrl = `${baseUrl}/forgot-password?token=${token}`;

    await sendPasswordResetEmail({
      to: user.email,
      name: user.name,
      resetUrl,
    });

    return {
      success: true,
      message: "If an account exists for that email, a password reset link has been sent.",
    };
  } catch (error) {
    console.error("Password reset request error:", error);
    return { success: false, error: "Failed to process reset request" };
  }
}

export async function resetPassword(data: {
  token: string;
  password: string;
  confirmPassword: string;
}) {
  try {
    const parsed = resetPasswordSchema.safeParse(data);
    if (!parsed.success) {
      return { success: false, error: parsed.error.issues[0].message };
    }

    const resetRecord = await prisma.passwordResetToken.findUnique({
      where: { token: parsed.data.token },
    });

    if (!resetRecord || resetRecord.usedAt || resetRecord.expiresAt < new Date()) {
      return { success: false, error: "Invalid or expired reset token" };
    }

    const newHash = await bcrypt.hash(parsed.data.password, 10);

    await prisma.user.update({
      where: { email: resetRecord.email },
      data: { passwordHash: newHash },
    });

    await prisma.passwordResetToken.update({
      where: { id: resetRecord.id },
      data: { usedAt: new Date() },
    });

    return { success: true };
  } catch (error) {
    console.error("Password reset error:", error);
    return { success: false, error: "Failed to reset password" };
  }
}

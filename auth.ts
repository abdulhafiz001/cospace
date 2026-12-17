import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import Google from "next-auth/providers/google";
import { PrismaAdapter } from "@auth/prisma-adapter";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { authConfig } from "./auth.config";
import { loginSchema } from "@/lib/validations";

export const { handlers, auth, signIn, signOut } = NextAuth({
  ...authConfig,
  adapter: PrismaAdapter(prisma),
  session: { strategy: "jwt" },
  trustHost: true,
  providers: [
    ...(process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET
      ? [
          Google({
            clientId: process.env.GOOGLE_CLIENT_ID,
            clientSecret: process.env.GOOGLE_CLIENT_SECRET,
          }),
        ]
      : []),
    Credentials({
      id: "credentials",
      name: "Credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        const parsed = loginSchema.safeParse(credentials);
        if (!parsed.success) return null;

        const { email, password } = parsed.data;
        const user = await prisma.user.findUnique({
          where: { email: email.toLowerCase() },
        });

        if (!user || !user.passwordHash) return null;

        const isValid = await bcrypt.compare(password, user.passwordHash);
        if (!isValid) return null;

        return {
          id: user.id,
          name: user.name,
          email: user.email,
          image: user.image,
          role: user.role,
          verificationStatus: user.verificationStatus,
          onboardingCompleted: user.onboardingCompleted,
        };
      },
    }),
    Credentials({
      id: "email-otp",
      name: "Email Verification OTP",
      credentials: {
        email: { label: "Email", type: "email" },
        code: { label: "Code", type: "text" },
      },
      async authorize(credentials) {
        const rawEmail = typeof credentials?.email === "string" ? credentials.email : "";
        const rawCode = typeof credentials?.code === "string" ? credentials.code : "";
        const lowerEmail = rawEmail.trim().toLowerCase();
        const cleanCode = rawCode.trim();

        if (!lowerEmail || cleanCode.length !== 6) return null;

        const record = await prisma.emailVerificationCode.findFirst({
          where: {
            email: lowerEmail,
            code: cleanCode,
          },
          orderBy: { createdAt: "desc" },
        });

        if (!record || record.expiresAt < new Date()) return null;

        const user = await prisma.user.findUnique({
          where: { email: lowerEmail },
        });

        if (!user) return null;

        const updatedUser = await prisma.user.update({
          where: { id: user.id },
          data: { emailVerified: new Date() },
        });

        await prisma.emailVerificationCode.deleteMany({
          where: { email: lowerEmail },
        });

        return {
          id: updatedUser.id,
          name: updatedUser.name,
          email: updatedUser.email,
          image: updatedUser.image,
          role: updatedUser.role,
          verificationStatus: updatedUser.verificationStatus,
          onboardingCompleted: updatedUser.onboardingCompleted,
        };
      },
    }),
  ],
});

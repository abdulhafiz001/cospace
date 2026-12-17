import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD;
  const name = process.env.ADMIN_NAME?.trim() || "CoSpace Admin";

  if (!email || !password || password.length < 8) {
    console.error(
      "Usage: Set ADMIN_EMAIL and ADMIN_PASSWORD (min 8 chars) environment variables before running npm run db:create-admin"
    );
    process.exit(1);
  }

  const passwordHash = await bcrypt.hash(password, 12);

  const admin = await prisma.user.upsert({
    where: { email },
    update: {
      name,
      passwordHash,
      role: "ADMIN",
      verificationStatus: "VERIFIED",
      onboardingCompleted: true,
      emailVerified: new Date(),
    },
    create: {
      name,
      email,
      passwordHash,
      role: "ADMIN",
      verificationStatus: "VERIFIED",
      onboardingCompleted: true,
      emailVerified: new Date(),
    },
  });

  console.log(`Admin account ready: ${admin.email} (${admin.id})`);
}

main()
  .catch((e) => {
    console.error("Failed to create admin account:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

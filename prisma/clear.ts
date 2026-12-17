import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  console.log("Clearing all tables in CoSpace database...");

  await prisma.notification.deleteMany();
  await prisma.message.deleteMany();
  await prisma.meetupProposal.deleteMany();
  await prisma.conversation.deleteMany();
  await prisma.coLivingAgreement.deleteMany();
  await prisma.savedMatch.deleteMany();
  await prisma.verificationRequest.deleteMany();
  await prisma.emailVerificationCode.deleteMany();
  await prisma.passwordResetToken.deleteMany();
  await prisma.flatmateProfile.deleteMany();
  await prisma.session.deleteMany();
  await prisma.account.deleteMany();
  await prisma.verificationToken.deleteMany();
  await prisma.user.deleteMany();

  const remainingUsers = await prisma.user.count();
  console.log(`Database cleared successfully. Remaining users: ${remainingUsers}`);
}

main()
  .catch((e) => {
    console.error("Failed to clear database:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

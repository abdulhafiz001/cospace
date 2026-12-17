import React from "react";
import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import AdminSidebar from "./AdminSidebar";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await auth();
  const role = (session?.user as { role?: string })?.role;

  if (!session?.user?.id || role !== "ADMIN") {
    redirect("/admin/login");
  }

  // Re-verify ADMIN role against live database record
  const dbAdmin = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: { id: true, role: true },
  });

  if (!dbAdmin || dbAdmin.role !== "ADMIN") {
    redirect("/admin/login");
  }

  return (
    <div className="min-h-screen bg-[#0F172A] text-slate-100 flex flex-col md:flex-row">
      <AdminSidebar user={session.user} />
      <main className="flex-1 min-w-0 bg-[#0B1120] overflow-y-auto min-h-screen">
        {children}
      </main>
    </div>
  );
}

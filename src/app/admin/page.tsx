import { Suspense } from "react";
import { getAdminSession } from "@/lib/adminAuth";
import { AdminDashboard } from "./AdminDashboard";
import { AdminLogin } from "./AdminLogin";
import { AdminPageSkeleton } from "@/components/Skeletons";

async function AdminGate() {
  const session = await getAdminSession();
  if (!session) {
    return <AdminLogin />;
  }
  return <AdminDashboard adminUser={session.user} />;
}

export default function AdminPage() {
  return (
    <Suspense fallback={<AdminPageSkeleton />}>
      <AdminGate />
    </Suspense>
  );
}

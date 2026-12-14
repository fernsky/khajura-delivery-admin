import AdminPanelLayout from "@/components/admin-panel/admin-panel-layout";
import { UserHydration } from "@/components/providers/user-hydration";

import { validateRequest } from "@/lib/auth/validate-request";
import { Paths } from "@/lib/constants";
import { redirect } from "next/navigation";

export default async function DemoLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { user } = await validateRequest();

  if (!user) redirect(Paths.Login);
  return (
    <>
      <UserHydration user={user} />
      <AdminPanelLayout user={user}>{children}</AdminPanelLayout>
    </>
  );
}

import "server-only";
import { auth } from "@/lib/auth";
import { getHeadersSafely } from "@/lib/cached-auth-fns";

export async function getWorkspaces() {
  const headersList = await getHeadersSafely();

  const session = await auth.api.getSession({
    headers: headersList,
  });

  if (!session?.user) {
    return null;
  }

  const organizations = await auth.api.listOrganizations({
    headers: headersList,
  });

  const activeOrg = await auth.api.getFullOrganization({
    headers: headersList,
  });

  return {
    organizations: organizations || [],
    activeOrganization: activeOrg || null,
  };
}

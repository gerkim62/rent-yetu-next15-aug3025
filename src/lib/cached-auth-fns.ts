import "server-only";

import { headers } from "next/headers";
import { auth } from "./auth";
import { cache } from "react";
import { AccessControl } from "better-auth/plugins/access";

export const getServerSession = cache(async () =>
  auth.api.getSession({
    headers: await getHeadersSafely(),
  })
);

export const getHasPermission = cache(
  async (statements: AccessControl["statements"]) => {
    const requestHeaders = await getHeadersSafely();
    const hasPermission = await auth.api.hasPermission({
      headers: requestHeaders,
      body: {
        permissions: statements,
      },
    });

    return hasPermission;
  }
);

export const getActiveMember = cache(async () => {
  const activeMember = await auth.api.getActiveMember({
    headers: await getHeadersSafely(),
  });

  return activeMember;
});

async function getHeadersSafely() {
  try {
    return await headers();
  } catch (_error) {
    // console.log("gracefully handling headers error", _error);
    // During prerendering, headers() throws an error
    // Return empty headers object as fallback
    return new Headers();
  }
}

export { getHeadersSafely };

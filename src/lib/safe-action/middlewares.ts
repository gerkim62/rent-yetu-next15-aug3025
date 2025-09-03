import "server-only";

import { AccessControl } from "better-auth/plugins/access";
import { createMiddleware } from "next-safe-action";
import {
  getActiveMember,
  getHasPermission,
  getServerSession,
} from "../cached-auth-fns";

export const authenticate = createMiddleware().define(async ({ next }) => {
  // Execute auth calls in parallel for better performance
  const session = await getServerSession();

  return next({
    ctx: {
      session,
    },
  });
});

export const authorize = function (statements: AccessControl["statements"]) {
  return createMiddleware().define(async ({ next }) => {
    try {
      console.log("Authorizing user...", statements);

      const hasPermissionPromise = getHasPermission(statements);
      const organizationPromise = getActiveMember();

      console.log("promises loading");

      const [permitted, organization] = await Promise.all([
        hasPermissionPromise,
        organizationPromise,
      ]);

      return next({
        ctx: {
          permitted,
          organization,
        },
      });
    } catch (error) {
      console.error("Authorization error:", error);
      // For authorization errors, return a safe default state
      // rather than throwing to prevent breaking the middleware chain
      return next({
        ctx: {
          permitted: false,
          organization: null,
        },
      });
    }
  });
};


import "server-only";

import { createMiddleware } from "next-safe-action";
import {
  getActiveMember,
  getHasPermission,
  getServerSession,
} from "../cached-auth-fns";
import { StatementsInput } from "../permissions";

export const authenticate = createMiddleware().define(async ({ next }) => {
  // Execute auth calls in parallel for better performance
  const session = await getServerSession();

  return next({
    ctx: {
      session,
    },
  });
});

export const authorize = function (inputStatements: StatementsInput) {
  return createMiddleware().define(async ({ next }) => {
    try {
      console.log("Authorizing user...", inputStatements);

      const hasPermissionPromise = getHasPermission(inputStatements);
      const organizationPromise = getActiveMember();

      console.log("authorization promises loading");

      const [permitted, organization] = await Promise.all([
        hasPermissionPromise,
        organizationPromise,
      ]);

      console.log("Authorization results:", {
        permitted,
        organization,
      });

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
      throw error;
    }
  });
};


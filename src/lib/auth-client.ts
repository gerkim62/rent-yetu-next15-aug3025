import { organizationClient } from "better-auth/client/plugins";
import { createAuthClient } from "better-auth/react";
import { roles, ac } from "./permissions";

export const authClient = createAuthClient({
  plugins: [
    organizationClient({
      ac,
      roles,
    }),
  ],
});

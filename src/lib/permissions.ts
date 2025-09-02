import { createAccessControl } from "better-auth/plugins/access";

/**
 * make sure to use `as const` so typescript can infer the type correctly
 */
const statement = {
  property: ["write", "read"],
} as const;

const ac = createAccessControl(statement);

const viewer = ac.newRole({
  property: ["read"],
});

const roles = {
  viewer,
} as const;

export { ac, roles };

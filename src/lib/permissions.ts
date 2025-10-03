import { toMutable } from "@/types/utils";
import { createAccessControl } from "better-auth/plugins/access";
import { defaultStatements } from "better-auth/plugins/organization/access";

/**
 * make sure to use `as const` so typescript can infer the type correctly
 */
const statement = {
  property: ["write", "read"],
  activity: ["read"],
  expense: ["write", "read"],
  maintenance: ["write", "read"],
  unit: ["write", "read"],
} as const;

// how to accept sth like { activity: ["view"] }
// Define an input type that:
// - allows a subset of resources (Partial)
// - constrains each resource's actions to the allowed literals inferred from `statement`
type Statements = typeof statement;
export type StatementsInput = Partial<{
  [K in keyof Statements]: readonly Statements[K][number][];
}>;

const ac = createAccessControl(statement);

const owner = ac.newRole({ ...defaultStatements, ...toMutable(statement) });
const viewer = ac.newRole({
  property: ["read"],
  maintenance: ["read"],
  unit: ["read"],
});

const roles = {
  owner,
  viewer,
} as const;

export { ac, roles };


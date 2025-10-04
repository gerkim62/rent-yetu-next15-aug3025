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

/**
 * ============================================================================
 * ROLES CONFIGURATION - SINGLE SOURCE OF TRUTH
 * ============================================================================
 * 
 * This is the centralized location for all role definitions in the application.
 * When you add, remove, or modify roles, update ONLY this file and the changes
 * will automatically propagate throughout the entire application.
 * 
 * HOW TO ADD A NEW ROLE:
 * ----------------------
 * 1. Create the role using ac.newRole() above (e.g., const editor = ac.newRole({...}))
 * 2. Add the role to the `roles` object below
 * 3. Add the role to the `roleMetadata` array with id, label, and description
 * 4. Add the role id to the `ROLE_NAMES` array (keep in sync with roleMetadata)
 * 5. (Optional) Update the `getRoleBadgeVariant()` function if you need custom styling
 * 
 * NOTE: A runtime check in development mode will warn you if ROLE_NAMES 
 *       and roleMetadata get out of sync!
 * 
 * EXAMPLE - Adding an "editor" role:
 * ----------------------------------
 * // 1. Define the role permissions
 * const editor = ac.newRole({
 *   property: ["read", "write"],
 *   maintenance: ["read", "write"],
 *   unit: ["read"],
 * });
 * 
 * // 2. Add to roles object
 * const roles = {
 *   owner,
 *   viewer,
 *   editor, // <-- Add here
 * } as const;
 * 
 * // 3. Add to roleMetadata
 * export const roleMetadata = [
 *   { id: "owner", label: "Owner", description: "Full access" },
 *   { id: "viewer", label: "Viewer", description: "Read-only access" },
 *   { id: "editor", label: "Editor", description: "Can edit properties" }, // <-- Add here
 * ] as const;
 * 
 * // 4. Add to ROLE_NAMES
 * export const ROLE_NAMES = ["owner", "viewer", "editor"] as const; // <-- Add here
 * 
 * // 5. (Optional) Update badge variant
 * export function getRoleBadgeVariant(role: string): "default" | "secondary" | "outline" {
 *   if (role === "owner") return "default";
 *   if (role === "editor") return "outline";
 *   return "secondary";
 * }
 * 
 * That's it! The new role will automatically appear in:
 * - Invite member dialog checkboxes
 * - Edit member roles dialog
 * - Member list badges
 * - Invitation list badges
 * - All Zod validation schemas
 * 
 * ============================================================================
 */

const roles = {
  owner,
  viewer,
} as const;

// Role metadata for UI display - SINGLE SOURCE OF TRUTH
// When adding a new role, add it here with id, label, and description
export const roleMetadata = [
  { id: "owner", label: "Owner", description: "Full access to all resources" },
  { id: "viewer", label: "Viewer", description: "Read-only access to resources" },
] as const;

// Extract role IDs as a tuple for Zod enum
// NOTE: Keep this in sync with roleMetadata IDs above
export const ROLE_NAMES = ["owner", "viewer"] as const;

// Runtime validation to ensure ROLE_NAMES matches roleMetadata
if (process.env.NODE_ENV === "development") {
  const metadataIds = roleMetadata.map(r => r.id);
  const namesMatch = ROLE_NAMES.length === metadataIds.length && 
    ROLE_NAMES.every((name, i) => name === metadataIds[i]);
  if (!namesMatch) {
    console.error("❌ ROLE_NAMES does not match roleMetadata IDs!");
    console.error("ROLE_NAMES:", ROLE_NAMES);
    console.error("roleMetadata IDs:", metadataIds);
  }
}

// Type helper to extract valid role names
export type RoleName = typeof ROLE_NAMES[number];

// Helper function to get badge variant based on role
export function getRoleBadgeVariant(role: string): "default" | "secondary" {
  return role === "owner" ? "default" : "secondary";
}

// Helper function to get role label
export function getRoleLabel(roleId: string): string {
  const role = roleMetadata.find((r) => r.id === roleId);
  return role?.label || roleId;
}

export { ac, roles };


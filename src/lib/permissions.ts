import { toMutable } from "@/types/utils";
import { createAccessControl } from "better-auth/plugins/access";
import { defaultStatements } from "better-auth/plugins/organization/access";

/**
 * make sure to use `as const` so typescript can infer the type correctly
 */
const statement = {
  property: ["manage", "read"],
  workspace: ["manage", "read"],
  tenant: ["manage", "read"],
  rent: ["manage", "read"],
  payment: ["manage", "read"],
  discount: ["manage", "read"],
  activity: ["read"],
  expense: ["manage", "read"],
  maintenance: ["manage", "read"],
  unit: ["manage", "read"],
  sms: ["manage", "read"],
  document: ["manage", "read"],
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

// ============================================================================
// ROLE DEFINITIONS - Granular, Composable Roles
// ============================================================================

// 1. SUPER ADMIN - Complete control
const superAdmin = ac.newRole({
  ...defaultStatements,
  ...toMutable(statement),
});

// 2. WORKSPACE ADMINISTRATION
const workspaceAdmin = ac.newRole({
  ...defaultStatements,
  workspace: ["manage", "read"],
  activity: ["read"],
  property: [],
  tenant: [],
  rent: [],
  payment: [],
  discount: [],
  expense: [],
  maintenance: [],
  unit: [],
  sms: [],
  document: [],
});

const workspaceViewer = ac.newRole({
  workspace: ["read"],
});

// 3. PROPERTY MANAGEMENT
const propertyManager = ac.newRole({
  property: ["manage", "read"],
  unit: ["manage", "read"],
  document: [],
});

const propertyViewer = ac.newRole({
  property: ["read"],
  unit: ["read"],
  document: [],
});

// 4. TENANT MANAGEMENT
const tenantManager = ac.newRole({
  tenant: ["manage", "read"],
  document: ["manage", "read"],
});

const tenantViewer = ac.newRole({
  tenant: ["read"],
  document: ["read"],
});

// 5. FINANCIAL MANAGEMENT
const financialManager = ac.newRole({
  rent: ["manage", "read"],
  payment: ["manage", "read"],
  discount: ["manage", "read"],
  document: [],
});

const rentManager = ac.newRole({
  rent: ["manage", "read"],
  document: [],
});

const paymentRecorder = ac.newRole({
  payment: ["manage", "read"],
  discount: ["manage", "read"],
  document: [],
});

const financialViewer = ac.newRole({
  rent: ["read"],
  payment: ["read"],
  discount: ["read"],
  document: [],
});

// 6. MAINTENANCE & OPERATIONS
const maintenanceManager = ac.newRole({
  maintenance: ["manage", "read"],
  expense: ["manage", "read"],
  document: [],
});

const maintenanceViewer = ac.newRole({
  maintenance: ["read"],
  expense: ["read"],
  document: [],
});

const communicationManager = ac.newRole({
  sms: ["manage", "read"],
  document: [],
});

// 8. DOCUMENT MANAGEMENT
const documentManager = ac.newRole({
  document: ["manage", "read"],
});

const documentViewer = ac.newRole({
  document: ["read"],
});

// 7. AUDIT & REPORTING
const activityAuditor = ac.newRole({
  activity: ["read"],
  document: [],
});

const fullViewer = ac.newRole({
  property: ["read"],
  workspace: ["read"],
  tenant: ["read"],
  rent: ["read"],
  payment: ["read"],
  discount: ["read"],
  maintenance: ["read"],
  unit: ["read"],
  expense: ["read"],
  activity: ["read"],
  document: ["read"],
});

/**
 * ============================================================================
 * ROLES CONFIGURATION - SINGLE SOURCE OF TRUTH
 * ============================================================================
 *
 * This is the centralized location for all role definitions in the application.
 *
 * ROLE PHILOSOPHY: Composable, Granular Roles
 * --------------------------------------------
 * Users can have MULTIPLE roles. Roles are designed to be:
 * - Single-purpose (each controls one domain)
 * - Composable (combine roles for custom permission sets)
 * - Granular (fine-grained access control)
 *
 * ROLE CATEGORIES:
 * ----------------
 * 1. Super Admin:      Complete system control
 * 2. Workspace:        Workspace and member management
 * 3. Property:         Property and unit management
 * 4. Tenant:           Tenant and tenancy management
 * 5. Financial:        Rent, payments, and discounts
 * 6. Maintenance:      Maintenance requests and expenses
 * 7. Audit:            Activity logs and reporting
 *
 * COMMON ROLE COMBINATIONS:
 * -------------------------
 * - Property Owner:        super-admin
 * - Property Manager:      property-manager + tenant-manager + rent-manager + maintenance-manager
 * - Leasing Agent:         tenant-manager + property-viewer + payment-recorder
 * - Accountant:            financial-manager + full-viewer
 * - Maintenance Staff:     maintenance-manager + property-viewer + tenant-viewer
 * - Front Desk:            payment-recorder + tenant-viewer + property-viewer
 * - Auditor:               activity-auditor + full-viewer
 * - Investor:              full-viewer
 *
 * HOW TO ADD A NEW ROLE:
 * ----------------------
 * 1. Define the role permissions above using ac.newRole({...})
 * 2. Add the role to the `roles` object with a kebab-case key
 * 3. Add the role to the `roleMetadata` array with id, label, and description
 * 4. (Optional) Update getRoleBadgeVariant() for custom badge styling
 *
 * EXAMPLE - Adding a "reports-viewer" role:
 * ------------------------------------------
 * // 1. Define the role permissions
 * const reportsViewer = ac.newRole({
 *   activity: ["read"],
 *   property: ["read"],
 *   tenant: ["read"],
 *   payment: ["read"],
 * });
 *
 * // 2. Add to roles object
 * const roles = {
 *   ...existingRoles,
 *   "reports-viewer": reportsViewer, // <-- Add here
 * } as const;
 *
 * // 3. Add to roleMetadata
 * export const roleMetadata = [
 *   ...existingMetadata,
 *   {
 *     id: "reports-viewer",
 *     label: "Reports Viewer",
 *     description: "View reports and analytics"
 *   },
 * ] as const;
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
  "super-admin": superAdmin,
  "workspace-admin": workspaceAdmin,
  "workspace-viewer": workspaceViewer,
  "property-manager": propertyManager,
  "property-viewer": propertyViewer,
  "tenant-manager": tenantManager,
  "tenant-viewer": tenantViewer,
  "financial-manager": financialManager,
  "rent-manager": rentManager,
  "payment-recorder": paymentRecorder,
  "financial-viewer": financialViewer,
  "maintenance-manager": maintenanceManager,
  "maintenance-viewer": maintenanceViewer,
  "activity-auditor": activityAuditor,
  "full-viewer": fullViewer,
  "communication-manager": communicationManager,
  "document-manager": documentManager,
  "document-viewer": documentViewer,
} as const;

// Role metadata for UI display - SINGLE SOURCE OF TRUTH
// When adding a new role, ONLY add it here with id, label, and description
// ROLE_NAMES will be automatically derived from this!
export const roleMetadata = [
  // Super Admin
  {
    id: "super-admin",
    label: "Super Admin",
    description: "Complete control over all resources",
    autoEnables: [
      "workspace-admin",
      "workspace-viewer",
      "property-manager",
      "property-viewer",
      "tenant-manager",
      "tenant-viewer",
      "financial-manager",
      "rent-manager",
      "payment-recorder",
      "financial-viewer",
      "maintenance-manager",
      "maintenance-viewer",
      "activity-auditor",
      "full-viewer",
      "communication-manager",
      "document-manager",
      "document-viewer",
    ] as const,
  },

  // Workspace Administration
  {
    id: "workspace-admin",
    label: "Workspace Admin",
    description: "Manage workspace settings and members",
    autoEnables: ["workspace-viewer", "activity-auditor"] as const,
  },
  {
    id: "workspace-viewer",
    label: "Workspace Viewer",
    description: "View workspace information",
    autoEnables: [] as const,
  },

  // Property Management
  {
    id: "property-manager",
    label: "Property Manager",
    description: "Manage properties and units",
    autoEnables: ["property-viewer"] as const,
  },
  {
    id: "property-viewer",
    label: "Property Viewer",
    description: "View property information",
    autoEnables: [] as const,
  },

  // Tenant Management
  {
    id: "tenant-manager",
    label: "Tenant Manager",
    description: "Manage tenants and tenancies",
    autoEnables: ["tenant-viewer"] as const,
  },
  {
    id: "tenant-viewer",
    label: "Tenant Viewer",
    description: "View tenant information",
    autoEnables: [] as const,
  },

  // Financial Management
  {
    id: "financial-manager",
    label: "Financial Manager",
    description: "Manage rent, payments, and discounts",
    autoEnables: [
      "rent-manager",
      "payment-recorder",
      "financial-viewer",
    ] as const,
  },
  {
    id: "rent-manager",
    label: "Rent Manager",
    description: "Set and update rental rates",
    autoEnables: ["financial-viewer"] as const,
  },
  {
    id: "payment-recorder",
    label: "Payment Recorder",
    description: "Record payments and apply discounts",
    autoEnables: ["financial-viewer"] as const,
  },
  {
    id: "financial-viewer",
    label: "Financial Viewer",
    description: "View financial information",
    autoEnables: [] as const,
  },

  // Maintenance & Operations
  {
    id: "maintenance-manager",
    label: "Maintenance Manager",
    description: "Manage maintenance requests and expenses",
    autoEnables: ["maintenance-viewer"] as const,
  },
  {
    id: "maintenance-viewer",
    label: "Maintenance Viewer",
    description: "View maintenance and expense information",
    autoEnables: [] as const,
  },

  // Audit & Reporting
  {
    id: "activity-auditor",
    label: "Activity Auditor",
    description: "View audit logs and system activity",
    autoEnables: [] as const,
  },
  {
    id: "full-viewer",
    label: "Full Viewer",
    description: "Read-only access to all resources",
    autoEnables: [
      "workspace-viewer",
      "property-viewer",
      "tenant-viewer",
      "financial-viewer",
      "maintenance-viewer",
      "activity-auditor",
      "document-viewer",
    ] as const,
  },

  // Document Management
  {
    id: "document-manager",
    label: "Document Manager",
    description: "Manage documents and file uploads",
    autoEnables: ["document-viewer"] as const,
  },
  {
    id: "document-viewer",
    label: "Document Viewer",
    description: "View and download documents",
    autoEnables: [] as const,
  },
] as const;

// Automatically extract role IDs as a tuple for Zod enum
// This is derived from roleMetadata, so you never need to update it manually!
export const ROLE_NAMES = roleMetadata.map(r => r.id);

// Type helper to extract valid role names from roleMetadata
export type RoleName = typeof roleMetadata[number]["id"];

// Helper function to get badge variant based on role
export function getRoleBadgeVariant(role: string): "default" | "secondary" | "outline" | "destructive" {
  if (role === "super-admin") return "default";
  if (role.includes("admin") || role.includes("manager")) return "outline";
  if (role.includes("viewer") || role.includes("auditor")) return "secondary";
  return "secondary";
}

// Helper function to get role label
export function getRoleLabel(roleId: string): string {
  const role = roleMetadata.find((r) => r.id === roleId);
  return role?.label || roleId;
}

// Helper function to expand roles with their auto-enabled roles
export function expandRolesWithAutoEnabled(roleIds: readonly string[]): string[] {
  const expandedRoles = new Set<string>();
  const rolesToProcess = [...roleIds];
  
  while (rolesToProcess.length > 0) {
    const currentRole = rolesToProcess.shift();
    if (!currentRole || expandedRoles.has(currentRole)) continue;
    
    expandedRoles.add(currentRole);
    
    const roleMetaData = roleMetadata.find((r) => r.id === currentRole);
    if (roleMetaData?.autoEnables) {
      rolesToProcess.push(...roleMetaData.autoEnables);
    }
  }
  
  return Array.from(expandedRoles);
}

// Helper function to get auto-enabled roles for a specific role
export function getAutoEnabledRoles(roleId: string): readonly string[] {
  const role = roleMetadata.find((r) => r.id === roleId);
  return role?.autoEnables || [];
}

export { ac, roles };


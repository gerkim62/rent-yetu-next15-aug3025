# Export Functionality Report - Rent Yetu

**Generated:** October 4, 2025  
**Status Overview:** Following the pattern established in Properties export

---

## ✅ Completed Export Implementation

### 1. **Properties**

- **Status:** ✅ Fully Implemented
- **Location:** `src/features/properties/`
- **Files:**
  - Action: `actions/export-properties.ts`
  - Component: `components/export-properties.tsx`
  - Page Integration: `src/app/(app)/properties/page.tsx`
- **Export Fields:**
  - Property ID
  - Property Name
  - Location
  - Total Units
  - Occupied Units
  - Vacant Units
  - Occupancy Rate
  - Monthly Revenue (Ksh)
  - Created At
- **Caching:** ✅ Implemented with `"use cache"` and `enrollToCaching`
- **Notes:** Exports properties with calculated metrics including occupancy and revenue

---

## 🔴 Missing Export Implementations

### 2. **Units**

- **Status:** ❌ Not Implemented
- **Priority:** 🔥 HIGH
- **Current Page:** `src/app/(app)/units/page.tsx`
- **Schema:** `prisma/unit.prisma`
- **Suggested Location:**
  - Action: `src/features/units/actions/export-units.ts`
  - Component: `src/features/units/components/export-units.tsx`
- **Recommended Export Fields:**
  - Unit ID
  - Unit Name
  - Property Name
  - Property Location
  - Current Rent (Ksh)
  - Tenant Name (if occupied)
  - Tenant Phone (if occupied)
  - Tenant Email (if occupied)
  - Occupancy Status (Occupied/Vacant)
  - Tenancy Start Date (if occupied)
  - Created At
  - Updated At
- **Data Requirements:**
  - Join with Property for property details
  - Join with Tenancy (where removedAt is null) for active tenancies
  - Join with Tenant through Tenancy for tenant info
  - Join with Rent for current rent amount
- **Notes:** High value for landlords to export full unit inventory with tenant assignments

---

### 3. **Tenants**

- **Status:** ❌ Not Implemented
- **Priority:** 🔥 HIGH
- **Current Page:** `src/app/(app)/tenants/page.tsx`
- **Schema:** `prisma/tenant.prisma`, `prisma/tenancy.prisma`
- **Suggested Location:**
  - Action: `src/features/tenants/actions/export-tenants.ts`
  - Component: `src/features/tenants/components/export-tenants.tsx`
- **Recommended Export Fields:**
  - Tenant ID
  - Tenant Name
  - Phone
  - Email
  - Property Name (if active)
  - Unit Name (if active)
  - Monthly Rent (Ksh)
  - Balance (Ksh) - positive for arrears, negative for advance
  - Last Payment Amount (Ksh)
  - Last Payment Date
  - Last Payment Method
  - Last Payment Reference
  - Tenancy Status (Active/Inactive)
  - Tenancy Start Date
  - Created At
- **Data Requirements:**
  - Join with Tenancy (filter removedAt null for active)
  - Join with Unit through Tenancy
  - Join with Property through Unit
  - Join with Rent for rent amount
  - Join with Transaction for payment history and balance calculation
- **Notes:** Critical for tenant management, contact lists, and payment tracking

---

### 4. **Payments (Transactions)**

- **Status:** ❌ Not Implemented
- **Priority:** 🔥 HIGH
- **Current Page:** `src/app/(app)/payments/page.tsx`
- **Schema:** `prisma/transaction.prisma`
- **Suggested Location:**
  - Action: `src/features/payments/actions/export-payments.ts`
  - Component: `src/features/payments/components/export-payments.tsx`
- **Recommended Export Fields:**
  - Transaction ID
  - Tenant Name
  - Tenant Phone
  - Tenant Email
  - Property Name
  - Unit Name
  - Amount (Ksh)
  - Paid At (Date)
  - Paid At (Time)
  - Payment Method
  - Transaction Type (Real/Virtual)
  - Reference
  - Description
  - Created At
- **Data Requirements:**
  - Join with Tenancy
  - Join with Tenant through Tenancy
  - Join with Unit through Tenancy
  - Join with Property through Unit
- **Notes:** Essential for accounting, financial reporting, and reconciliation

---

### 5. **Expenses**

- **Status:** ❌ Not Implemented
- **Priority:** 🔥 MEDIUM-HIGH
- **Current Page:** `src/app/(app)/expenses/page.tsx`
- **Schema:** `prisma/expense.prisma`
- **Suggested Location:**
  - Action: `src/features/expenses/actions/export-expenses.ts`
  - Component: `src/features/expenses/components/export-expenses.tsx`
- **Recommended Export Fields:**
  - Expense ID
  - Description
  - Amount (Ksh)
  - Date
  - Added By (User Name)
  - Added By (User Email)
  - Affected Properties (comma-separated)
  - Affected Units (comma-separated with property context)
  - Created At
  - Updated At
- **Data Requirements:**
  - Join with User (addedBy)
  - Join with Property (many-to-many relation)
  - Join with Unit (many-to-many relation)
  - Join with Property through Unit for full context
- **Notes:** Important for expense tracking, tax reporting, and profit/loss calculations

---

### 6. **Maintenance Requests**

- **Status:** ❌ Not Implemented
- **Priority:** 🔥 MEDIUM
- **Current Page:** `src/app/(app)/maintenance-requests/page.tsx`
- **Schema:** `prisma/maintenanceRequest.prisma`
- **Suggested Location:**
  - Action: `src/features/maintenance-requests/actions/export-maintenance-requests.ts`
  - Component: `src/features/maintenance-requests/components/export-maintenance-requests.tsx`
- **Recommended Export Fields:**
  - Request ID
  - Title
  - Description
  - Status (Pending/In Progress/Completed/Cancelled)
  - Cost (Ksh)
  - Affected Properties (comma-separated)
  - Affected Units (comma-separated with property context)
  - Created At
  - Updated At
- **Data Requirements:**
  - Join with Property (many-to-many relation)
  - Join with Unit (many-to-many relation)
  - Join with Property through Unit for full context
- **Notes:** Useful for maintenance tracking, cost analysis, and service provider management

---

### 7. **Activity Log**

- **Status:** ❌ Not Implemented
- **Priority:** 🔥 LOW-MEDIUM
- **Current Page:** `src/app/(app)/activity-log/page.tsx`
- **Schema:** `prisma/activity.prisma`
- **Suggested Location:**
  - Action: `src/features/activity-log/actions/export-activities.ts`
  - Component: `src/features/activity-log/components/export-activities.tsx`
- **Recommended Export Fields:**
  - Activity ID
  - Action (full text)
  - Status (Succeeded/Failed/Unauthorized)
  - Entity Type
  - Entity ID
  - User Name
  - User Email
  - Organization Name
  - Timestamp
  - Created At
- **Data Requirements:**
  - Join with User
  - Join with Organization
- **Notes:** Important for audit trails, compliance, and security monitoring. Less urgent than financial exports.

---

### 8. **Rent History**

- **Status:** ❌ Not Implemented (No UI page exists)
- **Priority:** 🔥 LOW
- **Current Page:** None (data exists but no dedicated page)
- **Schema:** `prisma/rent.prisma`
- **Suggested Location:**
  - Action: `src/features/rent/actions/export-rent-history.ts`
  - Component: `src/features/rent/components/export-rent-history.tsx`
- **Recommended Export Fields:**
  - Rent ID
  - Unit Name
  - Property Name
  - Amount (Ksh)
  - Valid From
  - Valid Until
  - Duration (calculated)
  - Created At
  - Updated At
- **Data Requirements:**
  - Join with Unit
  - Join with Property through Unit
- **Notes:** Useful for rent increase tracking and historical analysis. Currently has no dedicated UI page.

---

## 📋 Implementation Priority Recommendation

### Phase 1 (Critical - Financial Data)

1. **Payments/Transactions** - Most critical for accounting and financial reporting
2. **Tenants** - Essential for contact management and payment tracking
3. **Units** - Core inventory management

### Phase 2 (Important - Operational Data)

4. **Expenses** - Important for P&L and tax reporting
5. **Maintenance Requests** - Operational tracking and cost analysis

### Phase 3 (Nice to Have - Audit & Analytics)

6. **Activity Log** - Audit and compliance
7. **Rent History** - Historical analysis (low priority as no UI exists)

---

## 🔧 Implementation Pattern (Based on Properties Export)

For each export implementation, follow this pattern:

### 1. **Action File** (`features/<feature>/actions/export-<entity>.ts`)

```typescript
"use server";

import actionClient from "@/lib/safe-action";
import { authorize } from "@/lib/safe-action/middlewares";
import { prisma } from "@/lib/prisma";
import { enrollToCaching } from "@/services/caching/utils";

async function fetch<Entity>WithCaching({
  organizationId,
  // other params
}: {
  organizationId: string;
  // other params
}) {
  "use cache";
  enrollToCaching({
    model: "<ModelName>",
    orgId: organizationId,
  });

  return await prisma.<entity>.findMany({
    where: {
      organizationId,
    },
    select: {
      // fields needed for export
    },
  });
}

export const export<Entity> = actionClient
  .use(
    authorize({
      <entity>: ["read"],
    })
  )
  .action(async ({ ctx }) => {
    const data = await fetch<Entity>WithCaching({
      organizationId: ctx.organization.organizationId,
    });

    // Transform into export format
    const formatted = data.map((item) => ({
      // CSV-friendly field names
    }));

    return {
      success: true,
      message: "<Entity> exported successfully",
      payload: formatted,
      pagination: false,
      logged: false,
    };
  });
```

### 2. **Component File** (`features/<feature>/components/export-<entity>.tsx`)

```typescript
"use client";

import ExportCSV from "@/shared/components/export-csv";
import { export<Entity> } from "../actions/export-<entity>";

export function Export<Entity>() {
  const getData = async () => {
    const result = await export<Entity>();

    if (!result?.data?.success || !result.data.payload) {
      return {
        success: false as const,
        message: result?.data?.message || "Failed to fetch <entity> for export",
      };
    }

    return {
      success: true as const,
      data: result.data.payload,
    };
  };

  return (
    <ExportCSV
      getData={getData}
      filename={`<entity>-${new Date().toISOString().split("T")[0]}.csv`}
      variant="outline"
      size="sm"
    />
  );
}
```

### 3. **Page Integration**

Add the export component to the page's card header:

```typescript
<CardHeader>
  <div className="flex items-center justify-between">
    <div>
      <CardTitle>...</CardTitle>
      <CardDescription>...</CardDescription>
    </div>
    <Export<Entity> />
  </div>
</CardHeader>
```

---

## ✅ Checklist for Each Implementation

- [ ] Create action file with caching
- [ ] Create component file
- [ ] Integrate into page
- [ ] Test export with real data
- [ ] Verify CSV formatting
- [ ] Check permissions/authorization
- [ ] Run lint: `pnpm lint`
- [ ] Build project: `pnpm build`
- [ ] Test caching behavior
- [ ] Verify no TypeScript errors

---

## 🔒 Security & Performance Considerations

1. **Authorization:** All exports use `authorize` middleware to check permissions
2. **Caching:** All exports use `"use cache"` and `enrollToCaching` for performance
3. **Organization Scoping:** All queries filter by `organizationId` to ensure data isolation
4. **Type Safety:** No use of `any`, `as`, `!`, or `@ts-ignore` - strict type checking
5. **Error Handling:** Proper error messages returned to client
6. **CSV Safety:** The `ExportCSV` component handles escaping and formatting

---

## 📊 Data Volume Estimates

Based on typical property management usage:

| Table        | Est. Records | Export Complexity | Data Size    |
| ------------ | ------------ | ----------------- | ------------ |
| Properties   | 10-50        | Low               | Small        |
| Units        | 50-500       | Low               | Small-Medium |
| Tenants      | 50-500       | Medium            | Medium       |
| Payments     | 500-10,000+  | Medium            | Large        |
| Expenses     | 100-1,000    | Medium            | Small-Medium |
| Maintenance  | 100-1,000    | Medium            | Small-Medium |
| Activity Log | 10,000+      | Low               | Large        |
| Rent History | 500-5,000    | Low               | Small-Medium |

**Note:** Consider pagination or date filters for large exports (Payments, Activity Log)

---

## 🎯 Next Steps

1. **Immediate:** Implement Payments export (highest business value)
2. **This Sprint:** Complete Tenants and Units exports
3. **Next Sprint:** Implement Expenses and Maintenance Requests
4. **Future:** Activity Log and Rent History as needed

---

**End of Report**

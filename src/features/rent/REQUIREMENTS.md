# Rent Feature Requirements

Status: Draft
Last Updated: 2025-09-15

## IMPORTANT

Per user instruction: Do NOT change database schema without explicit approval. Current `Rent` model and relations will be treated as-is. Any identified schema gaps will be documented under "Open Questions / Potential Enhancements" for future approval.

## Goals

Provide a UI for:

1. Viewing historical and scheduled rent price changes per unit (and aggregated by property).
2. Scheduling future rent changes for:
   - Entire property (all units) OR
   - Selected subset of units
3. Editing ONLY the amount of historical rent entries (with warning). Effective date (validFrom) is immutable after initial creation.
4. Enforcing that newly scheduled rent changes have a future effective date.
5. Preventing modification of effective date post-creation (except by manual DB intervention; UI will not offer it).
6. Clear warnings / audit-friendly messaging.

## Non-Goals (Initial Phase)

- Prorated rent calculations.
- Overlapping interval validation beyond simple ordering (advanced conflict resolution).

## Data Model (As-Is Reference)

```
model Rent {
   id         Int      @id @default(autoincrement())
   unit       Unit     @relation(fields: [unitId], references: [id])
   unitId     Int
   amount     Float
   validFrom  DateTime
   validUntil DateTime?
   createdAt  DateTime @default(now())
   updatedAt  DateTime @updatedAt
   @@unique([unitId, validFrom])
   @@index([unitId, validFrom])
}

model Unit {
   id          Int      @id @default(autoincrement())
   name        String
   rentHistory Rent[]
   property    Property @relation(fields: [propertyId], references: [id])
   propertyId  Int
}
```

NOTE: Schema updated to one-to-many (each rent entry is for exactly one unit). Bulk scheduling will insert one row per unit.

## Core Concepts

- A `Rent` record with multiple linked units represents a synchronized rent change applied to those units.
- Historical chain: Ordering by `validFrom` ascending per unit.
- Active rent at date D: last rent where `validFrom <= D` and (`validUntil IS NULL OR validUntil > D`). (UI may need computed logic; not persisted.)
- When scheduling a new future rent for selected units, we do NOT retroactively set `validUntil` on previous entries automatically in this phase (unless easy). We will optionally (configurable) close previous record's `validUntil` to (new.validFrom) for cleaner timeline. (Flag: `closePrevious` default true.)

## User Flows

### 1. View Rent History

- Navigate to /rent page.
- Default property selector (if multiple properties; else auto-selected).
- Table: columns [Units (badge count or single name), Amount, Effective From, Effective Until (derived or explicit), Applied Units (#), Created At, Actions].
- Expand row / click to view unit breakdown (list of unit names) in a popover or drawer.
- Inline edit icon only for historical rows (validFrom < now()).

### 2. Schedule Rent Change (Bulk)

- Trigger via primary CTA: "Schedule Rent Change".
- Drawer / Dialog with tabs:
  - Property-wide: Apply to all units of property.
  - Selected Units: Multi-select units (with search, checkboxes).
- Inputs: Amount (number), Effective Date (date picker restricted: > today), Optional toggle: Close previous period (default ON, disabled explanatory tooltip if conflicting conditions).
- On submit: safe action `scheduleRentChange`.
- Success toast, optimistic refresh of table.

### 3. Edit Historical Amount

- Action: pencil icon inline or row menu.
- Restriction: Only if `validFrom < now()`.
- Modal: Displays immutable fields (effective date) + editable amount.
- Warning banner: "Editing historical rent can affect reporting. Continue?" Confirmation step.

### 4. Validation & Warnings

- Future date enforcement: client + server (Zod + runtime check).
- Immutable date: server rejects update attempts on `validFrom`.
- Overlap note (non-blocking): If overlapping future entries detected (multiple future rents with different amounts for same unit), show a passive warning badge in the table row.

## API / Actions (Planned)

1. listRentHistory
   Input: { propertyId: number, page?: number, pageSize?: number, unitIds?: number[] }
   Output: { items: RentHistoryRow[], meta }
2. scheduleRentChange
   Input: { propertyId: number, unitIds?: number[], amount: number, effectiveDate: Date, closePrevious?: boolean }
   Behavior:
   - Validate effectiveDate > now (start-of-day ok? enforce > current time).
   - If unitIds omitted => apply to all property units.
   - Create Rent record linked to selected units.
   - If closePrevious: For each unit, find latest rent before effectiveDate and set its validUntil = effectiveDate (skip if already set or after).
3. updateHistoricalAmount
   Input: { rentId: number, amount: number }
   Behavior:
   - Reject if rent.validFrom > now (i.e., future — must use cancel & recreate pattern; not supported yet).
   - Update amount only.

## UI Components (shadcn)

- RentHistoryTable
- RentUnitsPopover / Drawer
- ScheduleRentDrawer (tabs & form)
- EditRentAmountDialog
- WarningBanner
- EffectiveDateField (wrapper with future-date constraint and helper text)

## Edge Cases

- All units already scheduled for same future effective date -> merging vs duplicate: we allow duplicates (documented) for simplicity now.
- Large unit counts: use virtualized list or lazy load (phase 2; not now) – keep code structured for future.
- Race condition: two concurrent schedules for same units/time. Rely on eventual consistency; server does not enforce unique constraint. Document risk.

## Performance Considerations

- Batch linking units to rent: single create with nested connectMany (Prisma) rather than multiple separate updates.
- Pagination for history queries.

## Open Questions / Potential Enhancements (Need Approval Before Implementation)

- Add index/constraint to prevent duplicate (unitId, validFrom) pairs via explicit join table modeling.
- Add cancellation of future rent (soft delete or flag) instead of editing.
- Automatic gap/overlap normalization.

## Tracking

Implementation tasks mapped to existing TODO list.

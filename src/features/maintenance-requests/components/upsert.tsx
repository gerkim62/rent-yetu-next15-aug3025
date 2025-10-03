"use client";

import * as React from "react";
import { MaintenanceRequest } from "@prisma/client";
import { AddMaintenanceRequestModal } from "./add-maintenance-request-modal";
import { EditMaintenanceRequestModal } from "./edit-maintenance-request-modal";

type MaintenanceRequestWithRelations = MaintenanceRequest & {
  affectedProperties: { id: number; name: string }[];
  affectedUnits: { id: number; name: string }[];
};

interface UpsertMaintenanceRequestModalProps {
  children: React.ReactNode;
  maintenanceRequest?: MaintenanceRequestWithRelations | null;
}

export function UpsertMaintenanceRequestModal({
  children,
  maintenanceRequest,
}: UpsertMaintenanceRequestModalProps) {
  const isEdit = maintenanceRequest != null;

  if (isEdit) {
    return (
      <EditMaintenanceRequestModal maintenanceRequest={maintenanceRequest}>
        {children}
      </EditMaintenanceRequestModal>
    );
  }

  return <AddMaintenanceRequestModal>{children}</AddMaintenanceRequestModal>;
}

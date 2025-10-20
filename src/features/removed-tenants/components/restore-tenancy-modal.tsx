"use client";

import * as React from "react";
import { useAction } from "next-safe-action/hooks";

import { Button } from "@/components/ui/button";
import { LoadingSwap } from "@/components/ui/loading-swap";
import {
  Credenza,
  CredenzaBody,
  CredenzaContent,
  CredenzaDescription,
  CredenzaFooter,
  CredenzaHeader,
  CredenzaTitle,
  CredenzaTrigger,
} from "@/components/credenza";
import { toast } from "sonner";
import { restoreTenancy } from "../actions/restore-tenancy";

type RestoreTenancyModalProps = {
  children: React.ReactNode;
  tenancyId: number;
  tenantName: string;
  unitName: string;
  propertyName: string;
};

export function RestoreTenancyModal({
  children,
  tenancyId,
  tenantName,
  unitName,
  propertyName,
}: RestoreTenancyModalProps) {
  const [open, setOpen] = React.useState(false);

  const { execute, isExecuting } = useAction(restoreTenancy, {
    onSuccess: ({ data }) => {
      if (data?.success) {
        toast.success("Tenancy restored successfully");
        setOpen(false);
      } else {
        toast.error(data?.message || "Failed to restore tenancy");
      }
    },
    onError: ({ error }) =>
      toast.error(error.serverError || "Unexpected error"),
  });

  const onSubmit = () => {
    execute({ tenancyId });
  };

  return (
    <Credenza open={open} onOpenChange={(v) => !isExecuting && setOpen(v)}>
      <CredenzaTrigger asChild>{children}</CredenzaTrigger>
      <CredenzaContent className="">
        <CredenzaHeader>
          <CredenzaTitle>Restore Tenancy</CredenzaTitle>
          <CredenzaDescription>
            Restore {tenantName} back to {unitName} at {propertyName}. This will make them an active tenant again.
          </CredenzaDescription>
        </CredenzaHeader>
        <CredenzaBody>
          <div className="space-y-4">
            <div className="p-4 bg-amber-50 border border-amber-200 rounded-md">
              <div className="flex">
                <div className="flex-shrink-0">
                  <svg className="h-5 w-5 text-amber-400" viewBox="0 0 20 20" fill="currentColor">
                    <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                  </svg>
                </div>
                <div className="ml-3">
                  <h3 className="text-sm font-medium text-amber-800">
                    Important: Restoring will rewrite history
                  </h3>
                  <div className="mt-2 text-sm text-amber-700">
                    <p className="mb-2">
                      <strong>Restoring this tenant will make it appear as if they were never removed.</strong> All historical records will be adjusted to show continuous tenancy.
                    </p>
                    <p>
                      <strong>If the tenant left and is now returning for a new tenancy period,</strong> do not use this restore function. Instead, add them as a new tenant to create a proper new tenancy record.
                    </p>
                  </div>
                </div>
              </div>
            </div>
            <p className="text-sm text-muted-foreground">
              Are you sure you want to restore this tenancy? The tenant will become active again and appear in the main tenants list.
            </p>
          </div>
        </CredenzaBody>
        <CredenzaFooter>
          <Button
            onClick={() => setOpen(false)}
            variant="outline"
            disabled={isExecuting}
            className="min-w-[120px]"
          >
            Cancel
          </Button>
          <Button
            onClick={onSubmit}
            disabled={isExecuting}
            className="min-w-[120px]"
          >
            <LoadingSwap isLoading={isExecuting}>
              Restore Tenancy
            </LoadingSwap>
          </Button>
        </CredenzaFooter>
      </CredenzaContent>
    </Credenza>
  );
}
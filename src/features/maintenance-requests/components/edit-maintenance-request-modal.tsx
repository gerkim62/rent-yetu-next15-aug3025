"use client";

import * as React from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";


import {
  Credenza,
  CredenzaTrigger,
  CredenzaContent,
  CredenzaHeader,
  CredenzaTitle,
  CredenzaBody,
  CredenzaFooter,
} from "@/components/credenza";
import { Button } from "@/components/ui/button";
import { LoadingSwap } from "@/components/ui/loading-swap";
import {
  Form,
  FormField,
  FormItem,
  FormLabel,
  FormControl,
  FormMessage,
  FormDescription,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Loader2 } from "lucide-react";
import MultipleSelector, { Option } from "@/components/ui/multiple-selector";
import { MaintenanceRequest } from "@prisma/client";
import { editMaintenanceRequest } from "../actions/edit-maintenance-request";
import { editMaintenanceRequestSchema } from "../schemas/edit-maintenance-request";
import { searchProperties } from "../actions/search-properties";
import { searchUnits } from "../actions/search-units";
import { getReadableActionResult } from "@/lib/safe-action";
import { toast } from "sonner";
import { useAction } from "next-safe-action/hooks";

type MaintenanceRequestWithRelations = MaintenanceRequest & {
  affectedProperties: { id: number; name: string }[];
  affectedUnits: { id: number; name: string }[];
};

interface EditMaintenanceRequestModalProps {
  children: React.ReactNode;
  maintenanceRequest: MaintenanceRequestWithRelations;
}

export function EditMaintenanceRequestModal({
  children,
  maintenanceRequest,
}: EditMaintenanceRequestModalProps) {
  const [open, setOpen] = React.useState(false);
  const form = useForm({
    resolver: zodResolver(editMaintenanceRequestSchema),
    mode: "onChange",
    defaultValues: {
      id: maintenanceRequest.id,
      title: maintenanceRequest.title,
      description: maintenanceRequest.description,
      status: maintenanceRequest.status,
      cost: maintenanceRequest.cost ?? undefined,
      affectedPropertyIds: maintenanceRequest.affectedProperties.map(
        (p) => p.id
      ),
      affectedUnitIds: maintenanceRequest.affectedUnits.map((u) => u.id),
    },
  });

  const [selectedProperties, setSelectedProperties] = React.useState(
    new Map(maintenanceRequest.affectedProperties.map((p) => [p.id, p.name]))
  );
  const [selectedUnits, setSelectedUnits] = React.useState(
    new Map(maintenanceRequest.affectedUnits.map((u) => [u.id, u.name]))
  );

  const { execute, isExecuting } = useAction(editMaintenanceRequest, {
    onSuccess: (data) => {
      const { message, success } = getReadableActionResult(data);
      if (success) {
        toast.success(message || "Maintenance request updated successfully");
        setOpen(false);
      } else {
        toast.error(message || "Failed to update maintenance request");
      }
    },
    onError: (error) => {
      console.error(error);
      toast.error("Failed to update maintenance request");
    },
  });

  async function onSubmit(
    values: z.infer<typeof editMaintenanceRequestSchema>
  ) {
    execute(values);
  }

  return (
    <div>
      <div
        className="__edit-maintenance-request-modal-trigger"
        onClick={() => {
          if (!isExecuting) setOpen(true);
        }}
      >
        {children}
      </div>
      <Credenza
        open={open}
        onOpenChange={(newOpen) => {
          if (!isExecuting) {
            setOpen(newOpen);
          }
        }}
      >
        <CredenzaTrigger
          className="__edit-maintenance-request-modal-trigger [&:nth-child(2)]:hidden"
          asChild
        >
          {children}
        </CredenzaTrigger>
        <CredenzaContent className="max-w-lg ">
          <CredenzaHeader>
            <CredenzaTitle>Edit Maintenance Request</CredenzaTitle>
          </CredenzaHeader>

          <CredenzaBody>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              {/* Title */}
              <FormField
                control={form.control}
                name="title"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Title</FormLabel>
                    <FormControl>
                      <Input placeholder="Enter request title" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {/* Description */}
              <FormField
                control={form.control}
                name="description"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Description</FormLabel>
                    <FormControl>
                      <Textarea
                        placeholder="Describe the maintenance issue..."
                        rows={4}
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

                {/* Cost and Status */}
                <div className="grid grid-cols-2 gap-4">
                  {/* Cost */}
                  <FormField
                    control={form.control}
                    name="cost"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Cost (Optional)</FormLabel>
                        <FormControl>
                          <Input
                            type="number"
                            placeholder="Enter estimated cost"
                            value={
                              field.value !== undefined ? String(field.value) : ""
                            }
                            onChange={(e) => {
                              const value = e.target.value;
                              field.onChange(
                                value === "" ? undefined : Number(value)
                              );
                            }}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  {/* Status */}
                  <FormField
                    control={form.control}
                    name="status"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Status</FormLabel>
                        <Select
                          onValueChange={field.onChange}
                          defaultValue={field.value}
                        >
                          <FormControl>
                            <SelectTrigger
                              className="w-full"
                            >
                              <SelectValue placeholder="Select status" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value="PENDING">Pending</SelectItem>
                            <SelectItem value="IN_PROGRESS">In Progress</SelectItem>
                            <SelectItem value="COMPLETED">Completed</SelectItem>
                            <SelectItem value="CANCELLED">Cancelled</SelectItem>
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

              {/* Affected Properties */}
              <FormField
                control={form.control}
                name="affectedPropertyIds"
                render={({ field }) => {
                  const currentOptions: Option[] = (field.value || []).map(
                    (idNum) => ({
                      value: String(idNum),
                      label: selectedProperties.get(idNum) || String(idNum),
                    })
                  );

                  return (
                    <FormItem>
                      <FormLabel>Affected Properties</FormLabel>
                      <FormControl>
                        <MultipleSelector
                          value={currentOptions}
                          placeholder="Search properties…"
                          delay={500}
                          onSearch={async (q) => {
                            const res = await searchProperties({ query: q });
                            const { message, success } =
                              getReadableActionResult(res);

                            if (!success) toast.error(message);

                            return (res.data?.payload || []).map((prop) => ({
                              label: prop.name,
                              value: prop.id.toString(),
                            }));
                          }}
                          onChange={(opts) => {
                            const ids = opts.map((opt) =>
                              parseInt(opt.value, 10)
                            );
                            field.onChange(ids);
                            const newMap = new Map<number, string>();
                            opts.forEach((opt) =>
                              newMap.set(parseInt(opt.value, 10), opt.label)
                            );
                            setSelectedProperties(newMap);
                          }}
                          loadingIndicator={
                            <div className="flex items-center">
                              <Loader2 className="h-4 w-4 animate-spin mr-2" />
                              Searching...
                            </div>
                          }
                          emptyIndicator={
                            <div className="text-muted-foreground">
                              No matches
                            </div>
                          }
                          triggerSearchOnFocus={true}
                        />
                      </FormControl>
                      <FormDescription>
                        Select properties affected by this maintenance issue
                      </FormDescription>
                      <FormMessage />
                    </FormItem>
                  );
                }}
              />

              {/* Affected Units */}
              <FormField
                control={form.control}
                name="affectedUnitIds"
                render={({ field }) => {
                  const currentOptions: Option[] = (field.value || []).map(
                    (idNum) => ({
                      value: String(idNum),
                      label: selectedUnits.get(idNum) || String(idNum),
                    })
                  );

                  return (
                    <FormItem>
                      <FormLabel>Affected Units</FormLabel>
                      <FormControl>
                        <MultipleSelector
                          value={currentOptions}
                          placeholder="Search units…"
                          delay={500}
                          onSearch={async (q) => {
                            const res = await searchUnits({ query: q });
                            const { message, success } =
                              getReadableActionResult(res);

                            if (!success) toast.error(message);

                            return (res.data?.payload || []).map((unit) => ({
                              label: `${unit.name} (${unit.property.name})`,
                              value: unit.id.toString(),
                            }));
                          }}
                          onChange={(opts) => {
                            const ids = opts.map((opt) =>
                              parseInt(opt.value, 10)
                            );
                            field.onChange(ids);
                            const newMap = new Map<number, string>();
                            opts.forEach((opt) =>
                              newMap.set(parseInt(opt.value, 10), opt.label)
                            );
                            setSelectedUnits(newMap);
                          }}
                          loadingIndicator={
                            <div className="flex items-center">
                              <Loader2 className="h-4 w-4 animate-spin mr-2" />
                              Searching...
                            </div>
                          }
                          emptyIndicator={
                            <div className="text-muted-foreground">
                              No matches
                            </div>
                          }
                          triggerSearchOnFocus={true}
                        />
                      </FormControl>
                      <FormDescription>
                        Select units affected by this maintenance issue
                      </FormDescription>
                      <FormMessage />
                    </FormItem>
                  );
                }}
              />
              </form>
            </Form>
          </CredenzaBody>

          <CredenzaFooter>
            <Button
              onClick={form.handleSubmit(onSubmit)}
              disabled={isExecuting}
            >
              <LoadingSwap isLoading={isExecuting}>
                Save Changes
              </LoadingSwap>
            </Button>
          </CredenzaFooter>
        </CredenzaContent>
      </Credenza>
    </div>
  );
}

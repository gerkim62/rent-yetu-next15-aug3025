"use client";

import React, { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { parseAsBoolean, useQueryState } from "nuqs";

import {
  Credenza,
  CredenzaTrigger,
  CredenzaContent,
  CredenzaHeader,
  CredenzaTitle,
  CredenzaFooter,
  CredenzaBody,
  CredenzaClose,
} from "@/components/credenza";
import { Button } from "@/components/ui/button";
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
import { addMaintenanceRequest } from "../actions/add-maintenance-request";
import { addMaintenanceRequestSchema } from "../schemas/add-maintenance-request";
import { searchProperties } from "../actions/search-properties";
import { searchUnits } from "../actions/search-units";
import { getReadableActionResult } from "@/lib/safe-action";
import { toast } from "sonner";
import { useAction } from "next-safe-action/hooks";

interface AddMaintenanceRequestModalProps {
  children: React.ReactNode;
}

export function AddMaintenanceRequestModal({
  children,
}: AddMaintenanceRequestModalProps) {
  const [open, setOpen] = useQueryState(
    "add-maintenance",
    parseAsBoolean.withDefault(false).withOptions({
      history: "push",
    })
  );
  const form = useForm({
    resolver: zodResolver(addMaintenanceRequestSchema),
    defaultValues: {
      title: "",
      description: "",
      status: "PENDING" as const,
      cost: undefined,
      affectedPropertyIds: [],
      affectedUnitIds: [],
    },
  });

  const [selectedProperties, setSelectedProperties] = useState(
    new Map<number, string>()
  );
  const [selectedUnits, setSelectedUnits] = useState(new Map<number, string>());

  const { execute, isPending } = useAction(addMaintenanceRequest, {
    onSuccess: (data) => {
      const { message, success } = getReadableActionResult(data);
      if (success) {
        toast.success(message || "Maintenance request added successfully");
        form.reset();
        setOpen(false);
      } else {
        toast.error(message || "Failed to add maintenance request");
      }
    },
    onError: (error) => {
      console.error(error);
      toast.error("Failed to add maintenance request");
    },
  });

  async function onSubmit(values: z.infer<typeof addMaintenanceRequestSchema>) {
    execute(values);
  }

  return (
    <Credenza
      open={open}
      onOpenChange={(newOpen) => {
        if (!isPending) {
          setOpen(newOpen);
        }
      }}
    >
      <CredenzaTrigger asChild>{children}</CredenzaTrigger>
      <CredenzaContent className="max-w-lg max-h-[85vh] overflow-y-auto">
        <CredenzaHeader>
          <CredenzaTitle>Add Maintenance Request</CredenzaTitle>
        </CredenzaHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <CredenzaBody>
              <div className="space-y-4">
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
                      <FormDescription>
                        Estimated cost for this maintenance request
                      </FormDescription>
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
                          <SelectTrigger>
                            <SelectValue placeholder="Select status" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="PENDING">Pending</SelectItem>
                          <SelectItem value="IN_PROGRESS">
                            In Progress
                          </SelectItem>
                          <SelectItem value="COMPLETED">Completed</SelectItem>
                          <SelectItem value="CANCELLED">Cancelled</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                {/* Affected Properties */}
                <FormField
                  control={form.control}
                  name="affectedPropertyIds"
                  render={({ field }) => {
                    const currentOptions: Option[] = field.value.map(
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
                    const currentOptions: Option[] = field.value.map(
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
              </div>
            </CredenzaBody>

            <CredenzaFooter>
              <CredenzaClose asChild>
                <Button type="button" variant="outline" disabled={isPending}>
                  Cancel
                </Button>
              </CredenzaClose>
              <Button type="submit" disabled={isPending}>
                {isPending ? "Creating..." : "Create Request"}
              </Button>
            </CredenzaFooter>
          </form>
        </Form>
      </CredenzaContent>
    </Credenza>
  );
}

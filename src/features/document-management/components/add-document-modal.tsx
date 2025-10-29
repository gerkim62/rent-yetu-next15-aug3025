"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from "@/components/ui/command";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { UploadButton } from "@/lib/uploadthing";
import { FileText, Check, ChevronsUpDown, X } from "lucide-react";
import { createDocument } from "../actions/create-document";
import { useAction } from "next-safe-action/hooks";
import { toast } from "sonner";
import { LoadingSwap } from "@/components/ui/loading-swap";
import {
  Form,
  FormField,
  FormItem,
  FormLabel,
  FormControl,
  FormMessage,
} from "@/components/ui/form";
import { getReadableActionResult } from "@/lib/safe-action";
import { z } from "zod";

const addDocumentSchema = z.object({
  name: z.string().min(1, "Document name is required"),
  tenantId: z.number().optional(),
});

interface TenantOption {
  id: number;
  label: string;
  phone: string;
  email?: string;
}

interface AddDocumentModalProps {
  tenantOptions: TenantOption[];
  children: React.ReactNode;
}

export function AddDocumentModal({ tenantOptions, children }: AddDocumentModalProps) {
  const [isOpen, setIsOpen] = useState(false);
  const form = useForm({
    resolver: zodResolver(addDocumentSchema),
    defaultValues: {
      name: "",
      tenantId: undefined,
    },
  });

  const [uploadedFile, setUploadedFile] = useState<{
    fileUrl: string;
    fileKey: string;
    name: string;
    uploadedBy: string;
    fileName: string;
    fileSize: number;
    fileType: string;
  } | null>(null);

  const { execute, isPending } = useAction(createDocument, {
    onSuccess: (data) => {
      const { message, success } = getReadableActionResult(data);
      if (success) {
        toast.success(message || "Document uploaded successfully");
        handleCancel();
      } else {
        toast.error(message || "Failed to upload document");
      }
    },
    onError: (error) => {
      console.error(error);
      toast.error("Failed to upload document");
    },
  });

  const handleSubmit = (values: z.infer<typeof addDocumentSchema>) => {
    if (!uploadedFile) return;

    execute({
      ...values,
      fileUrl: uploadedFile.fileUrl,
      fileKey: uploadedFile.fileKey,
      fileName: uploadedFile.fileName,
      fileSize: uploadedFile.fileSize,
      fileType: uploadedFile.fileType,
    });
  };

  const handleCancel = () => {
    form.reset();
    setUploadedFile(null);
    setIsOpen(false);
  };

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        {children}
      </DialogTrigger>
      <DialogContent className="sm:max-w-[500px] max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Add New Document</DialogTitle>
          <DialogDescription>
            Upload a new file and associate it with a tenant or organization.
          </DialogDescription>
        </DialogHeader>

        <Form {...form}>
          <form id="add-document-form" onSubmit={form.handleSubmit(handleSubmit)} className="space-y-4">
            {/* Name Field */}
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Name</FormLabel>
                  <FormControl>
                    <Input
                      placeholder="Lease Agreement.pdf"
                      {...field}
                      onChange={(e) => {
                        field.onChange(e);
                        // Auto-fill if uploaded file exists and name is empty
                        if (uploadedFile && !e.target.value) {
                          const autoName = uploadedFile.fileName.replace(/\.[^/.]+$/, "");
                          form.setValue("name", autoName);
                        }
                      }}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Tenant Field */}
            <FormField
              control={form.control}
              name="tenantId"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Tenant</FormLabel>
                  <FormControl>
                    <Popover>
                      <PopoverTrigger asChild>
                        <Button
                          variant="outline"
                          role="combobox"
                          className="w-full justify-between h-9"
                        >
                          {field.value && tenantOptions.find(t => t.id === field.value)
                            ? tenantOptions.find(t => t.id === field.value)?.label
                            : "Select a tenant (optional)"}
                          <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                        </Button>
                      </PopoverTrigger>
                      <PopoverContent className="w-[400px] p-0">
                        <Command>
                          <CommandInput placeholder="Search tenants..." />
                          <CommandList>
                            <CommandEmpty>No tenant found.</CommandEmpty>
                            <CommandGroup>
                              {tenantOptions.map((tenant) => (
                                <CommandItem
                                  key={tenant.id}
                                  value={tenant.label}
                                  onSelect={() => {
                                    field.onChange(tenant.id);
                                  }}
                                >
                                  <Check
                                    className={`mr-2 h-4 w-4 ${field.value === tenant.id ? "opacity-100" : "opacity-0"}`}
                                  />
                                  <div className="flex flex-col">
                                    <span className="font-medium">{tenant.label}</span>
                                    <span className="text-xs text-muted-foreground">
                                      {tenant.phone}
                                    </span>
                                  </div>
                                </CommandItem>
                              ))}
                            </CommandGroup>
                          </CommandList>
                        </Command>
                      </PopoverContent>
                    </Popover>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* File Upload */}
            <div className="space-y-2">
              <Label>File</Label>
              {!uploadedFile ? (
                <div className="border-2 border-dashed border-border rounded-lg p-6">
                  <div className="flex flex-col items-center gap-4 text-center">
                    <div className="flex items-center justify-center rounded-full border-2 border-dashed border-border p-3">
                      <FileText className="w-8 h-8 text-muted-foreground" />
                    </div>
                    <div>
                      <p className="font-medium text-sm">
                        Upload a document
                      </p>
                      <p className="text-muted-foreground text-xs">
                        PDF, DOC, DOCX, TXT, PNG, JPG up to 16MB
                      </p>
                    </div>
                    <UploadButton
                      endpoint="documentUploader"
                      onClientUploadComplete={(res) => {
                        if (res && res[0]) {
                          const file = res[0];
                          setUploadedFile({
                            fileUrl: file.url,
                            fileKey: file.key,
                            name: file.name,
                            uploadedBy: "", // Will be set by server
                            fileName: file.name,
                            fileSize: file.size,
                            fileType: file.name.split('.').pop() || 'unknown',
                          });
                          // Auto-fill document name if empty
                          if (!form.getValues("name")) {
                            const autoName = file.name.replace(/\.[^/.]+$/, "");
                            form.setValue("name", autoName);
                          }
                        }
                      }}
                      onUploadError={(error: Error) => {
                        toast.error(`Upload failed: ${error.message}`);
                      }}
                      appearance={{
                        button: "w-full bg-primary text-primary-foreground hover:bg-primary/90",
                        container: "w-full",
                      }}
                    />
                  </div>
                </div>
              ) : (
                <div className="border border-border rounded-lg p-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="flex items-center justify-center rounded-full border border-border p-2">
                        <FileText className="w-4 h-4 text-muted-foreground" />
                      </div>
                      <div>
                        <p className="font-medium text-sm">{uploadedFile.fileName}</p>
                        <p className="text-muted-foreground text-xs">
                          {(uploadedFile.fileSize / 1024 / 1024).toFixed(2)} MB • {uploadedFile.fileType}
                        </p>
                      </div>
                    </div>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => setUploadedFile(null)}
                      className="h-8 w-8"
                    >
                      <X className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              )}
            </div>
          </form>
        </Form>
        <DialogFooter>
          <Button type="button" variant="ghost" onClick={handleCancel} disabled={isPending}>
            Cancel
          </Button>
          <Button type="submit" form="add-document-form" disabled={!uploadedFile || isPending}>
            <LoadingSwap isLoading={isPending}>
              Upload
            </LoadingSwap>
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
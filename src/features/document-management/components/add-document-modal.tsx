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
import { useUploadThing } from "@/lib/uploadthing";
import { useDropzone } from "react-dropzone";
import { FileText, Check, ChevronsUpDown, X } from "lucide-react";
import { createDocument } from "../actions/create-document";
import { deleteUploadedFile } from "../actions/delete-uploaded-file";
import { useAction } from "next-safe-action/hooks";
import { toast } from "sonner";
import { Progress } from "@/components/ui/progress";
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
import { LoadingSwap } from "@/components/ui/loading-swap";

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

  const [uploadProgress, setUploadProgress] = useState(0);

  const { startUpload, isUploading } = useUploadThing("documentUploader", {
    onClientUploadComplete: (res) => {
      if (res && res[0]) {
        const file = res[0];
        setUploadedFile({
          fileUrl: file.ufsUrl,
          fileKey: file.key,
          name: file.name,
          uploadedBy: "", // Will be set by server
          fileName: file.name,
          fileSize: file.size,
          fileType: file.type.split('/')[1] || 'unknown', // Use MIME type for better accuracy
        });
        setUploadProgress(0); // Reset progress after completion
        // Auto-fill document name if empty
        if (!form.getValues("name")) {
          const autoName = file.name.replace(/\.[^/.]+$/, "");
          form.setValue("name", autoName);
        }
      }
    },
    onUploadError: (error: Error) => {
      toast.error(`Upload failed: ${error.message}`);
      setUploadProgress(0);
    },
    onUploadProgress: setUploadProgress,
  });

  const { execute, isPending } = useAction(createDocument, {
    onSuccess: (data) => {
      const { message, success } = getReadableActionResult(data);
      if (success) {
        toast.success(message || "Document uploaded successfully");
        console.warn("NOT deleting file because document was successfully saved to database");
        // Clean up and close modal without deleting the file
        form.reset();
        setUploadedFile(null);
        setIsOpen(false);
      } else {
        toast.error(message || "Failed to upload document");
      }
    },
    onError: (error) => {
      console.error(error);
      toast.error("Failed to upload document");
    },
  });

  const { execute: removeFile, isPending: isDeletingFile } = useAction(deleteUploadedFile, {
    onSuccess: ({ data }) => {
      if (data.success) {
        setUploadedFile(null);
      } else {
        toast.error(data.message || "Failed to remove file");
      }
    },
    onError: (error) => {
      console.error(error);
      toast.error("Failed to remove file");
    },
  });

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    accept: {
      // Documents
      "application/pdf": [],
      "application/msword": [],
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document": [],
      "application/vnd.ms-excel": [],
      "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet": [],
      "application/vnd.ms-powerpoint": [],
      "application/vnd.openxmlformats-officedocument.presentationml.presentation": [],
      "application/rtf": [],
      "application/vnd.oasis.opendocument.text": [],
      "application/vnd.oasis.opendocument.spreadsheet": [],
      "application/vnd.oasis.opendocument.presentation": [],

      // Text files
      "text/plain": [],
      "text/csv": [],
      "application/json": [],
      "application/xml": [],
      "text/xml": [],

      // Images
      "image/png": [],
      "image/jpeg": [],
      "image/gif": [],
      "image/bmp": [],
      "image/tiff": [],
      "image/webp": [],
      "image/svg+xml": [],

      // Archives
      "application/zip": [],
    },
    maxFiles: 1,
    onDrop: (files) => {
      if (files && files[0]) {
        startUpload([files[0]]);
      }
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
    if (uploadedFile) {
      console.warn("Deleting file because user cancelled or closed modal before completing upload");
      removeFile({ fileKey: uploadedFile.fileKey });
    } else {
      console.warn("NOT deleting file because no file was uploaded");
    }
    form.reset();
    setUploadedFile(null);
    setIsOpen(false);
  };

  return (
    <Dialog open={isOpen} onOpenChange={(open) => {
      if (!open) {
        // Prevent closing if currently uploading
        if (isUploading || isPending) {
          return;
        }
        handleCancel();
      } else {
        setIsOpen(true);
      }
    }}>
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
                <div
                  {...getRootProps()}
                  className={`border-2 border-dashed rounded-lg p-6 text-center cursor-pointer transition ${isDragActive
                    ? "border-primary bg-primary/5"
                    : "border-border hover:border-primary/50"
                    } ${isUploading ? "opacity-50 cursor-not-allowed" : ""}`}
                >
                  <input
                    disabled={isUploading || isPending}
                    {...getInputProps()} />
                  <div className="flex flex-col items-center gap-4">
                    <div className="flex items-center justify-center rounded-full border-2 border-dashed border-border p-3">
                      <FileText className="w-8 h-8 text-muted-foreground" />
                    </div>
                    <div>
                      <p className="font-medium text-sm">
                        {isDragActive ? "Drop the file here" : "Drag & drop or click to upload"}
                      </p>
                      <p className="text-muted-foreground text-xs">
                        Documents, images up to 16MB
                      </p>
                      {isUploading && (
                        <div className="w-full mt-2">
                          <Progress value={uploadProgress} className="h-2" />
                          <p className="text-primary text-xs mt-1">{uploadProgress}%</p>
                        </div>
                      )}
                    </div>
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
                        type="button"
                      variant="ghost"
                      size="icon"
                        onClick={() => {
                          if (uploadedFile) {
                          console.warn("Deleting file because user clicked X button to remove file");
                            removeFile({ fileKey: uploadedFile.fileKey });
                          }
                        }}
                        disabled={isDeletingFile}
                      className="h-8 w-8"
                    >
                        <LoadingSwap isLoading={isDeletingFile}>
                          <X className="w-4 h-4" />
                        </LoadingSwap>
                    </Button>
                  </div>
                </div>
              )}
            </div>
          </form>
        </Form>
        <DialogFooter>
          <Button type="button" variant="ghost" onClick={handleCancel} disabled={isPending || isUploading}>
            Cancel
          </Button>
          <Button type="submit" form="add-document-form" disabled={!uploadedFile || isPending || isUploading}>
            <LoadingSwap isLoading={isPending}>
              Upload
            </LoadingSwap>
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
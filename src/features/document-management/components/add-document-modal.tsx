"use client";

import { useState } from "react";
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
import { FileUpload, FileUploadDropzone, FileUploadTrigger, FileUploadList, FileUploadItem, FileUploadItemPreview, FileUploadItemMetadata, FileUploadItemDelete } from "@/components/ui/file-upload";
import { FileText, Check, ChevronsUpDown } from "lucide-react";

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
  const [selectedTenantId, setSelectedTenantId] = useState<number | null>(null);
  const [comboboxOpen, setComboboxOpen] = useState(false);
  const [uploadedFiles, setUploadedFiles] = useState<File[]>([]);
  const [documentName, setDocumentName] = useState("");

  const handleSubmit = () => {
    // TODO: Implement document creation
    console.log('Creating document:', {
      name: documentName,
      tenantId: selectedTenantId,
      files: uploadedFiles,
    });

    // Reset form
    setDocumentName("");
    setSelectedTenantId(null);
    setUploadedFiles([]);
    setIsOpen(false);
  };

  const handleCancel = () => {
    setDocumentName("");
    setSelectedTenantId(null);
    setUploadedFiles([]);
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
        <div className="space-y-4 py-2">
          <div className="space-y-2">
            <Label htmlFor="doc-name">
              Name
            </Label>
            <Input
              id="doc-name"
              placeholder="Lease Agreement.pdf"
              value={documentName}
              onChange={(e) => setDocumentName(e.target.value)}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="doc-tenant">
              Tenant
            </Label>
            <Popover open={comboboxOpen} onOpenChange={setComboboxOpen}>
              <PopoverTrigger asChild>
                <Button
                  variant="outline"
                  role="combobox"
                  aria-expanded={comboboxOpen}
                  className="w-full justify-between h-9"
                >
                  {selectedTenantId && tenantOptions.find(t => t.id === selectedTenantId)
                    ? tenantOptions.find(t => t.id === selectedTenantId)?.label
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
                            setSelectedTenantId(tenant.id);
                            setComboboxOpen(false);
                          }}
                        >
                          <Check
                            className={`mr-2 h-4 w-4 ${selectedTenantId === tenant.id ? "opacity-100" : "opacity-0"
                              }`}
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
          </div>
          <div className="space-y-2">
            <Label htmlFor="doc-file">
              File
            </Label>
            <FileUpload
              value={uploadedFiles}
              onValueChange={setUploadedFiles}
              accept=".pdf,.doc,.docx,.png,.jpg,.jpeg,.txt"
              maxFiles={1}
              maxSize={10 * 1024 * 1024} // 10MB
            >
              <FileUploadDropzone className="p-3">
                <div className="flex flex-col items-center gap-2 text-center">
                  <div className="flex items-center justify-center rounded-full border-2 border-dashed border-border p-2">
                    <FileText className="w-6 h-6 text-muted-foreground" />
                  </div>
                  <div>
                    <p className="font-medium text-sm">
                      Drop file here or click to browse
                    </p>
                    <p className="text-muted-foreground text-xs">
                      PDF, DOC, DOCX, PNG, JPG, max 10MB
                    </p>
                  </div>
                </div>
                <FileUploadTrigger asChild>
                  <Button
                    variant="outline"
                    size="sm"
                    className="mt-2"
                  >
                    Browse Files
                  </Button>
                </FileUploadTrigger>
              </FileUploadDropzone>

              <FileUploadList>
                {uploadedFiles.map((file, index) => (
                  <FileUploadItem key={index} value={file}>
                    <FileUploadItemPreview />
                    <FileUploadItemMetadata />
                    <FileUploadItemDelete asChild>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-7 w-7"
                      >
                        ×
                      </Button>
                    </FileUploadItemDelete>
                  </FileUploadItem>
                ))}
              </FileUploadList>
            </FileUpload>
          </div>
        </div>
        <DialogFooter>
          <Button variant="ghost" onClick={handleCancel}>Cancel</Button>
          <Button onClick={handleSubmit} disabled={!documentName.trim() || uploadedFiles.length === 0}>
            Upload
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
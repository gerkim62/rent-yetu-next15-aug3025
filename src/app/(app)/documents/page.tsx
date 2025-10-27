"use client"

import React, { useState, useMemo } from 'react';

// --- Shadcn/ui Component Imports ---
// We'll just define placeholders for the real shadcn/ui components
// In a real app, you would install and import these:
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from "@/components/ui/command";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { FileUpload, FileUploadDropzone, FileUploadTrigger, FileUploadList, FileUploadItem, FileUploadItemPreview, FileUploadItemMetadata, FileUploadItemDelete } from "@/components/ui/file-upload";
// import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";


// --- MODIFICATION 1: Import new icons ---
import { FileText, Database, Users, Building, Plus, Pencil, Trash2, Check, ChevronsUpDown } from 'lucide-react';

// --- Import shared components ---
import { StatsGrid } from "@/shared/components/stats-grid";
import { StatCard } from "@/shared/components/stat-card";
import DetailsViewDialog from "@/shared/components/details-view-dialog";


// --- Mock Data ---

const mockUsers: Record<string, { id: string; name: string; email: string }> = {
  'user_1': { id: 'user_1', name: 'Alice Smith', email: 'alice.smith@example.com' },
  'user_2': { id: 'user_2', name: 'Bob Johnson', email: 'bob.johnson@example.com' },
};

const mockTenants: Record<number, { id: number; name: string; phone: string; email: string; emergencyContact: string }> = {
  1: { id: 1, name: 'Main St. Apartments', phone: '+1-555-0123', email: 'contact@mainstapts.com', emergencyContact: 'John Doe: +1-555-0124' },
  2: { id: 2, name: 'Oakside Properties', phone: '+1-555-0567', email: 'info@oaksideprops.com', emergencyContact: 'Jane Smith: +1-555-0568' },
};

const mockDocuments = [
  {
    id: 1,
    name: 'Lease Agreement 2024.pdf',
    organization: 'Parker Inc.',
    tenantId: 1,
    sizeBytes: 1200000,
    uploadedById: 'user_1',
    key: 's3/lease_agree_2024.pdf',
    storageProvider: 'UPLOADTHING',
    createdAt: new Date('2024-10-20T10:30:00Z'),
  },
  {
    id: 2,
    name: 'Invoice #1045.docx',
    organization: 'CleanCo',
    tenantId: null,
    sizeBytes: 45000,
    uploadedById: 'user_2',
    key: 's3/invoice_1045.docx',
    storageProvider: 'UPLOADTHING',
    createdAt: new Date('2024-10-22T14:15:00Z'),
  },
  {
    id: 3,
    name: 'Building Blueprints (Final).png',
    organization: 'Oakside Properties',
    tenantId: 2,
    sizeBytes: 8500000,
    uploadedById: 'user_1',
    key: 's3/blueprints_final.png',
    storageProvider: 'UPLOADTHING',
    createdAt: new Date('2024-10-24T09:00:00Z'),
  },
  {
    id: 4,
    name: 'Move-in Inspection.pdf',
    organization: 'Main St. Apartments',
    tenantId: 1,
    sizeBytes: 320000,
    uploadedById: 'user_2',
    key: 's3/move_in_inspect.pdf',
    storageProvider: 'UPLOADTHING',
    createdAt: new Date('2024-10-25T11:05:00Z'),
  },
];

// --- Helper Functions ---

function formatBytes(bytes, decimals = 2) {
  if (bytes === 0) return '0 Bytes';
  const k = 1024;
  const dm = decimals < 0 ? 0 : decimals;
  const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(dm)) + ' ' + sizes[i];
}

function formatDate(date) {
  return date.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

// --- Main App Component ---

export default function App() {
  const [documents, setDocuments] = useState(mockDocuments);
  const [isModalOpen, setIsModalOpen] = useState(false);
    const [selectedTenantId, setSelectedTenantId] = useState<number | null>(null);
    const [comboboxOpen, setComboboxOpen] = useState(false);
    const [uploadedFiles, setUploadedFiles] = useState<File[]>([]);

  // Calculate stats
  const stats = useMemo(() => {
    const totalSize = documents.reduce((acc, doc) => acc + doc.sizeBytes, 0);
    const uniqueUsers = new Set(documents.map(doc => doc.uploadedById)).size;
    const uniqueTenants = new Set(documents.filter(doc => doc.tenantId).map(doc => doc.tenantId)).size;
    return {
      totalDocuments: documents.length,
      totalStorage: formatBytes(totalSize),
      uploadingUsers: uniqueUsers,
      activeTenants: uniqueTenants,
    };
  }, [documents]);

  return (
    <div className=" bg-background text-foreground">
      <header className="mb-6">
        <h1 className="text-3xl font-bold tracking-tight">Document Dashboard</h1>
        <p className="text-muted-foreground">Manage and review all uploaded files.</p>
      </header>

      {/* Stats Cards */}
      <StatsGrid>
        <StatCard
          title="Total Documents"
          value={stats.totalDocuments}
          description="files uploaded"
          icon={FileText}
        />
        <StatCard
          title="Total Storage Used"
          value={stats.totalStorage}
          description="across all files"
          icon={Database}
        />
        <StatCard
          title="Uploading Users"
          value={stats.uploadingUsers}
          description="unique users"
          icon={Users}
        />
        <StatCard
          title="Active Tenants"
          value={stats.activeTenants}
          description="with documents"
          icon={Building}
        />
      </StatsGrid>

      {/* Documents Table */}
      <Card className='mt-4'>
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle>Recent Documents</CardTitle>
            <p className="text-sm text-muted-foreground">
              A list of all recently uploaded documents.
            </p>
          </div>
          <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
            <DialogTrigger asChild>
                          <Button onClick={() => {
                              setIsModalOpen(true);
                              setSelectedTenantId(null);
                              setUploadedFiles([]);
                              setComboboxOpen(false);
                          }}>
                <Plus className="mr-2 h-4 w-4" /> Add Document
              </Button>
            </DialogTrigger>
            {isModalOpen && (
                          <DialogContent className="">
                <DialogHeader>
                  <DialogTitle>Add New Document</DialogTitle>
                  <DialogDescription>
                    Upload a new file and associate it with a tenant or organization.
                  </DialogDescription>
                </DialogHeader>
                              <div className="space-y-3 py-2">
                                  <div className="space-y-2">
                                      <Label htmlFor="doc-name">
                      Name
                    </Label>
                                      <Input id="doc-name" placeholder="Lease Agreement.pdf" />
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
                                                  {selectedTenantId && mockTenants[selectedTenantId]
                                                      ? mockTenants[selectedTenantId].name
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
                                                          {Object.values(mockTenants).map((tenant) => (
                                                              <CommandItem
                                                                  key={tenant.id}
                                                                  value={tenant.name}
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
                                                                      <span className="font-medium">{tenant.name}</span>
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
                                  <Button variant="ghost" onClick={() => {
                                      setIsModalOpen(false);
                                      setSelectedTenantId(null);
                                      setUploadedFiles([]);
                                  }}>Cancel</Button>
                  <Button onClick={() => {
                    // Add upload logic here
                                      console.log('Selected tenant:', selectedTenantId);
                                      console.log('Uploaded files:', uploadedFiles);
                    setIsModalOpen(false);
                                      setSelectedTenantId(null);
                                      setUploadedFiles([]);
                  }}>
                    Upload
                  </Button>
                </DialogFooter>
              </DialogContent>
            )}
          </Dialog>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Name</TableHead>
                <TableHead>Tenant</TableHead>
                <TableHead>Uploaded By</TableHead>
                <TableHead>Size</TableHead>
                <TableHead>Date Added</TableHead>
                {/* --- MODIFICATION 2: Add "Actions" column header --- */}
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {documents.map((doc) => (
                <TableRow key={doc.id}>
                  <TableCell className="font-medium">
                    {doc.name}
                  </TableCell>
                  <TableCell>
                    {doc.tenantId ? (
                      <DetailsViewDialog
                        title={mockTenants[doc.tenantId].name}
                        description={`Phone: ${mockTenants[doc.tenantId].phone}${mockTenants[doc.tenantId].email ? `\nEmail: ${mockTenants[doc.tenantId].email}` : ''}${mockTenants[doc.tenantId].emergencyContact ? `\nEmergency Contact: ${mockTenants[doc.tenantId].emergencyContact}` : ''}`}
                      >
                        <Button variant="link" className="h-auto p-0 font-normal">
                          {mockTenants[doc.tenantId].name}
                        </Button>
                      </DetailsViewDialog>
                    ) : (
                      <span className="text-muted-foreground">—</span>
                    )}
                  </TableCell>
                  <TableCell>
                    <DetailsViewDialog
                      title={mockUsers[doc.uploadedById].name}
                      description={`Email: ${mockUsers[doc.uploadedById].email}`}
                    >
                      <Button variant="link" className="h-auto p-0 font-normal">
                        {mockUsers[doc.uploadedById].name}
                      </Button>
                    </DetailsViewDialog>
                  </TableCell>
                  <TableCell>{formatBytes(doc.sizeBytes)}</TableCell>
                  <TableCell>{formatDate(doc.createdAt)}</TableCell>
                  
                  {/* --- MODIFICATION 3: Add icon buttons to each row --- */}
                  <TableCell className="text-right">
                    <div className="flex justify-end gap-2">
                      <Button variant="ghost" size="icon">
                        <Pencil className="h-4 w-4" />
                      </Button>
                      <Button variant="ghost" size="icon" className="text-destructive hover:text-destructive">
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
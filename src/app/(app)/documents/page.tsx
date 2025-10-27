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
// import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";


// --- MODIFICATION 1: Import new icons ---
import { FileText, Database, Users, Building, Plus, Pencil, Trash2 } from 'lucide-react';


// --- Mock Data ---

const mockUsers = {
  'user_1': { id: 'user_1', name: 'Alice Smith' },
  'user_2': { id: 'user_2', name: 'Bob Johnson' },
};

const mockTenants = {
  1: { id: 1, name: 'Main St. Apartments' },
  2: { id: 2, name: 'Oakside Properties' },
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
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4 mb-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Documents</CardTitle>
            <FileText className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.totalDocuments}</div>
            <p className="text-xs text-muted-foreground">files uploaded</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Storage Used</CardTitle>
            <Database className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.totalStorage}</div>
            <p className="text-xs text-muted-foreground">across all files</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Uploading Users</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.uploadingUsers}</div>
            <p className="text-xs text-muted-foreground">unique users</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Tenants</CardTitle>
            <Building className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.activeTenants}</div>
            <p className="text-xs text-muted-foreground">with documents</p>
          </CardContent>
        </Card>
      </div>

      {/* Documents Table */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle>Recent Documents</CardTitle>
            <p className="text-sm text-muted-foreground">
              A list of all recently uploaded documents.
            </p>
          </div>
          <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
            <DialogTrigger asChild>
              <Button onClick={() => setIsModalOpen(true)}>
                <Plus className="mr-2 h-4 w-4" /> Add Document
              </Button>
            </DialogTrigger>
            {isModalOpen && (
              <DialogContent className="sm:max-w-[425px]">
                <DialogHeader>
                  <DialogTitle>Add New Document</DialogTitle>
                  <DialogDescription>
                    Upload a new file and associate it with a tenant or organization.
                  </DialogDescription>
                </DialogHeader>
                <div className="grid gap-4 py-4">
                  <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="doc-name" className="text-right">
                      Name
                    </Label>
                    <Input id="doc-name" placeholder="Lease Agreement.pdf" className="col-span-3" />
                  </div>
                  <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="doc-tenant" className="text-right">
                      Tenant
                    </Label>
                    {/* In a real app, this would be a real Select component */}
                    <Input id="doc-tenant" placeholder="Select a tenant (optional)" className="col-span-3" />
                  </div>
                  <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="doc-file" className="text-right">
                      File
                    </Label>
                    <Input id="doc-file" type="file" className="col-span-3 file:text-foreground" />
                  </div>
                </div>
                <DialogFooter>
                  <Button variant="ghost" onClick={() => setIsModalOpen(false)}>Cancel</Button>
                  <Button onClick={() => {
                    // Add upload logic here
                    setIsModalOpen(false);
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
                    <div className="text-xs text-muted-foreground">{doc.organization}</div>
                  </TableCell>
                  <TableCell>
                    {doc.tenantId ? (
                      <Badge variant="secondary">{mockTenants[doc.tenantId].name}</Badge>
                    ) : (
                      <span className="text-muted-foreground">—</span>
                    )}
                  </TableCell>
                  <TableCell>{mockUsers[doc.uploadedById].name}</TableCell>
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
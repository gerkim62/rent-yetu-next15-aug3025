"use client";

import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { formatDate } from "@/lib/format";
import DetailsViewDialog from "@/shared/components/details-view-dialog";

function formatBytes(bytes: number, decimals = 2): string {
  if (bytes === 0) return '0 Bytes';
  const k = 1024;
  const dm = decimals < 0 ? 0 : decimals;
  const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(dm)) + ' ' + sizes[i];
}

interface Document {
  id: number;
  name: string;
  sizeBytes: number;
  createdAt: Date;
  tenant?: {
    id: number;
    name: string;
    phone: string;
    email?: string;
    emergencyContact?: string;
  } | null;
  uploadedBy: {
    id: string;
    name: string;
    email: string;
  };
}

interface DocumentTableProps {
  documents: Document[];
}

export function DocumentTable({ documents }: DocumentTableProps) {
  return (
    <div className="rounded border sm:border-0">
      <div className="w-full overflow-auto">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Name</TableHead>
              <TableHead>Tenant</TableHead>
              <TableHead>Uploaded By</TableHead>
              <TableHead>Size</TableHead>
              <TableHead>Date Added</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {documents.map((doc) => (
              <TableRow key={doc.id}>
                <TableCell className="font-medium">
                  {doc.name}
                </TableCell>
                <TableCell>
                  {doc.tenant ? (
                    <DetailsViewDialog
                      title={doc.tenant.name}
                      description={`Phone: ${doc.tenant.phone}${doc.tenant.email ? `\nEmail: ${doc.tenant.email}` : ''}${doc.tenant.emergencyContact ? `\nEmergency Contact: ${doc.tenant.emergencyContact}` : ''}`}
                    >
                      <Badge variant="secondary" className="cursor-pointer hover:bg-secondary/80">
                        {doc.tenant.name}
                      </Badge>
                    </DetailsViewDialog>
                  ) : (
                    <span className="text-muted-foreground">—</span>
                  )}
                </TableCell>
                <TableCell>
                  <DetailsViewDialog
                    title={doc.uploadedBy.name}
                    description={`Email: ${doc.uploadedBy.email}`}
                  >
                    <span className="cursor-pointer hover:text-primary underline">
                      {doc.uploadedBy.name}
                    </span>
                  </DetailsViewDialog>
                </TableCell>
                <TableCell>{formatBytes(doc.sizeBytes)}</TableCell>
                <TableCell>{formatDate(doc.createdAt)}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
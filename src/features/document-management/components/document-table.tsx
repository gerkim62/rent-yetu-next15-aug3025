import { ActionButton } from "@/components/ui/action-button";
import { Button } from "@/components/ui/button";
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
import { ExternalLink, Pencil, Trash2, Info } from "lucide-react";
import { deleteDocument } from "../actions/delete-document";
import { EditDocumentDialog } from "./edit-document-dialog";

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
  url: string;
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
              <TableHead>Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {documents.map((doc) => (
              <TableRow key={doc.id}>
                <TableCell className="font-medium max-w-[300px]">
                  <Button variant="link" asChild className="p-0 h-auto font-medium w-full justify-start">
                    <a
                      href={doc.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-0 overflow-hidden"
                    >
                      <span className="truncate">{doc.name}</span>
                      <ExternalLink className="w-3 h-3 flex-shrink-0 -ml-2" />
                    </a>
                  </Button>
                </TableCell>
                <TableCell>
                  {doc.tenant ? (
                    <DetailsViewDialog
                      title={doc.tenant.name}
                      description={`Phone: ${doc.tenant.phone}${doc.tenant.email ? `\nEmail: ${doc.tenant.email}` : ''}${doc.tenant.emergencyContact ? `\nEmergency Contact: ${doc.tenant.emergencyContact}` : ''}`}
                    >
                      <Button variant="link" className="gap-1 p-0 h-auto no-underline">
                        {doc.tenant.name} <Info className="w-3 h-3" />
                      </Button>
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
                    <Button variant="link" className="gap-1 p-0 h-auto no-underline">
                      {doc.uploadedBy.name} <Info className="w-3 h-3" />
                    </Button>
                  </DetailsViewDialog>
                </TableCell>
                <TableCell>{formatBytes(doc.sizeBytes)}</TableCell>
                <TableCell>{formatDate(doc.createdAt)}</TableCell>
                <TableCell>
                  <div className="flex items-center gap-2">
                    <EditDocumentDialog
                      document={doc}
                    >
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8"
                      >
                        <Pencil className="h-4 w-4" />
                      </Button>
                    </EditDocumentDialog>
                    <ActionButton
                      action={deleteDocument.bind(null, {
                        documentId: (doc.id),
                      })}
                      requireAreYouSure
                      areYouSureDescription="This will permanently delete this document."
                      yesText="Yes, delete"
                      variant="ghost"
                      size="sm"
                      className="h-8 w-8 p-0 text-destructive hover:text-destructive"
                    >
                      <Trash2 className="h-4 w-4" />
                      <span className="sr-only">Delete payment</span>
                    </ActionButton>
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
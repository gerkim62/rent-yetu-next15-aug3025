# Document Management Feature Implementation

## Overview
We are implementing document management functionality for the Rent-Yetu app using existing project principles and Uploadthing for file handling. Each document will include metadata such as name, associated tenant, upload date, file type, and secure file storage.

## Key Requirements
- **File Upload**: Use Uploadthing for secure, scalable file uploads
- **Document Metadata**: Store name, tenant association, upload details
- **Permissions**: Implement proper authorization for document access
- **Security**: Follow existing auth patterns and type safety rules
- **UI**: Clean, accessible interface using ShadCN components

## Document Schema
Each document will have:
- `name`: Document display name
- `tenantId`: Associated tenant (optional for shared docs)
- `fileUrl`: Uploadthing file URL
- `fileKey`: Uploadthing file key for management
- `fileType`: MIME type
- `fileSize`: File size in bytes
- `uploadedBy`: User who uploaded
- `uploadedAt`: Timestamp
- `description`: Optional description

## Todo List

### 1. Feature Structure Setup
- [ ] Create `features/document-management/` directory
- [ ] Set up subdirectories: `components/`, `schemas/`, `server/`, `actions/`
- [ ] Create initial files following project conventions

### 2. Database Schema
- [ ] **REQUIRES APPROVAL**: Add document table to Prisma schema
- [ ] Define fields: id, name, tenantId, fileUrl, fileKey, fileType, fileSize, uploadedBy, uploadedAt, description
- [ ] Add relations to tenant and user tables
- [ ] Run migration after approval

### 3. Permissions & Authorization
- [ ] Add document-related permissions to `lib/permissions.ts`
- [ ] Define permission statements: `documents:read`, `documents:create`, `documents:delete`, `documents:read:own`, etc.
- [ ] Update auth middleware to handle document permissions
- [ ] Implement tenant-based access control

### 4. Uploadthing Integration
- [ ] Configure Uploadthing in the project
- [ ] Set up file upload route with proper validation
- [ ] Implement file type restrictions (PDF, images, docs)
- [ ] Add file size limits

### 5. Zod Schemas
- [ ] Create document schema in `features/document-management/schemas/`
- [ ] Define validation for create/update operations
- [ ] Include file metadata validation

### 6. Server Functions
- [ ] Create server functions for document queries
- [ ] Implement tenant-filtered document retrieval
- [ ] Add document statistics/count functions

### 7. Actions
- [ ] Create safe actions for document CRUD operations
- [ ] Implement upload action with Uploadthing integration
- [ ] Add delete action with proper authorization
- [ ] Include logging with `logAction` following format rules

### 8. UI Components
- [ ] Document upload component with drag-drop
- [ ] Document list/table component
- [ ] Document viewer/modal for supported file types
- [ ] File type icons and metadata display

### 9. Pages
- [ ] Create document management page (`/documents`)
- [ ] Add tenant-specific document views
- [ ] Implement search and filtering

### 10. Navigation & Integration
- [ ] Add documents to app sidebar navigation
- [ ] Update breadcrumbs for document pages
- [ ] Add document links in tenant profiles

### 11. Testing & Validation
- [ ] Test file upload with various file types
- [ ] Validate permissions and access control
- [ ] Test tenant isolation for documents
- [ ] Verify build passes all linting rules

### 12. Documentation
- [ ] Update feature documentation
- [ ] Add usage instructions for document management

## Security Considerations
- Files stored securely via Uploadthing
- Access controlled by tenant association and user permissions
- File URLs not directly accessible without proper auth
- Audit trail via action logging

## Dependencies
- Uploadthing (add to package.json)
- File type detection library if needed
- Image processing if implementing previews

## Notes
- Follow all existing coding rules: no `as`, `any`, `!`, etc.
- Use ShadCN components for UI
- Maintain type safety throughout
- Get database schema approval before implementation
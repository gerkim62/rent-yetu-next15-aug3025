// "use client";

// import { Alert, AlertDescription } from '@/components/ui/alert';
// import { Button } from '@/components/ui/button';
// import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
// import { Input } from '@/components/ui/input';
// import { Label } from '@/components/ui/label';
// import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
// import { AlertTriangle, Edit } from 'lucide-react';
// import { useMemo, useState } from 'react';
// // Custom Table components since table is not available
// const Table = ({ children, ...props }) => (
//   <div className="w-full overflow-auto">
//     <table className="w-full caption-bottom text-sm" {...props}>
//       {children}
//     </table>
//   </div>
// );

// const TableHeader = ({ children, ...props }) => (
//   <thead className="[&_tr]:border-b" {...props}>{children}</thead>
// );

// const TableBody = ({ children, ...props }) => (
//   <tbody className="[&_tr:last-child]:border-0" {...props}>{children}</tbody>
// );

// const TableHead = ({ children, className = "", ...props }) => (
//   <th className={`h-12 px-4 text-left align-middle font-medium text-muted-foreground [&:has([role=checkbox])]:pr-0 ${className}`} {...props}>
//     {children}
//   </th>
// );

// const TableRow = ({ children, className = "", ...props }) => (
//   <tr className={`border-b transition-colors hover:bg-muted/50 data-[state=selected]:bg-muted ${className}`} {...props}>
//     {children}
//   </tr>
// );

// const TableCell = ({ children, className = "", ...props }) => (
//   <td className={`p-4 align-middle [&:has([role=checkbox])]:pr-0 ${className}`} {...props}>
//     {children}
//   </td>
// );

// // Mock data
// const mockProperties = [
//   { id: 1, name: 'Sunset Apartments', unitCount: 24 },
//   { id: 2, name: 'Downtown Lofts', unitCount: 12 },
//   { id: 3, name: 'Garden View Complex', unitCount: 36 }
// ];

// const mockUnits = [
//   { id: 1, name: 'Unit 101', propertyId: 1 },
//   { id: 2, name: 'Unit 102', propertyId: 1 },
//   { id: 3, name: 'Unit 103', propertyId: 1 },
//   { id: 4, name: 'Unit 201', propertyId: 1 },
//   { id: 5, name: 'Unit 202', propertyId: 1 },
//   { id: 6, name: 'Unit 203', propertyId: 1 }
// ];

// const mockRentHistory = [
//   {
//     id: 1,
//     unitId: 1,
//     unitName: 'Unit 101',
//     amount: 1200,
//     validFrom: '2024-01-01',
//     validUntil: '2024-06-30',
//     createdAt: '2023-12-15',
//     isHistorical: true,
//     hasOverlap: false
//   },
//   {
//     id: 2,
//     unitId: 1,
//     unitName: 'Unit 101',
//     amount: 1250,
//     validFrom: '2024-07-01',
//     validUntil: null,
//     createdAt: '2024-06-15',
//     isHistorical: false,
//     hasOverlap: false
//   },
//   {
//     id: 3,
//     unitId: 2,
//     unitName: 'Unit 102',
//     amount: 1100,
//     validFrom: '2024-01-01',
//     validUntil: null,
//     createdAt: '2023-12-15',
//     isHistorical: false,
//     hasOverlap: false
//   },
//   {
//     id: 4,
//     unitId: 3,
//     unitName: 'Unit 103',
//     amount: 1300,
//     validFrom: '2024-01-01',
//     validUntil: null,
//     createdAt: '2023-12-15',
//     isHistorical: false,
//     hasOverlap: false
//   },
//   {
//     id: 5,
//     unitId: 1,
//     unitName: 'Unit 101',
//     amount: 1350,
//     validFrom: '2025-01-01',
//     validUntil: null,
//     createdAt: '2024-09-15',
//     isHistorical: false,
//     hasOverlap: true
//   }
// ];

// const RentManagementUI = () => {
//   const [selectedProperty, setSelectedProperty] = useState(1);
//   const [editDialogOpen, setEditDialogOpen] = useState(false);
//   const [selectedRent, setSelectedRent] = useState(null);
//   const [editForm, setEditForm] = useState({ amount: '', effectiveDate: '' });
//   const [historyDialogOpen, setHistoryDialogOpen] = useState(false);
//   const [selectedUnit, setSelectedUnit] = useState(null);

//   const filteredRentHistory = useMemo(() => {
//     return mockRentHistory.filter(rent => 
//       mockUnits.find(unit => unit.id === rent.unitId)?.propertyId === selectedProperty
//     ).sort((a, b) => {
//       // First sort by unit name, then by date (newest first)
//       const unitA = mockUnits.find(u => u.id === a.unitId)?.name || '';
//       const unitB = mockUnits.find(u => u.id === b.unitId)?.name || '';
//       if (unitA !== unitB) {
//         return unitA.localeCompare(unitB);
//       }
//       return new Date(b.validFrom) - new Date(a.validFrom);
//     });
//   }, [selectedProperty]);

//   const getUnitHistory = (unitId) => {
//     return mockRentHistory
//       .filter(rent => rent.unitId === unitId)
//       .sort((a, b) => new Date(b.validFrom) - new Date(a.validFrom));
//   };

//   const isHistoricalRent = (rent) => {
//     const now = new Date();
//     // A rent is historical if:
//     // 1. It has an end date that's in the past
//     // 2. OR it's been superseded by a newer rent for the same unit
    
//     if (rent.validUntil && new Date(rent.validUntil) < now) {
//       return true;
//     }
    
//     // Check if there's a newer rent record for the same unit
//     const newerRents = mockRentHistory.filter(r => 
//       r.unitId === rent.unitId && 
//       new Date(r.validFrom) > new Date(rent.validFrom) &&
//       r.id !== rent.id
//     );
    
//     return newerRents.length > 0;
//   };

//   const handleEditAmount = () => {
//     // Mock API call
//     console.log('Updating rent:', {
//       rentId: selectedRent.id,
//       amount: parseFloat(editForm.amount),
//       effectiveDate: editForm.effectiveDate
//     });
    
//     setEditDialogOpen(false);
//     setSelectedRent(null);
//     setEditForm({ amount: '', effectiveDate: '' });
//   };

//   const openEditDialog = (rent) => {
//     setSelectedRent(rent);
//     setEditForm({ 
//       amount: rent.amount.toString(),
//       effectiveDate: rent.validFrom
//     });
//     setEditDialogOpen(true);
//   };

//   const openHistoryDialog = (unit) => {
//     setSelectedUnit(unit);
//     setHistoryDialogOpen(true);
//   };

//   const formatCurrency = (amount) => {
//     return new Intl.NumberFormat('en-US', {
//       style: 'currency',
//       currency: 'USD'
//     }).format(amount);
//   };

//   const formatDate = (dateString) => {
//     return new Date(dateString).toLocaleDateString('en-US', {
//       year: 'numeric',
//       month: 'short',
//       day: 'numeric'
//     });
//   };

//   return (
//     <div className="py-4 space-y-4">
//       {/* Header */}
//       <div>
//         <h1 className="text-2xl font-bold">Rent Management</h1>
//         <p className="text-muted-foreground text-sm">
//           View and manage rent amounts
//         </p>
//       </div>

//       {/* Property Selector */}
//       <div className="flex items-center gap-4">
//         <Label className="text-sm font-medium">Property:</Label>
//         <Select 
//           value={selectedProperty.toString()} 
//           onValueChange={(value) => setSelectedProperty(parseInt(value))}
//         >
//           <SelectTrigger className="w-64">
//             <SelectValue />
//           </SelectTrigger>
//           <SelectContent>
//             {mockProperties.map((property) => (
//               <SelectItem key={property.id} value={property.id.toString()}>
//                 {property.name}
//               </SelectItem>
//             ))}
//           </SelectContent>
//         </Select>
//       </div>

//       {/* All Rent Records Table */}
//       <div className="border rounded-lg">
//         <Table>
//           <TableHeader>
//             <TableRow>
//               <TableHead>Unit</TableHead>
//               <TableHead>Amount</TableHead>
//               <TableHead>From Date</TableHead>
//               <TableHead>Until Date</TableHead>
//               <TableHead>Status</TableHead>
//               <TableHead className="w-32">Actions</TableHead>
//             </TableRow>
//           </TableHeader>
//           <TableBody>
//             {filteredRentHistory.map((rent) => {
//               const isHistorical = isHistoricalRent(rent);
//               const unit = mockUnits.find(u => u.id === rent.unitId);
              
//               return (
//                 <TableRow key={rent.id}>
//                   <TableCell className="font-medium">{unit?.name}</TableCell>
//                   <TableCell>{formatCurrency(rent.amount)}</TableCell>
//                   <TableCell>{formatDate(rent.validFrom)}</TableCell>
//                   <TableCell>
//                     {rent.validUntil ? formatDate(rent.validUntil) : 'Ongoing'}
//                   </TableCell>
//                   <TableCell>
//                     <span className={`px-2 py-1 text-xs rounded-full ${
//                       isHistorical 
//                         ? 'bg-gray-100 text-gray-700' 
//                         : 'bg-green-100 text-green-700'
//                     }`}>
//                       {isHistorical ? 'Historical' : 'Current'}
//                     </span>
//                   </TableCell>
//                   <TableCell>
//                     <div className="flex gap-1">
//                       <Button
//                         variant="ghost"
//                         size="sm"
//                         onClick={() => openEditDialog(rent)}
//                         className="h-8 w-8 p-0 hover:bg-muted"
//                         title="Edit rent"
//                       >
//                         <Edit className="h-4 w-4" />
//                       </Button>
//                       <Button
//                         variant="outline"
//                         size="sm"
//                         onClick={() => openHistoryDialog(unit)}
//                         className="text-xs px-2"
//                         title="View unit history"
//                       >
//                         History
//                       </Button>
//                     </div>
//                   </TableCell>
//                 </TableRow>
//               );
//             })}
//           </TableBody>
//         </Table>
//       </div>

//       {/* Unit History Dialog */}
//       <Dialog open={historyDialogOpen} onOpenChange={setHistoryDialogOpen}>
//         <DialogContent className="max-w-4xl">
//           <DialogHeader>
//             <DialogTitle>Rent History - {selectedUnit?.name}</DialogTitle>
//             <DialogDescription>
//               Complete rent history for this unit
//             </DialogDescription>
//           </DialogHeader>
          
//           {selectedUnit && (
//             <div className="border rounded-lg">
//               <Table>
//                 <TableHeader>
//                   <TableRow>
//                     <TableHead>Since</TableHead>
//                     <TableHead>Until</TableHead>
//                     <TableHead>Amount</TableHead>
//                     <TableHead>Status</TableHead>
//                     <TableHead className="w-16">Edit</TableHead>
//                   </TableRow>
//                 </TableHeader>
//                 <TableBody>
//                   {getUnitHistory(selectedUnit.id).map((rent) => {
//                     const isHistorical = isHistoricalRent(rent);
//                     return (
//                       <TableRow key={rent.id}>
//                         <TableCell>{formatDate(rent.validFrom)}</TableCell>
//                         <TableCell>
//                           {rent.validUntil ? formatDate(rent.validUntil) : 'Ongoing'}
//                         </TableCell>
//                         <TableCell className="font-medium">
//                           {formatCurrency(rent.amount)}
//                         </TableCell>
//                         <TableCell>
//                           <span className={`px-2 py-1 text-xs rounded-full ${
//                             isHistorical 
//                               ? 'bg-gray-100 text-gray-700' 
//                               : 'bg-green-100 text-green-700'
//                           }`}>
//                             {isHistorical ? 'Historical' : 'Current'}
//                           </span>
//                         </TableCell>
//                         <TableCell>
//                           <Button
//                             variant="ghost"
//                             size="sm"
//                             onClick={() => {
//                               setHistoryDialogOpen(false);
//                               openEditDialog(rent);
//                             }}
//                             className="h-8 w-8 p-0 hover:bg-muted"
//                           >
//                             <Edit className="h-4 w-4" />
//                           </Button>
//                         </TableCell>
//                       </TableRow>
//                     );
//                   })}
//                 </TableBody>
//               </Table>
//             </div>
//           )}
          
//           <DialogFooter>
//             <Button variant="outline" onClick={() => setHistoryDialogOpen(false)}>
//               Close
//             </Button>
//           </DialogFooter>
//         </DialogContent>
//       </Dialog>

//       {/* Edit Historical Amount Dialog */}
//       <Dialog open={editDialogOpen} onOpenChange={setEditDialogOpen}>
//         <DialogContent>
//           <DialogHeader>
//             <DialogTitle>Update Rent</DialogTitle>
//             <DialogDescription>
//              For {selectedRent?.unitName}
//             </DialogDescription>
//           </DialogHeader>
          
//           {selectedRent && (
//             <div className="space-y-4">
//               {isHistoricalRent(selectedRent) && (
//                 <Alert>
//                   <AlertTriangle className="h-4 w-4" />
//                   <AlertDescription>
//                     This is a historical rent record. Only the amount can be modified.
//                   </AlertDescription>
//                 </Alert>
//               )}
              
//               <div className="grid gap-4">
//                 <div className="space-y-2">
//                   <Label>Effective Date</Label>
//                   <Input 
//                     type="date"
//                     value={editForm.effectiveDate}
//                     onChange={(e) => setEditForm(prev => ({ ...prev, effectiveDate: e.target.value }))}
//                     disabled={isHistoricalRent(selectedRent)}
//                     className={isHistoricalRent(selectedRent) ? "bg-muted" : ""}
//                   />
//                 </div>
                
//                 <div className="space-y-2">
//                   <Label htmlFor="editAmount">Rent Amount</Label>
//                   <Input
//                     id="editAmount"
//                     type="number"
//                     step="0.01"
//                     value={editForm.amount}
//                     onChange={(e) => setEditForm(prev => ({ ...prev, amount: e.target.value }))}
//                   />
//                 </div>
//               </div>
//             </div>
//           )}
          
//           <DialogFooter>
//             <Button variant="outline" onClick={() => setEditDialogOpen(false)}>
//               Cancel
//             </Button>
//             <Button onClick={handleEditAmount} disabled={!editForm.amount || (!editForm.effectiveDate && !isHistoricalRent(selectedRent))}>
//               Save Changes
//             </Button>
//           </DialogFooter>
//         </DialogContent>
//       </Dialog>
//     </div>
//   );
// };

// export default RentManagementUI;



export default function page() {
  return (
    <div>page</div>
  )
}
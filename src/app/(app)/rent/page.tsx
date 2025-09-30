"use client";

import { Alert, AlertDescription } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from '@/components/ui/sheet';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { AlertCircle, Building2, Calendar, ChevronRight, Clock, DollarSign, History, Home, Pencil, Plus } from 'lucide-react';
import { useMemo, useState } from 'react';

// Mock data generator
const generateMockData = () => {
  const properties = [
    { id: 1, name: 'Sunset Apartments' },
    { id: 2, name: 'Downtown Complex' }
  ];
  
  const units = [
    { id: 1, name: 'Unit 101', propertyId: 1 },
    { id: 2, name: 'Unit 102', propertyId: 1 },
    { id: 3, name: 'Unit 103', propertyId: 1 },
    { id: 4, name: 'Unit 201', propertyId: 2 },
    { id: 5, name: 'Unit 202', propertyId: 2 }
  ];
  
  const rentHistory = [
    { id: 1, unitId: 1, amount: 1000, validFrom: new Date('2023-01-01'), validUntil: new Date('2024-01-01'), createdAt: new Date('2022-12-15') },
    { id: 2, unitId: 1, amount: 1200, validFrom: new Date('2024-01-01'), validUntil: new Date('2025-01-01'), createdAt: new Date('2023-12-20') },
    { id: 3, unitId: 1, amount: 1250, validFrom: new Date('2025-01-01'), validUntil: null, createdAt: new Date('2024-12-20') },
    
    { id: 4, unitId: 2, amount: 950, validFrom: new Date('2023-06-01'), validUntil: new Date('2024-03-01'), createdAt: new Date('2023-05-15') },
    { id: 5, unitId: 2, amount: 1100, validFrom: new Date('2024-03-01'), validUntil: new Date('2025-03-01'), createdAt: new Date('2024-02-15') },
    { id: 6, unitId: 2, amount: 1150, validFrom: new Date('2025-03-01'), validUntil: null, createdAt: new Date('2025-02-20') },
    
    { id: 7, unitId: 3, amount: 1300, validFrom: new Date('2024-06-01'), validUntil: null, createdAt: new Date('2024-05-15') },
    
    { id: 8, unitId: 4, amount: 1500, validFrom: new Date('2024-01-01'), validUntil: null, createdAt: new Date('2023-12-10') },
    
    { id: 9, unitId: 5, amount: 1400, validFrom: new Date('2024-02-01'), validUntil: null, createdAt: new Date('2024-01-15') }
  ];
  
  return { properties, units, rentHistory };
};

const RentManagementSystem = () => {
  const { properties, units, rentHistory: initialRentHistory } = generateMockData();
  const [selectedProperty, setSelectedProperty] = useState(properties[0].id.toString());
  const [rentHistory, setRentHistory] = useState(initialRentHistory);
  const [showHistoryDrawer, setShowHistoryDrawer] = useState(false);
  const [showAddRentDrawer, setShowAddRentDrawer] = useState(false);
  const [showBulkAddDrawer, setShowBulkAddDrawer] = useState(false);
  const [showEditDialog, setShowEditDialog] = useState(false);
  const [selectedUnit, setSelectedUnit] = useState(null);
  const [editingRent, setEditingRent] = useState(null);
  const [editAmount, setEditAmount] = useState('');
  const [selectedUnitsForBulk, setSelectedUnitsForBulk] = useState([]);
  const [newRentForm, setNewRentForm] = useState({
    amount: '',
    effectiveDate: ''
  });
  const [bulkRentForm, setBulkRentForm] = useState({
    amount: '',
    effectiveDate: ''
  });

  const propertyUnits = useMemo(() => 
    units.filter(u => u.propertyId === parseInt(selectedProperty)),
    [selectedProperty]
  );

  const getActiveRent = (unitId) => {
    const now = new Date();
    return rentHistory
      .filter(r => r.unitId === unitId)
      .filter(r => new Date(r.validFrom) <= now && (!r.validUntil || new Date(r.validUntil) > now))
      .sort((a, b) => new Date(b.validFrom) - new Date(a.validFrom))[0];
  };

  const getUnitHistory = (unitId) => {
    return rentHistory
      .filter(r => r.unitId === unitId)
      .sort((a, b) => new Date(b.validFrom) - new Date(a.validFrom));
  };

  const activeRents = useMemo(() => {
    return propertyUnits.map(unit => ({
      unit,
      activeRent: getActiveRent(unit.id)
    }));
  }, [propertyUnits, rentHistory]);

  const formatDate = (date) => {
    if (!date) return 'Ongoing';
    return new Date(date).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(amount);
  };

  const handleViewHistory = (unit) => {
    setSelectedUnit(unit);
    setShowHistoryDrawer(true);
  };

  const handleAddRent = (unit) => {
    setSelectedUnit(unit);
    setShowAddRentDrawer(true);
  };

  const handleEditHistoryItem = (rent) => {
    setEditingRent(rent);
    setEditAmount(rent.amount.toString());
    setShowEditDialog(true);
  };

  const handleEditSubmit = () => {
    if (!editAmount || !editingRent) return;

    setRentHistory(prev => prev.map(r => 
      r.id === editingRent.id ? { ...r, amount: parseFloat(editAmount), updatedAt: new Date() } : r
    ));
    setShowEditDialog(false);
    setEditingRent(null);
    setEditAmount('');
  };

  const handleAddRentSubmit = () => {
    if (!newRentForm.amount || !newRentForm.effectiveDate || !selectedUnit) return;

    const effectiveDate = new Date(newRentForm.effectiveDate);
    const newRentId = Math.max(...rentHistory.map(r => r.id)) + 1;

    const newRent = {
      id: newRentId,
      unitId: selectedUnit.id,
      amount: parseFloat(newRentForm.amount),
      validFrom: effectiveDate,
      validUntil: null,
      createdAt: new Date()
    };

    const currentActiveRent = getActiveRent(selectedUnit.id);
    if (currentActiveRent) {
      setRentHistory(prev => prev.map(r => 
        r.id === currentActiveRent.id ? { ...r, validUntil: effectiveDate } : r
      ));
    }

    setRentHistory(prev => [...prev, newRent]);
    
    setShowAddRentDrawer(false);
    setNewRentForm({ amount: '', effectiveDate: '' });
    setSelectedUnit(null);
  };

  const handleBulkAddSubmit = () => {
    if (!bulkRentForm.amount || !bulkRentForm.effectiveDate || selectedUnitsForBulk.length === 0) return;

    const effectiveDate = new Date(bulkRentForm.effectiveDate);
    let maxId = Math.max(...rentHistory.map(r => r.id));

    selectedUnitsForBulk.forEach(unitId => {
      maxId += 1;
      const newRent = {
        id: maxId,
        unitId: unitId,
        amount: parseFloat(bulkRentForm.amount),
        validFrom: effectiveDate,
        validUntil: null,
        createdAt: new Date()
      };

      const currentActiveRent = getActiveRent(unitId);
      if (currentActiveRent) {
        setRentHistory(prev => prev.map(r => 
          r.id === currentActiveRent.id ? { ...r, validUntil: effectiveDate } : r
        ));
      }

      setRentHistory(prev => [...prev, newRent]);
    });

    setShowBulkAddDrawer(false);
    setBulkRentForm({ amount: '', effectiveDate: '' });
    setSelectedUnitsForBulk([]);
  };

  const toggleAllUnits = () => {
    if (selectedUnitsForBulk.length === propertyUnits.length) {
      setSelectedUnitsForBulk([]);
    } else {
      setSelectedUnitsForBulk(propertyUnits.map(u => u.id));
    }
  };

  const toggleUnitSelection = (unitId) => {
    setSelectedUnitsForBulk(prev => 
      prev.includes(unitId) 
        ? prev.filter(id => id !== unitId)
        : [...prev, unitId]
    );
  };

  return (
    <div className="min-h-screen bg-background p-6">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="text-3xl flex items-center gap-2">
                  <Building2 className="w-8 h-8 text-primary" />
                  Rent Management
                </CardTitle>
                <CardDescription className="mt-2">
                  View active rent and manage changes per unit
                </CardDescription>
              </div>
              <Button onClick={() => setShowBulkAddDrawer(true)}>
                <Plus className="w-4 h-4 mr-2" />
                Add Rent
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              <Label>Select Property</Label>
              <Select value={selectedProperty} onValueChange={setSelectedProperty}>
                <SelectTrigger className="w-full md:w-64">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {properties.map(p => (
                    <SelectItem key={p.id} value={p.id.toString()}>{p.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </CardContent>
        </Card>

        {/* Active Rents Table */}
        <Card>
          <CardHeader>
            <CardTitle>Active Rents</CardTitle>
            <CardDescription>Current rent amount for each unit</CardDescription>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Unit</TableHead>
                  <TableHead>Current Rent</TableHead>
                  <TableHead>Effective Since</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {activeRents.map(({ unit, activeRent }) => (
                  <TableRow key={unit.id}>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <Home className="w-4 h-4 text-muted-foreground" />
                        <span className="font-medium">{unit.name}</span>
                      </div>
                    </TableCell>
                    <TableCell>
                      {activeRent ? (
                        <div className="flex items-center gap-1">
                          <DollarSign className="w-4 h-4 text-green-600" />
                          <span className="font-semibold">{formatCurrency(activeRent.amount)}</span>
                        </div>
                      ) : (
                        <span className="text-muted-foreground">No active rent</span>
                      )}
                    </TableCell>
                    <TableCell>
                      {activeRent ? formatDate(activeRent.validFrom) : '-'}
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-3">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleViewHistory(unit)}
                        >
                          <History className="w-4 h-4 mr-1" />
                          View History
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleAddRent(unit)}
                          className="text-green-600 hover:text-green-700"
                        >
                          <Plus className="w-4 h-4 mr-1" />
                          Add New Rent
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>

        {/* History Sheet */}
        <Sheet open={showHistoryDrawer} onOpenChange={setShowHistoryDrawer}>
          <SheetContent className="w-full sm:max-w-2xl overflow-y-auto">
            <SheetHeader>
              <SheetTitle className="flex items-center gap-2">
                <History className="w-5 h-5" />
                Rent History - {selectedUnit?.name}
              </SheetTitle>
              <SheetDescription>
                Complete rent change history for this unit
              </SheetDescription>
            </SheetHeader>
            
            <div className="mt-6 space-y-4">
              {selectedUnit && getUnitHistory(selectedUnit.id).map((rent, index) => {
                const isActive = !rent.validUntil && new Date(rent.validFrom) <= new Date();
                const isFuture = new Date(rent.validFrom) > new Date();
                
                return (
                  <Card key={rent.id} className={isActive ? 'border-green-500' : isFuture ? 'border-blue-500' : ''}>
                    <CardContent className="pt-6">
                      <div className="flex items-start justify-between mb-3">
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-2">
                            <span className="text-2xl font-bold">{formatCurrency(rent.amount)}</span>
                            {isActive && <Badge className="bg-green-600">Active</Badge>}
                            {isFuture && <Badge className="bg-blue-600">Scheduled</Badge>}
                          </div>
                          <div className="space-y-1 text-sm text-muted-foreground">
                            <div className="flex items-center gap-2">
                              <Calendar className="w-4 h-4" />
                              <span>From: <strong>{formatDate(rent.validFrom)}</strong></span>
                            </div>
                            <div className="flex items-center gap-2">
                              <Calendar className="w-4 h-4" />
                              <span>Until: <strong>{formatDate(rent.validUntil)}</strong></span>
                            </div>
                            <div className="flex items-center gap-2">
                              <Clock className="w-4 h-4" />
                              <span>Created: {formatDate(rent.createdAt)}</span>
                            </div>
                          </div>
                        </div>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleEditHistoryItem(rent)}
                        >
                          <Pencil className="w-4 h-4 mr-1" />
                          Edit
                        </Button>
                      </div>
                      
                      {index < getUnitHistory(selectedUnit.id).length - 1 && (
                        <div className="flex items-center justify-center mt-4">
                          <ChevronRight className="w-5 h-5 text-muted-foreground transform rotate-90" />
                        </div>
                      )}
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          </SheetContent>
        </Sheet>

        {/* Add New Rent Dialog */}
        <Dialog open={showAddRentDrawer} onOpenChange={setShowAddRentDrawer}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Add New Rent</DialogTitle>
              <DialogDescription>{selectedUnit?.name}</DialogDescription>
            </DialogHeader>

            <div className="space-y-4">
              <Alert>
                <AlertCircle className="h-4 w-4" />
                <AlertDescription>
                  The current rent will automatically end on the effective date you specify, and the new rent will begin.
                </AlertDescription>
              </Alert>

              {selectedUnit && getActiveRent(selectedUnit.id) && (
                <Card className="bg-muted">
                  <CardContent className="pt-6">
                    <p className="text-sm font-medium mb-2">Current Active Rent</p>
                    <div className="flex items-center justify-between">
                      <span className="text-lg font-bold">
                        {formatCurrency(getActiveRent(selectedUnit.id).amount)}
                      </span>
                      <span className="text-sm text-muted-foreground">
                        Since {formatDate(getActiveRent(selectedUnit.id).validFrom)}
                      </span>
                    </div>
                  </CardContent>
                </Card>
              )}

              <div className="space-y-2">
                <Label>New Rent Amount</Label>
                <Input
                  type="number"
                  step="0.01"
                  value={newRentForm.amount}
                  onChange={(e) => setNewRentForm({...newRentForm, amount: e.target.value})}
                  placeholder="0.00"
                />
              </div>

              <div className="space-y-2">
                <Label>Effective Date</Label>
                <Input
                  type="date"
                  value={newRentForm.effectiveDate}
                  onChange={(e) => setNewRentForm({...newRentForm, effectiveDate: e.target.value})}
                />
                <p className="text-sm text-muted-foreground">
                  The date when this new rent amount becomes effective
                </p>
              </div>
            </div>

            <DialogFooter>
              <Button
                variant="outline"
                onClick={() => {
                  setShowAddRentDrawer(false);
                  setNewRentForm({ amount: '', effectiveDate: '' });
                  setSelectedUnit(null);
                }}
              >
                Cancel
              </Button>
              <Button onClick={handleAddRentSubmit} className="bg-green-600 hover:bg-green-700">
                <Plus className="w-4 h-4 mr-2" />
                Add Rent
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* Edit Amount Dialog */}
        <Dialog open={showEditDialog} onOpenChange={setShowEditDialog}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Edit Rent Amount</DialogTitle>
            </DialogHeader>

            <div className="space-y-4">
              <Alert variant="destructive">
                <AlertCircle className="h-4 w-4" />
                <AlertDescription>
                  Modifying rent amounts can affect reporting. Only the amount can be changed; dates remain immutable.
                </AlertDescription>
              </Alert>

              <div className="space-y-2">
                <Label>Effective From (Immutable)</Label>
                <Input
                  type="text"
                  value={editingRent ? formatDate(editingRent.validFrom) : ''}
                  disabled
                />
              </div>

              <div className="space-y-2">
                <Label>Effective Until (Immutable)</Label>
                <Input
                  type="text"
                  value={editingRent ? formatDate(editingRent.validUntil) : ''}
                  disabled
                />
              </div>

              <div className="space-y-2">
                <Label>Amount</Label>
                <Input
                  type="number"
                  step="0.01"
                  value={editAmount}
                  onChange={(e) => setEditAmount(e.target.value)}
                  autoFocus
                />
              </div>
            </div>

            <DialogFooter>
              <Button
                variant="outline"
                onClick={() => {
                  setShowEditDialog(false);
                  setEditingRent(null);
                  setEditAmount('');
                }}
              >
                Cancel
              </Button>
              <Button onClick={handleEditSubmit}>Save Changes</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* Bulk Add Rent Dialog */}
        <Dialog open={showBulkAddDrawer} onOpenChange={setShowBulkAddDrawer}>
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Add Rent to Multiple Units</DialogTitle>
              <DialogDescription>Select units and set new rent amount</DialogDescription>
            </DialogHeader>

            <div className="space-y-4">
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <Label>Select Units</Label>
                  <Button
                    variant="link"
                    size="sm"
                    onClick={toggleAllUnits}
                  >
                    {selectedUnitsForBulk.length === propertyUnits.length ? 'Deselect All' : 'Select All'}
                  </Button>
                </div>
                
                <Card>
                  <CardContent className="pt-6 max-h-64 overflow-y-auto space-y-2">
                    {propertyUnits.map(unit => {
                      const activeRent = getActiveRent(unit.id);
                      const isSelected = selectedUnitsForBulk.includes(unit.id);
                      
                      return (
                        <div 
                          key={unit.id} 
                          className={`flex items-center gap-3 p-3 rounded-md border ${isSelected ? 'bg-accent' : ''}`}
                        >
                          <Checkbox
                            checked={isSelected}
                            onCheckedChange={() => toggleUnitSelection(unit.id)}
                          />
                          <div className="flex-1 flex items-center justify-between">
                            <span className="font-medium">{unit.name}</span>
                            {activeRent && (
                              <span className="text-sm text-muted-foreground">
                                Current: {formatCurrency(activeRent.amount)}
                              </span>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </CardContent>
                </Card>
                
                {selectedUnitsForBulk.length > 0 && (
                  <p className="text-sm text-muted-foreground">
                    {selectedUnitsForBulk.length} unit(s) selected
                  </p>
                )}
              </div>

              <Alert>
                <AlertCircle className="h-4 w-4" />
                <AlertDescription>
                  Current active rents for selected units will automatically end on the effective date, and the new rent will begin.
                </AlertDescription>
              </Alert>

              <div className="space-y-2">
                <Label>New Rent Amount</Label>
                <Input
                  type="number"
                  step="0.01"
                  value={bulkRentForm.amount}
                  onChange={(e) => setBulkRentForm({...bulkRentForm, amount: e.target.value})}
                  placeholder="0.00"
                />
              </div>

              <div className="space-y-2">
                <Label>Effective Date</Label>
                <Input
                  type="date"
                  value={bulkRentForm.effectiveDate}
                  onChange={(e) => setBulkRentForm({...bulkRentForm, effectiveDate: e.target.value})}
                />
                <p className="text-sm text-muted-foreground">
                  The date when this new rent amount becomes effective
                </p>
              </div>
            </div>

            <DialogFooter>
              <Button
                variant="outline"
                onClick={() => {
                  setShowBulkAddDrawer(false);
                  setBulkRentForm({ amount: '', effectiveDate: '' });
                  setSelectedUnitsForBulk([]);
                }}
              >
                Cancel
              </Button>
              <Button 
                onClick={handleBulkAddSubmit}
                disabled={selectedUnitsForBulk.length === 0}
              >
                <Plus className="w-4 h-4 mr-2" />
                Add Rent to {selectedUnitsForBulk.length} Unit{selectedUnitsForBulk.length !== 1 ? 's' : ''}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </div>
  );
};

export default RentManagementSystem;
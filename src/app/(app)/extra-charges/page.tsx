"use client"

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { AlertCircle, ArrowRight, ChevronDown, ChevronRight, DollarSign, Library, MoreVertical, Plus, Search, Users, X } from 'lucide-react';
import Link from 'next/link';
import React, { useState } from 'react';

// Available units and tenants for selection
const availableUnits = [
  { id: 'u1', name: 'A-101', property: 'Palm Heights' },
  { id: 'u2', name: 'A-102', property: 'Palm Heights' },
  { id: 'u3', name: 'B-102', property: 'Palm Heights' },
  { id: 'u4', name: 'B-205', property: 'Palm Heights' },
  { id: 'u5', name: 'C-205', property: 'Sunset Villa' },
  { id: 'u6', name: 'C-301', property: 'Sunset Villa' },
];

const availableTenants = [
  { id: 't1', name: 'Gerison Song', unit: 'B-102' },
  { id: 't2', name: 'Jane Doe', unit: 'A-101' },
  { id: 't3', name: 'John Smith', unit: 'C-205' },
  { id: 't4', name: 'Sarah Johnson', unit: 'A-204' },
  { id: 't5', name: 'Mike Wilson', unit: 'B-205' },
];

// Sample data - grouped by tenant, showing all their charges
const sampleTenantCharges = [
  {
    tenantId: 1,
    tenant: 'Gerison Song',
    unit: 'B-102',
    property: 'Palm Heights',
    charges: [
      {
        chargeId: 1,
        chargeName: 'Security Fee',
        totalDue: 100,
        status: 'partial',
        payments: [
          { month: 'October 2025', amount: 50, status: 'paid', paidDate: '2025-10-05', method: 'Bank Transfer' },
          { month: 'September 2025', amount: 50, status: 'paid', paidDate: '2025-09-04', method: 'Cash' },
          { month: 'August 2025', amount: 50, status: 'unpaid', dueDate: '2025-08-01' },
          { month: 'July 2025', amount: 50, status: 'unpaid', dueDate: '2025-07-01' },
        ]
      },
      {
        chargeId: 2,
        chargeName: 'Parking Fee',
        totalDue: 60,
        status: 'unpaid',
        payments: [
          { month: 'October 2025', amount: 30, status: 'unpaid', dueDate: '2025-10-01' },
          { month: 'September 2025', amount: 30, status: 'unpaid', dueDate: '2025-09-01' },
        ]
      }
    ]
  },
  {
    tenantId: 2,
    tenant: 'Jane Doe',
    unit: 'A-101',
    property: 'Palm Heights',
    charges: [
      {
        chargeId: 3,
        chargeName: 'Garbage Collection',
        totalDue: 75,
        status: 'unpaid',
        payments: [
          { month: 'October 2025', amount: 25, status: 'unpaid', dueDate: '2025-10-01' },
          { month: 'September 2025', amount: 25, status: 'unpaid', dueDate: '2025-09-01' },
          { month: 'August 2025', amount: 25, status: 'unpaid', dueDate: '2025-08-01' },
        ]
      }
    ]
  },
  {
    tenantId: 3,
    tenant: 'John Smith',
    unit: 'C-205',
    property: 'Sunset Villa',
    charges: [
      {
        chargeId: 4,
        chargeName: 'Parking Fee',
        totalDue: 0,
        status: 'paid',
        payments: [
          { month: 'October 2025', amount: 30, status: 'paid', paidDate: '2025-10-01', method: 'Bank Transfer' },
          { month: 'September 2025', amount: 30, status: 'paid', paidDate: '2025-09-01', method: 'Bank Transfer' },
        ]
      },
      {
        chargeId: 5,
        chargeName: 'Security Fee',
        totalDue: 0,
        status: 'paid',
        payments: [
          { month: 'October 2025', amount: 50, status: 'paid', paidDate: '2025-10-02', method: 'Cash' },
        ]
      }
    ]
  },
  {
    tenantId: 4,
    tenant: 'Sarah Johnson',
    unit: 'A-204',
    property: 'Palm Heights',
    charges: [
      {
        chargeId: 6,
        chargeName: 'Security Fee',
        totalDue: 150,
        status: 'unpaid',
        payments: [
          { month: 'October 2025', amount: 50, status: 'unpaid', dueDate: '2025-10-01' },
          { month: 'September 2025', amount: 50, status: 'unpaid', dueDate: '2025-09-01' },
          { month: 'August 2025', amount: 50, status: 'unpaid', dueDate: '2025-08-01' },
        ]
      }
    ]
  },
];

export default function ExtraChargesManagement() {
  const [tenantCharges, setTenantCharges] = useState(sampleTenantCharges);
  const [expandedTenants, setExpandedTenants] = useState<number[]>([]);
  const [expandedCharges, setExpandedCharges] = useState<number[]>([]);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [paymentDialogOpen, setPaymentDialogOpen] = useState(false);
  const [editPaymentDialogOpen, setEditPaymentDialogOpen] = useState(false);
  const [selectedPayment, setSelectedPayment] = useState<{ tenant: typeof sampleTenantCharges[0]; charge: typeof sampleTenantCharges[0]['charges'][0]; payment: typeof sampleTenantCharges[0]['charges'][0]['payments'][0] } | null>(null);
  const [filterTenant, setFilterTenant] = useState('');
  const [filterProperty, setFilterProperty] = useState('all');
  const [filterStatus, setFilterStatus] = useState('all');
  
  // New charge form state
  const [newCharge, setNewCharge] = useState<{
    chargeName: string;
    amount: string;
    frequency: string;
    dueDate: string;
    applicationTab: string;
    selectedProperty: string;
    selectedUnits: typeof availableUnits;
    selectedTenants: typeof availableTenants;
  }>({
    chargeName: '',
    amount: '',
    frequency: '',
    dueDate: '',
    applicationTab: 'property',
    selectedProperty: '',
    selectedUnits: [],
    selectedTenants: []
  });

  // Unit/Tenant search
  const [unitSearch, setUnitSearch] = useState('');
  const [tenantSearch, setTenantSearch] = useState('');

  // Payment form state
  const [paymentForm, setPaymentForm] = useState({
    amount: '',
    date: '',
    method: ''
  });

  // Calculate stats
  const totalUnpaid = tenantCharges.reduce((sum, tenant) => 
    sum + tenant.charges.reduce((chargeSum, charge) => chargeSum + charge.totalDue, 0), 0
  );
  
  const overdueCount = tenantCharges.reduce((count, tenant) => 
    count + tenant.charges.filter(c => c.status === 'unpaid').length, 0
  );
  
  const tenantsAffected = tenantCharges.filter(t => 
    t.charges.some(c => c.totalDue > 0)
  ).length;

  const toggleTenant = (tenantId: number) => {
    setExpandedTenants(prev => 
      prev.includes(tenantId) ? prev.filter(id => id !== tenantId) : [...prev, tenantId]
    );
  };

  const toggleCharge = (chargeId: number) => {
    setExpandedCharges(prev => 
      prev.includes(chargeId) ? prev.filter(id => id !== chargeId) : [...prev, chargeId]
    );
  };

  const getStatusColor = (status: string) => {
    switch(status) {
      case 'paid': return 'bg-green-500/10 text-green-700 dark:text-green-400 hover:bg-green-500/10 border-green-200 dark:border-green-800';
      case 'partial': return 'bg-yellow-500/10 text-yellow-700 dark:text-yellow-400 hover:bg-yellow-500/10 border-yellow-200 dark:border-yellow-800';
      case 'unpaid': return 'bg-red-500/10 text-red-700 dark:text-red-400 hover:bg-red-500/10 border-red-200 dark:border-red-800';
      default: return 'bg-muted text-muted-foreground hover:bg-muted';
    }
  };

  const filteredTenantCharges = tenantCharges.filter(tenant => {
    const matchesTenant = filterTenant === '' || 
      tenant.tenant.toLowerCase().includes(filterTenant.toLowerCase());
    const matchesProperty = filterProperty === 'all' || tenant.property === filterProperty;
    const matchesStatus = filterStatus === 'all' || 
      tenant.charges.some(c => c.status === filterStatus);
    return matchesTenant && matchesProperty && matchesStatus;
  });

  const handleAddPayment = (tenant: typeof sampleTenantCharges[0], charge: typeof sampleTenantCharges[0]['charges'][0], payment: typeof sampleTenantCharges[0]['charges'][0]['payments'][0]) => {
    setSelectedPayment({ tenant, charge, payment });
    setPaymentDialogOpen(true);
  };

  const handleEditPayment = (tenant: typeof sampleTenantCharges[0], charge: typeof sampleTenantCharges[0]['charges'][0], payment: typeof sampleTenantCharges[0]['charges'][0]['payments'][0]) => {
    setSelectedPayment({ tenant, charge, payment });
    setPaymentForm({
      amount: payment.amount.toString(),
      date: payment.paidDate || '',
      method: payment.method || ''
    });
    setEditPaymentDialogOpen(true);
  };

  const handleDeletePayment = (tenantId: number, chargeId: number, paymentMonth: string) => {
    setTenantCharges(prev => prev.map(tenant => {
      if (tenant.tenantId !== tenantId) return tenant;
      return {
        ...tenant,
        charges: tenant.charges.map(charge => {
          if (charge.chargeId !== chargeId) return charge;
          return {
            ...charge,
            payments: charge.payments.filter(p => p.month !== paymentMonth)
          };
        })
      };
    }));
  };

  const handleRecordPayment = () => {
    // Implementation would update the payment status
    setPaymentDialogOpen(false);
    setSelectedPayment(null);
    setPaymentForm({ amount: '', date: '', method: '' });
  };

  const handleUpdatePayment = () => {
    // Implementation would update the existing payment
    setEditPaymentDialogOpen(false);
    setSelectedPayment(null);
    setPaymentForm({ amount: '', date: '', method: '' });
  };

  const addSelectedUnit = (unit: typeof availableUnits[0]) => {
    if (!newCharge.selectedUnits.find(u => u.id === unit.id)) {
      setNewCharge({
        ...newCharge,
        selectedUnits: [...newCharge.selectedUnits, unit]
      });
    }
    setUnitSearch('');
  };

  const removeSelectedUnit = (unitId: string) => {
    setNewCharge({
      ...newCharge,
      selectedUnits: newCharge.selectedUnits.filter(u => u.id !== unitId)
    });
  };

  const addSelectedTenant = (tenant: typeof availableTenants[0]) => {
    if (!newCharge.selectedTenants.find(t => t.id === tenant.id)) {
      setNewCharge({
        ...newCharge,
        selectedTenants: [...newCharge.selectedTenants, tenant]
      });
    }
    setTenantSearch('');
  };

  const removeSelectedTenant = (tenantId: string) => {
    setNewCharge({
      ...newCharge,
      selectedTenants: newCharge.selectedTenants.filter(t => t.id !== tenantId)
    });
  };

  const filteredUnits = availableUnits.filter(unit => 
    unit.name.toLowerCase().includes(unitSearch.toLowerCase())
  );

  const filteredTenants = availableTenants.filter(tenant => 
    tenant.name.toLowerCase().includes(tenantSearch.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-background p-4 md:p-8">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header with Navigation */}
        <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-sm text-muted-foreground mb-2">
              <span>Extra Charges</span>
              <ArrowRight className="h-4 w-4" />
              <span className="text-foreground font-medium">Active Charges & Payments</span>
            </div>
            <h1 className="text-3xl font-bold tracking-tight">Active Charges & Payments</h1>
            <p className="text-muted-foreground">Track payments and manage active charge instances</p>
          </div>
          <div className="flex gap-2">
            <TooltipProvider>
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button variant="outline" size="sm" asChild>
                    <Link href="/extra-charges/catalog">
                      <Library className="h-4 w-4 mr-2" />
                      Charge Catalog
                    </Link>
                  </Button>
                </TooltipTrigger>
                <TooltipContent>
                  <p>Manage charge definitions</p>
                </TooltipContent>
              </Tooltip>
            </TooltipProvider>
            <Button variant="outline" size="sm" className="gap-2">
              <Plus className="h-4 w-4" />
              <span className="hidden sm:inline">Apply Existing Charge</span>
              <span className="sm:hidden">Apply Charge</span>
            </Button>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 md:gap-6">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Unpaid</CardTitle>
              <div className="h-8 w-8 rounded-full bg-red-500/10 flex items-center justify-center">
                <DollarSign className="h-4 w-4 text-red-600 dark:text-red-400" />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-2xl md:text-3xl font-bold">${totalUnpaid.toFixed(2)}</div>
              <p className="text-xs text-muted-foreground mt-1">Outstanding charges</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Overdue Charges</CardTitle>
              <div className="h-8 w-8 rounded-full bg-orange-500/10 flex items-center justify-center">
                <AlertCircle className="h-4 w-4 text-orange-600 dark:text-orange-400" />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-2xl md:text-3xl font-bold">{overdueCount}</div>
              <p className="text-xs text-muted-foreground mt-1">Unpaid charge types</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Tenants Affected</CardTitle>
              <div className="h-8 w-8 rounded-full bg-blue-500/10 flex items-center justify-center">
                <Users className="h-4 w-4 text-blue-600 dark:text-blue-400" />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-2xl md:text-3xl font-bold">{tenantsAffected}</div>
              <p className="text-xs text-muted-foreground mt-1">With unpaid balances</p>
            </CardContent>
          </Card>
        </div>

        {/* Action Button */}
        <div className="flex justify-end">
          <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
            <DialogTrigger asChild>
              <Button className="gap-2">
                <Plus className="h-4 w-4" />
                Apply New Extra Charge
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>Apply New Extra Charge</DialogTitle>
                <DialogDescription>
                  Create and assign a new charge to properties, units, or specific tenants.
                </DialogDescription>
              </DialogHeader>
              
              <div className="space-y-4 py-4">
                {/* Charge Details */}
                <div className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="charge-name">Charge Name</Label>
                      <Select value={newCharge.chargeName} onValueChange={(val) => setNewCharge({...newCharge, chargeName: val})}>
                        <SelectTrigger id="charge-name">
                          <SelectValue placeholder="Select charge type" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="garbage">Garbage Collection</SelectItem>
                          <SelectItem value="security">Security Fee</SelectItem>
                          <SelectItem value="parking">Parking</SelectItem>
                          <SelectItem value="water">Water</SelectItem>
                          <SelectItem value="custom">Custom...</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="amount">Amount</Label>
                      <Input 
                        id="amount" 
                        type="number" 
                        placeholder="$0.00"
                        value={newCharge.amount}
                        onChange={(e) => setNewCharge({...newCharge, amount: e.target.value})}
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="frequency">Frequency</Label>
                      <Select value={newCharge.frequency} onValueChange={(val) => setNewCharge({...newCharge, frequency: val})}>
                        <SelectTrigger id="frequency">
                          <SelectValue placeholder="Select frequency" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="one-time">One-time</SelectItem>
                          <SelectItem value="monthly">Monthly</SelectItem>
                          <SelectItem value="quarterly">Quarterly</SelectItem>
                          <SelectItem value="yearly">Yearly</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="due-date">Due Date</Label>
                      <Input 
                        id="due-date" 
                        type="date"
                        value={newCharge.dueDate}
                        onChange={(e) => setNewCharge({...newCharge, dueDate: e.target.value})}
                      />
                    </div>
                  </div>
                </div>

                {/* Application Tabs */}
                <Tabs value={newCharge.applicationTab} onValueChange={(val) => setNewCharge({...newCharge, applicationTab: val})}>
                  <TabsList className="grid w-full grid-cols-3">
                    <TabsTrigger value="property">By Property</TabsTrigger>
                    <TabsTrigger value="unit">By Unit</TabsTrigger>
                    <TabsTrigger value="tenant">By Tenant</TabsTrigger>
                  </TabsList>
                  
                  <TabsContent value="property" className="space-y-4">
                    <div className="space-y-2">
                      <Label htmlFor="property-select">Select Property</Label>
                      <Select value={newCharge.selectedProperty} onValueChange={(val) => setNewCharge({...newCharge, selectedProperty: val})}>
                        <SelectTrigger id="property-select">
                          <SelectValue placeholder="Choose a property" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="palm-heights">Palm Heights (28 units)</SelectItem>
                          <SelectItem value="sunset-villa">Sunset Villa (16 units)</SelectItem>
                          <SelectItem value="ocean-view">Ocean View Apartments (42 units)</SelectItem>
                        </SelectContent>
                      </Select>
                      {newCharge.selectedProperty && (
                        <p className="text-sm text-green-600 font-medium">
                          ✓ This will apply to all units at {newCharge.selectedProperty === 'palm-heights' ? 'Palm Heights' : newCharge.selectedProperty === 'sunset-villa' ? 'Sunset Villa' : 'Ocean View Apartments'}
                        </p>
                      )}
                    </div>
                  </TabsContent>
                  
                  <TabsContent value="unit" className="space-y-4">
                    <div className="space-y-2">
                      <Label htmlFor="unit-select">Search and Select Units</Label>
                      <div className="relative">
                        <Input 
                          id="unit-select" 
                          placeholder="Type to search units (e.g., A-101)"
                          value={unitSearch}
                          onChange={(e) => setUnitSearch(e.target.value)}
                        />
                        {unitSearch && filteredUnits.length > 0 && (
                          <div className="absolute z-10 w-full mt-1 bg-white border rounded-md shadow-lg max-h-48 overflow-y-auto">
                            {filteredUnits.map(unit => (
                              <div 
                                key={unit.id}
                                className="px-4 py-2 hover:bg-gray-100 cursor-pointer"
                                onClick={() => addSelectedUnit(unit)}
                              >
                                <div className="font-medium">{unit.name}</div>
                                <div className="text-xs text-gray-600">{unit.property}</div>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                      
                      {/* Selected Units */}
                      {newCharge.selectedUnits.length > 0 && (
                        <div className="space-y-2 mt-3">
                          <Label className="text-sm">Selected Units ({newCharge.selectedUnits.length})</Label>
                          <div className="flex flex-wrap gap-2">
                            {newCharge.selectedUnits.map(unit => (
                              <Badge key={unit.id} variant="secondary" className="gap-1">
                                {unit.name}
                                <X 
                                  className="h-3 w-3 cursor-pointer" 
                                  onClick={() => removeSelectedUnit(unit.id)}
                                />
                              </Badge>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  </TabsContent>
                  
                  <TabsContent value="tenant" className="space-y-4">
                    <div className="space-y-2">
                      <Label htmlFor="tenant-select">Search and Select Tenants</Label>
                      <div className="relative">
                        <Input 
                          id="tenant-select" 
                          placeholder="Type to search tenants by name"
                          value={tenantSearch}
                          onChange={(e) => setTenantSearch(e.target.value)}
                        />
                        {tenantSearch && filteredTenants.length > 0 && (
                          <div className="absolute z-10 w-full mt-1 bg-white border rounded-md shadow-lg max-h-48 overflow-y-auto">
                            {filteredTenants.map(tenant => (
                              <div 
                                key={tenant.id}
                                className="px-4 py-2 hover:bg-gray-100 cursor-pointer"
                                onClick={() => addSelectedTenant(tenant)}
                              >
                                <div className="font-medium">{tenant.name}</div>
                                <div className="text-xs text-gray-600">Unit {tenant.unit}</div>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                      
                      {/* Selected Tenants */}
                      {newCharge.selectedTenants.length > 0 && (
                        <div className="space-y-2 mt-3">
                          <Label className="text-sm">Selected Tenants ({newCharge.selectedTenants.length})</Label>
                          <div className="flex flex-wrap gap-2">
                            {newCharge.selectedTenants.map(tenant => (
                              <Badge key={tenant.id} variant="secondary" className="gap-1">
                                {tenant.name}
                                <X 
                                  className="h-3 w-3 cursor-pointer" 
                                  onClick={() => removeSelectedTenant(tenant.id)}
                                />
                              </Badge>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  </TabsContent>
                </Tabs>
              </div>

              <DialogFooter>
                <Button variant="outline" onClick={() => setDialogOpen(false)}>Cancel</Button>
                <Button onClick={() => setDialogOpen(false)}>Apply Charge</Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>

        {/* Filters and Table */}
        <Card>
          <CardHeader>
            <CardTitle>Charge Records by Tenant</CardTitle>
            <CardDescription>View all extra charges for each tenant. Expand to see payment history.</CardDescription>
          </CardHeader>
          <CardContent>
            {/* Filters */}
            <div className="flex flex-col md:flex-row gap-4 mb-6">
              <div className="flex-1 relative">
                <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                <Input 
                  placeholder="Filter by tenant name..." 
                  className="pl-9"
                  value={filterTenant}
                  onChange={(e) => setFilterTenant(e.target.value)}
                />
              </div>
              <Select value={filterProperty} onValueChange={setFilterProperty}>
                <SelectTrigger className="w-full md:w-[200px]">
                  <SelectValue placeholder="Filter by property" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Properties</SelectItem>
                  <SelectItem value="Palm Heights">Palm Heights</SelectItem>
                  <SelectItem value="Sunset Villa">Sunset Villa</SelectItem>
                </SelectContent>
              </Select>
              <Select value={filterStatus} onValueChange={setFilterStatus}>
                <SelectTrigger className="w-full md:w-[200px]">
                  <SelectValue placeholder="Filter by status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Statuses</SelectItem>
                  <SelectItem value="paid">Paid</SelectItem>
                  <SelectItem value="partial">Partial</SelectItem>
                  <SelectItem value="unpaid">Unpaid</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Table */}
            <div className="border rounded-lg">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="w-[40px]"></TableHead>
                    <TableHead>Tenant</TableHead>
                    <TableHead>Total Due (All Charges)</TableHead>
                    <TableHead>Charge Count</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredTenantCharges.map((tenant) => (
                    <React.Fragment key={tenant.tenantId}>
                      {/* Tenant Row */}
                      <TableRow className="bg-gray-50">
                        <TableCell>
                          <Button 
                            variant="ghost" 
                            size="sm"
                            onClick={() => toggleTenant(tenant.tenantId)}
                            className="h-8 w-8 p-0"
                          >
                            {expandedTenants.includes(tenant.tenantId) ? 
                              <ChevronDown className="h-4 w-4" /> : 
                              <ChevronRight className="h-4 w-4" />
                            }
                          </Button>
                        </TableCell>
                        <TableCell>
                          <div>
                            <div className="font-medium">{tenant.tenant}</div>
                            <div className="text-sm text-gray-600">Unit {tenant.unit} • {tenant.property}</div>
                          </div>
                        </TableCell>
                        <TableCell>
                          <span className="font-semibold">
                            ${tenant.charges.reduce((sum, c) => sum + c.totalDue, 0).toFixed(2)}
                          </span>
                        </TableCell>
                        <TableCell>
                          <div className="flex gap-1">
                            <Badge variant="outline">{tenant.charges.length} charge{tenant.charges.length !== 1 ? 's' : ''}</Badge>
                          </div>
                        </TableCell>
                        <TableCell className="text-right">
                          <Button 
                            variant="ghost" 
                            size="sm"
                            onClick={() => toggleTenant(tenant.tenantId)}
                          >
                            View Details
                          </Button>
                        </TableCell>
                      </TableRow>
                      
                      {/* Expanded Charges for this Tenant */}
                      {expandedTenants.includes(tenant.tenantId) && tenant.charges.map((charge) => (
                        <React.Fragment key={charge.chargeId}>
                          <TableRow className="bg-blue-50">
                            <TableCell className="pl-12">
                              <Button 
                                variant="ghost" 
                                size="sm"
                                onClick={() => toggleCharge(charge.chargeId)}
                                className="h-8 w-8 p-0"
                              >
                                {expandedCharges.includes(charge.chargeId) ? 
                                  <ChevronDown className="h-4 w-4" /> : 
                                  <ChevronRight className="h-4 w-4" />
                                }
                              </Button>
                            </TableCell>
                            <TableCell>
                              <div className="font-medium">{charge.chargeName}</div>
                            </TableCell>
                            <TableCell>
                              <span className="font-semibold">${charge.totalDue.toFixed(2)}</span>
                            </TableCell>
                            <TableCell>
                              <Badge className={getStatusColor(charge.status)}>
                                {charge.status.charAt(0).toUpperCase() + charge.status.slice(1)}
                              </Badge>
                            </TableCell>
                            <TableCell className="text-right">
                              <DropdownMenu>
                                <DropdownMenuTrigger asChild>
                                  <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
                                    <MoreVertical className="h-4 w-4" />
                                  </Button>
                                </DropdownMenuTrigger>
                                <DropdownMenuContent align="end">
                                  <DropdownMenuItem>Edit Charge</DropdownMenuItem>
                                  <DropdownMenuItem className="text-red-600">Delete Charge</DropdownMenuItem>
                                </DropdownMenuContent>
                              </DropdownMenu>
                            </TableCell>
                          </TableRow>
                          
                          {/* Payment History for this Charge */}
                          {expandedCharges.includes(charge.chargeId) && (
                            <TableRow>
                              <TableCell colSpan={5} className="bg-white">
                                <div className="pl-16 pr-4 py-4">
                                  <h4 className="font-semibold mb-3 text-sm">Payment History - {charge.chargeName}</h4>
                                  <div className="space-y-2">
                                    {charge.payments.map((payment, idx) => (
                                      <div key={idx} className="flex items-center justify-between text-sm border rounded-lg p-3 bg-gray-50">
                                        <div className="flex items-center gap-4">
                                          <span className="font-medium min-w-[140px]">{payment.month}</span>
                                          <span className="font-semibold">${payment.amount.toFixed(2)}</span>
                                          <Badge className={getStatusColor(payment.status)}>
                                            {payment.status.charAt(0).toUpperCase() + payment.status.slice(1)}
                                          </Badge>
                                        </div>
                                        <div className="flex items-center gap-3">
                                          {payment.status === 'paid' && payment.paidDate && (
                                            <span className="text-gray-600 text-xs">
                                              Paid: {payment.paidDate} {payment.method && `• ${payment.method}`}
                                            </span>
                                          )}
                                          {payment.status === 'unpaid' && payment.dueDate && (
                                            <span className="text-red-600 text-xs">
                                              Due: {payment.dueDate}
                                            </span>
                                          )}
                                          <DropdownMenu>
                                            <DropdownMenuTrigger asChild>
                                              <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
                                                <MoreVertical className="h-4 w-4" />
                                              </Button>
                                            </DropdownMenuTrigger>
                                            <DropdownMenuContent align="end">
                                              {payment.status === 'unpaid' && (
                                                <DropdownMenuItem onClick={() => handleAddPayment(tenant, charge, payment)}>
                                                  Record Payment
                                                </DropdownMenuItem>
                                              )}
                                              {payment.status === 'paid' && (
                                                <DropdownMenuItem onClick={() => handleEditPayment(tenant, charge, payment)}>
                                                  Edit Payment
                                                </DropdownMenuItem>
                                              )}
                                              <DropdownMenuItem 
                                                className="text-red-600"
                                                onClick={() => handleDeletePayment(tenant.tenantId, charge.chargeId, payment.month)}
                                              >
                                                Delete Payment
                                              </DropdownMenuItem>
                                            </DropdownMenuContent>
                                          </DropdownMenu>
                                        </div>
                                      </div>
                                    ))}
                                  </div>
                                </div>
                              </TableCell>
                            </TableRow>
                          )}
                        </React.Fragment>
                      ))}
                    </React.Fragment>
                  ))}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>

        {/* Add Payment Dialog */}
        <Dialog open={paymentDialogOpen} onOpenChange={setPaymentDialogOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Record Payment</DialogTitle>
              <DialogDescription>
                {selectedPayment && (
                  <>Record payment for <strong>{selectedPayment.tenant.tenant}</strong> - {selectedPayment.charge.chargeName} ({selectedPayment.payment.month})</>
                )}
              </DialogDescription>
            </DialogHeader>
            
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label htmlFor="payment-amount">Amount Paid</Label>
                <Input 
                  id="payment-amount" 
                  type="number" 
                  placeholder="$0.00"
                  value={paymentForm.amount}
                  onChange={(e) => setPaymentForm({...paymentForm, amount: e.target.value})}
                />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="payment-date">Payment Date</Label>
                <Input 
                  id="payment-date" 
                  type="date"
                  value={paymentForm.date}
                  onChange={(e) => setPaymentForm({...paymentForm, date: e.target.value})}
                />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="payment-method">Payment Method</Label>
                <Select value={paymentForm.method} onValueChange={(val) => setPaymentForm({...paymentForm, method: val})}>
                  <SelectTrigger id="payment-method">
                    <SelectValue placeholder="Select method" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="cash">Cash</SelectItem>
                    <SelectItem value="bank">Bank Transfer</SelectItem>
                    <SelectItem value="check">Check</SelectItem>
                    <SelectItem value="card">Card</SelectItem>
                    <SelectItem value="mpesa">M-Pesa</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <DialogFooter>
              <Button variant="outline" onClick={() => setPaymentDialogOpen(false)}>Cancel</Button>
              <Button onClick={handleRecordPayment}>Record Payment</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* Edit Payment Dialog */}
        <Dialog open={editPaymentDialogOpen} onOpenChange={setEditPaymentDialogOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Edit Payment</DialogTitle>
              <DialogDescription>
                {selectedPayment && (
                  <>Update payment details for <strong>{selectedPayment.tenant.tenant}</strong> - {selectedPayment.charge.chargeName} ({selectedPayment.payment.month})</>
                )}
              </DialogDescription>
            </DialogHeader>
            
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label htmlFor="edit-payment-amount">Amount Paid</Label>
                <Input 
                  id="edit-payment-amount" 
                  type="number" 
                  placeholder="$0.00"
                  value={paymentForm.amount}
                  onChange={(e) => setPaymentForm({...paymentForm, amount: e.target.value})}
                />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="edit-payment-date">Payment Date</Label>
                <Input 
                  id="edit-payment-date" 
                  type="date"
                  value={paymentForm.date}
                  onChange={(e) => setPaymentForm({...paymentForm, date: e.target.value})}
                />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="edit-payment-method">Payment Method</Label>
                <Select value={paymentForm.method} onValueChange={(val) => setPaymentForm({...paymentForm, method: val})}>
                  <SelectTrigger id="edit-payment-method">
                    <SelectValue placeholder="Select method" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="cash">Cash</SelectItem>
                    <SelectItem value="bank">Bank Transfer</SelectItem>
                    <SelectItem value="check">Check</SelectItem>
                    <SelectItem value="card">Card</SelectItem>
                    <SelectItem value="mpesa">M-Pesa</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <DialogFooter>
              <Button variant="outline" onClick={() => setEditPaymentDialogOpen(false)}>Cancel</Button>
              <Button onClick={handleUpdatePayment}>Update Payment</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </div>
  );
}
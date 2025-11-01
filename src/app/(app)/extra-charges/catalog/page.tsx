"use client";

import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { DollarSign, Plus, MoreVertical, Search, X, Edit, Trash2, Users, History, ChevronRight } from 'lucide-react';

// Type definitions
type Property = {
    id: string;
    name: string;
    unitCount: number;
};

type Unit = {
    id: string;
    name: string;
    property: string;
};

type Tenant = {
    id: string;
    name: string;
    unit: string;
};

type PriceHistoryEntry = {
    amount: number;
    date: string;
    note: string;
};

type Charge = {
    id: number;
    name: string;
    description: string;
    amount: number;
    frequency: string;
    appliedTo: 'property' | 'units' | 'tenants';
    properties: string[];
    units: string[];
    tenants: string[];
    activeCount: number;
    createdDate: string;
    priceHistory: PriceHistoryEntry[];
};

// Custom table components
const Table = ({ children, ...props }: { children: React.ReactNode;[key: string]: unknown }) => (
  <table className="w-full caption-bottom text-sm" {...props}>{children}</table>
);
const TableHeader = ({ children, ...props }: { children: React.ReactNode;[key: string]: unknown }) => (
  <thead className="[&_tr]:border-b" {...props}>{children}</thead>
);
const TableBody = ({ children, ...props }: { children: React.ReactNode;[key: string]: unknown }) => (
  <tbody className="[&_tr:last-child]:border-0" {...props}>{children}</tbody>
);
const TableRow = ({ children, ...props }: { children: React.ReactNode;[key: string]: unknown }) => (
  <tr className="border-b transition-colors hover:bg-gray-50" {...props}>{children}</tr>
);
const TableHead = ({ children, className = '', ...props }: { children: React.ReactNode; className?: string;[key: string]: unknown }) => (
  <th className={`h-12 px-4 text-left align-middle font-medium text-gray-600 ${className}`} {...props}>{children}</th>
);
const TableCell = ({ children, className = '', ...props }: { children: React.ReactNode; className?: string;[key: string]: unknown }) => (
  <td className={`p-4 align-middle ${className}`} {...props}>{children}</td>
);

// Available properties, units and tenants for selection
const availableProperties: Property[] = [
  { id: 'p1', name: 'Palm Heights', unitCount: 28 },
  { id: 'p2', name: 'Sunset Villa', unitCount: 16 },
  { id: 'p3', name: 'Ocean View Apartments', unitCount: 42 },
];

const availableUnits: Unit[] = [
  { id: 'u1', name: 'A-101', property: 'Palm Heights' },
  { id: 'u2', name: 'A-102', property: 'Palm Heights' },
  { id: 'u3', name: 'B-102', property: 'Palm Heights' },
  { id: 'u4', name: 'B-205', property: 'Palm Heights' },
  { id: 'u5', name: 'C-205', property: 'Sunset Villa' },
  { id: 'u6', name: 'C-301', property: 'Sunset Villa' },
  { id: 'u7', name: 'D-101', property: 'Ocean View Apartments' },
  { id: 'u8', name: 'D-205', property: 'Ocean View Apartments' },
];

const availableTenants: Tenant[] = [
  { id: 't1', name: 'Gerison Song', unit: 'B-102' },
  { id: 't2', name: 'Jane Doe', unit: 'A-101' },
  { id: 't3', name: 'John Smith', unit: 'C-205' },
  { id: 't4', name: 'Sarah Johnson', unit: 'A-204' },
  { id: 't5', name: 'Mike Wilson', unit: 'B-205' },
  { id: 't6', name: 'Emily Davis', unit: 'C-301' },
];

// Sample extra charges catalog
const sampleCharges: Charge[] = [
  {
    id: 1,
    name: 'Security Fee',
    description: 'Monthly security service charge',
    amount: 50,
    frequency: 'Monthly',
    appliedTo: 'property',
    properties: ['Palm Heights', 'Sunset Villa'],
    units: [],
    tenants: [],
    activeCount: 35,
    createdDate: '2025-01-15',
    priceHistory: [
      { amount: 40, date: '2025-01-15', note: 'Initial price' },
      { amount: 50, date: '2025-06-01', note: 'Increased due to service upgrade' }
    ]
  },
  {
    id: 2,
    name: 'Garbage Collection',
    description: 'Weekly garbage collection service',
    amount: 25,
    frequency: 'Monthly',
    appliedTo: 'property',
    properties: ['Palm Heights'],
    units: [],
    tenants: [],
    activeCount: 28,
    createdDate: '2025-02-01',
    priceHistory: [
      { amount: 25, date: '2025-02-01', note: 'Initial price' }
    ]
  },
  {
    id: 3,
    name: 'Parking Fee',
    description: 'Dedicated parking space',
    amount: 30,
    frequency: 'Monthly',
    appliedTo: 'units',
    properties: [],
    units: ['A-101', 'B-102', 'C-205'],
    tenants: [],
    activeCount: 3,
    createdDate: '2025-03-10',
    priceHistory: [
      { amount: 25, date: '2025-03-10', note: 'Initial price' },
      { amount: 30, date: '2025-08-15', note: 'Market rate adjustment' }
    ]
  },
  {
    id: 4,
    name: 'Water Bill',
    description: 'Individual water consumption',
    amount: 15,
    frequency: 'Monthly',
    appliedTo: 'tenants',
    properties: [],
    units: [],
    tenants: ['Gerison Song', 'Jane Doe'],
    activeCount: 2,
    createdDate: '2025-04-05',
    priceHistory: [
      { amount: 12, date: '2025-04-05', note: 'Initial price' },
      { amount: 15, date: '2025-09-01', note: 'Utility rate increase' }
    ]
  },
  {
    id: 5,
    name: 'Pet Deposit',
    description: 'One-time pet deposit fee',
    amount: 200,
    frequency: 'One-time',
    appliedTo: 'tenants',
    properties: [],
    units: [],
    tenants: ['Mike Wilson'],
    activeCount: 1,
    createdDate: '2025-05-20',
    priceHistory: [
      { amount: 200, date: '2025-05-20', note: 'Initial price' }
    ]
  },
];

export default function ExtraChargesCatalog() {
    const [charges, setCharges] = useState<Charge[]>(sampleCharges);
  const [dialogOpen, setDialogOpen] = useState(false);
    // Dialog for showing which items a charge is applied to (properties/units/tenants)
    const [appliedDialogOpen, setAppliedDialogOpen] = useState(false);
    const [appliedDialogItems, setAppliedDialogItems] = useState<string[]>([]);
    const [appliedDialogTitle, setAppliedDialogTitle] = useState('');
  // Price history dialog state
  const [priceDialogOpen, setPriceDialogOpen] = useState(false);
  const [priceDialogCharge, setPriceDialogCharge] = useState<Charge | null>(null);
  const [newPrice, setNewPrice] = useState('');
  const [priceNote, setPriceNote] = useState('');
  const [editMode, setEditMode] = useState(false);
    const [selectedCharge, setSelectedCharge] = useState<Charge | null>(null);
  const [filterSearch, setFilterSearch] = useState('');
  const [filterFrequency, setFilterFrequency] = useState('all');
  
  // Form state
    const [form, setForm] = useState<{
        name: string;
        description: string;
        amount: string;
        frequency: string;
        applicationTab: 'property' | 'units' | 'tenants';
        selectedProperties: Property[];
        selectedUnits: Unit[];
        selectedTenants: Tenant[];
    }>({
    name: '',
    description: '',
    amount: '',
    frequency: '',
    applicationTab: 'property',
    selectedProperties: [],
    selectedUnits: [],
    selectedTenants: []
  });

  // Search states
  const [propertySearch, setPropertySearch] = useState('');
  const [unitSearch, setUnitSearch] = useState('');
  const [tenantSearch, setTenantSearch] = useState('');

  // Calculate stats
  const totalCharges = charges.length;
  const totalActive = charges.reduce((sum, c) => sum + c.activeCount, 0);
  const avgAmount = charges.reduce((sum, c) => sum + c.amount, 0) / charges.length;

  const resetForm = () => {
    setForm({
      name: '',
      description: '',
      amount: '',
      frequency: '',
      applicationTab: 'property',
      selectedProperties: [],
      selectedUnits: [],
      selectedTenants: []
    });
    setEditMode(false);
    setSelectedCharge(null);
  };

  const handleAddCharge = () => {
    resetForm();
    setDialogOpen(true);
  };

    const handleEditCharge = (charge: Charge) => {
    setSelectedCharge(charge);
    setEditMode(true);
    setForm({
      name: charge.name,
      description: charge.description,
      amount: charge.amount.toString(),
      frequency: charge.frequency.toLowerCase(),
      applicationTab: charge.appliedTo,
        selectedProperties: charge.properties.map((p: string) =>
            availableProperties.find((prop) => prop.name === p)
        ).filter(Boolean) as Property[],
        selectedUnits: charge.units.map((u: string) =>
            availableUnits.find((unit) => unit.name === u)
        ).filter(Boolean) as Unit[],
        selectedTenants: charge.tenants.map((t: string) =>
            availableTenants.find((tenant) => tenant.name === t)
        ).filter(Boolean) as Tenant[]
    });
    setDialogOpen(true);
  };

    const handleDeleteCharge = (chargeId: number) => {
    if (confirm('Are you sure you want to delete this charge? This will remove it from all assigned tenants/units.')) {
      setCharges(charges.filter(c => c.id !== chargeId));
    }
  };

  const handleSaveCharge = () => {
    if (editMode && selectedCharge) {
      // Update existing charge
      setCharges(charges.map(c => 
        c.id === selectedCharge.id 
          ? {
              ...c,
              name: form.name,
              description: form.description,
              amount: parseFloat(form.amount),
              frequency: form.frequency.charAt(0).toUpperCase() + form.frequency.slice(1),
              appliedTo: form.applicationTab,
              properties: form.selectedProperties.map(p => p.name),
              units: form.selectedUnits.map(u => u.name),
              tenants: form.selectedTenants.map(t => t.name),
              activeCount: calculateActiveCount()
            }
          : c
      ));
    } else {
      // Add new charge
      const newCharge: Charge = {
        id: Math.max(...charges.map(c => c.id)) + 1,
        name: form.name,
        description: form.description,
        amount: parseFloat(form.amount),
        frequency: form.frequency.charAt(0).toUpperCase() + form.frequency.slice(1),
        appliedTo: form.applicationTab,
        properties: form.selectedProperties.map(p => p.name),
        units: form.selectedUnits.map(u => u.name),
        tenants: form.selectedTenants.map(t => t.name),
        activeCount: calculateActiveCount(),
        createdDate: new Date().toISOString().substring(0, 10),
        priceHistory: [
          {
            amount: parseFloat(form.amount),
            date: new Date().toISOString().substring(0, 10),
            note: 'Initial price'
          }
        ]
      };
      setCharges([...charges, newCharge]);
    }
    setDialogOpen(false);
    resetForm();
  };

  const calculateActiveCount = () => {
    if (form.applicationTab === 'property') {
      return form.selectedProperties.reduce((sum, p) => sum + p.unitCount, 0);
    } else if (form.applicationTab === 'units') {
      return form.selectedUnits.length;
    } else {
      return form.selectedTenants.length;
    }
  };

  // Selection handlers
    const addSelectedProperty = (property: Property) => {
        if (!form.selectedProperties.find((p) => p.id === property.id)) {
      setForm({
        ...form,
        selectedProperties: [...form.selectedProperties, property]
      });
    }
    setPropertySearch('');
  };

    const removeSelectedProperty = (propertyId: string) => {
    setForm({
      ...form,
        selectedProperties: form.selectedProperties.filter((p) => p.id !== propertyId)
    });
  };

    const addSelectedUnit = (unit: Unit) => {
        if (!form.selectedUnits.find((u) => u.id === unit.id)) {
      setForm({
        ...form,
        selectedUnits: [...form.selectedUnits, unit]
      });
    }
    setUnitSearch('');
  };

    const removeSelectedUnit = (unitId: string) => {
    setForm({
      ...form,
        selectedUnits: form.selectedUnits.filter((u) => u.id !== unitId)
    });
  };

    const addSelectedTenant = (tenant: Tenant) => {
        if (!form.selectedTenants.find((t) => t.id === tenant.id)) {
      setForm({
        ...form,
        selectedTenants: [...form.selectedTenants, tenant]
      });
    }
    setTenantSearch('');
  };

    const removeSelectedTenant = (tenantId: string) => {
    setForm({
      ...form,
        selectedTenants: form.selectedTenants.filter((t) => t.id !== tenantId)
    });
  };

  // Filtered lists
    const filteredProperties = availableProperties.filter((p) => 
    p.name.toLowerCase().includes(propertySearch.toLowerCase())
  );

    const filteredUnits = availableUnits.filter((u) => 
    u.name.toLowerCase().includes(unitSearch.toLowerCase()) ||
    u.property.toLowerCase().includes(unitSearch.toLowerCase())
  );

    const filteredTenants = availableTenants.filter((t) => 
    t.name.toLowerCase().includes(tenantSearch.toLowerCase())
  );

  // Filtered charges for table
    const filteredCharges = charges.filter((charge) => {
    const matchesSearch = charge.name.toLowerCase().includes(filterSearch.toLowerCase()) ||
      charge.description.toLowerCase().includes(filterSearch.toLowerCase());
    const matchesFrequency = filterFrequency === 'all' || 
      charge.frequency.toLowerCase() === filterFrequency;
    return matchesSearch && matchesFrequency;
  });

    const getAppliedToLabel = (charge: Charge) => {
    if (charge.appliedTo === 'property') {
      return charge.properties.join(', ');
    } else if (charge.appliedTo === 'units') {
      return `${charge.units.length} unit${charge.units.length !== 1 ? 's' : ''}`;
    } else {
      return `${charge.tenants.length} tenant${charge.tenants.length !== 1 ? 's' : ''}`;
    }
  };

    const formatFrequency = (frequency: string): string => {
        const freq = frequency.toLowerCase();
        if (freq === 'one-time') return 'One-time';
        if (freq === 'monthly') return 'per month';
        if (freq === 'quarterly') return 'per quarter';
        if (freq === 'yearly' || freq === 'annual') return 'per year';
        if (freq === 'weekly') return 'per week';
        if (freq === 'daily') return 'per day';
        return frequency; // fallback to original
    };

    const handleOpenAppliedDialog = (charge: Charge) => {
        let items: string[] = [];
        let titleSuffix = '';
        if (charge.appliedTo === 'property') {
            // show property name and unit count if available
            items = charge.properties.map((name: string) => {
                const p = availableProperties.find((pp) => pp.name === name);
                return p ? `${p.name} (${p.unitCount} units)` : name;
            });
            titleSuffix = 'Properties';
        } else if (charge.appliedTo === 'units') {
            // show unit name and property
            items = charge.units.map((name: string) => {
                const u = availableUnits.find((uu) => uu.name === name);
                return u ? `${u.name} — ${u.property}` : name;
            });
            titleSuffix = 'Units';
        } else {
            // show tenant name and unit
            items = charge.tenants.map((name: string) => {
                const t = availableTenants.find((tt) => tt.name === name);
                return t ? `${t.name} — Unit ${t.unit}` : name;
            });
            titleSuffix = 'Tenants';
        }

        setAppliedDialogItems(items);
        setAppliedDialogTitle(`${charge.name} — Assigned ${titleSuffix}`);
        setAppliedDialogOpen(true);
    };

  const handleOpenPriceDialog = (charge: Charge) => {
    setPriceDialogCharge(charge);
    setNewPrice(charge.amount.toString());
    setPriceNote('');
    setPriceDialogOpen(true);
  };

  const handleUpdatePrice = () => {
    if (!priceDialogCharge || !newPrice) return;
    
    const newAmount = parseFloat(newPrice);
    if (isNaN(newAmount) || newAmount <= 0) {
      alert('Please enter a valid amount');
      return;
    }

    // Only update if price actually changed
    if (newAmount === priceDialogCharge.amount) {
      setPriceDialogOpen(false);
      return;
    }

    const today = new Date().toISOString().substring(0, 10);
    const noteText = priceNote.trim() || 'Price updated';

    setCharges(charges.map(c => 
      c.id === priceDialogCharge.id
        ? {
            ...c,
            amount: newAmount,
            priceHistory: [
              ...c.priceHistory,
              { amount: newAmount, date: today, note: noteText }
            ]
          }
        : c
    ));

    setPriceDialogOpen(false);
    setNewPrice('');
    setPriceNote('');
  };


  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <div className="max-w-7xl mx-auto space-y-8">
        {/* Header */}
        <div className="flex justify-between items-start">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Extra Charges Catalog</h1>
            <p className="text-gray-600 mt-2">Manage all extra charges and their assignments</p>
          </div>
          <Button onClick={handleAddCharge} className="gap-2">
            <Plus className="h-4 w-4" />
            Create New Charge
          </Button>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Charges</CardTitle>
              <DollarSign className="h-4 w-4 text-gray-600" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">{totalCharges}</div>
              <p className="text-xs text-gray-600 mt-2">Active charge types</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Active Assignments</CardTitle>
              <Users className="h-4 w-4 text-gray-600" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">{totalActive}</div>
              <p className="text-xs text-gray-600 mt-2">Total tenant/unit assignments</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Average Amount</CardTitle>
              <DollarSign className="h-4 w-4 text-gray-600" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">${avgAmount.toFixed(2)}</div>
              <p className="text-xs text-gray-600 mt-2">Per charge</p>
            </CardContent>
          </Card>
        </div>

        {/* Charges Table */}
        <Card>
          <CardHeader>
            <CardTitle>All Extra Charges</CardTitle>
            <CardDescription>View and manage all extra charge definitions</CardDescription>
          </CardHeader>
          <CardContent>
            {/* Filters */}
            <div className="flex flex-col md:flex-row gap-4 mb-6">
              <div className="flex-1 relative">
                <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                <Input 
                  placeholder="Search charges..." 
                  className="pl-9"
                  value={filterSearch}
                  onChange={(e) => setFilterSearch(e.target.value)}
                />
              </div>
              <Select value={filterFrequency} onValueChange={setFilterFrequency}>
                <SelectTrigger className="w-full md:w-[200px]">
                  <SelectValue placeholder="Filter by frequency" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Frequencies</SelectItem>
                  <SelectItem value="monthly">Monthly</SelectItem>
                  <SelectItem value="quarterly">Quarterly</SelectItem>
                  <SelectItem value="yearly">Yearly</SelectItem>
                  <SelectItem value="one-time">One-time</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Table */}
            <div className="border rounded-lg">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Charge Name</TableHead>
                    <TableHead>Amount</TableHead>
                    <TableHead>Frequency</TableHead>
                    <TableHead>Applied To</TableHead>
                    <TableHead>Active</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredCharges.map((charge) => (
                    <TableRow key={charge.id}>
                      <TableCell>
                        <div>
                          <div className="font-medium">{charge.name}</div>
                          <div className="text-sm text-gray-600">{charge.description}</div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <button
                          onClick={() => handleOpenPriceDialog(charge)}
                                  className="font-semibold hover:bg-muted px-2 py-1 rounded transition-colors flex items-center gap-1 group text-primary"
                          aria-label={`View price history and update price for ${charge.name}`}
                        >
                          ${charge.amount.toFixed(2)}
                                  <History className="h-3 w-3 text-muted-foreground group-hover:text-primary" />
                        </button>
                      </TableCell>
                      <TableCell>
                              <Badge variant="outline">{formatFrequency(charge.frequency)}</Badge>
                      </TableCell>
                      <TableCell>
                        <div>
                                  <button
                                      onClick={() => handleOpenAppliedDialog(charge)}
                                      className="text-left w-full hover:bg-muted p-2 rounded transition-colors flex items-center justify-between group"
                                  >
                                      <div>
                                          <div className="text-sm capitalize text-primary">
                                              <strong>{charge.appliedTo}</strong>
                                          </div>
                                          <div className="text-xs text-muted-foreground">
                                              {getAppliedToLabel(charge)}
                                          </div>
                                      </div>
                                      <ChevronRight className="h-4 w-4 text-muted-foreground group-hover:text-primary" />
                                  </button>
                        </div>
                      </TableCell>
                      <TableCell>
                              <button
                                  onClick={() => handleOpenAppliedDialog(charge)}
                                  className="inline-flex items-center"
                                  aria-label={`Show assignments for ${charge.name}`}
                              >
                                  <Badge className="bg-blue-100 text-blue-800 hover:bg-blue-200 cursor-pointer transition-colors">
                                      {charge.activeCount}
                                  </Badge>
                              </button>
                      </TableCell>
                      <TableCell className="text-right">
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
                              <MoreVertical className="h-4 w-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuItem onClick={() => handleEditCharge(charge)}>
                              <Edit className="h-4 w-4 mr-2" />
                              Edit Charge
                            </DropdownMenuItem>
                            <DropdownMenuItem 
                              className="text-red-600"
                              onClick={() => handleDeleteCharge(charge.id)}
                            >
                              <Trash2 className="h-4 w-4 mr-2" />
                              Delete Charge
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>

        {/* Add/Edit Charge Dialog */}
        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>{editMode ? 'Edit' : 'Create'} Extra Charge</DialogTitle>
              <DialogDescription>
                {editMode ? 'Update' : 'Define'} the charge details and assign to properties, units, or tenants.
              </DialogDescription>
            </DialogHeader>
            
            <div className="space-y-4 py-4">
              {/* Basic Details */}
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="charge-name">Charge Name *</Label>
                  <Input 
                    id="charge-name" 
                    placeholder="e.g., Security Fee, Parking, etc."
                    value={form.name}
                    onChange={(e) => setForm({...form, name: e.target.value})}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="description">Description</Label>
                  <Input 
                    id="description" 
                    placeholder="Brief description of the charge"
                    value={form.description}
                    onChange={(e) => setForm({...form, description: e.target.value})}
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="amount">Amount *</Label>
                    <Input 
                      id="amount" 
                      type="number" 
                      placeholder="$0.00"
                      value={form.amount}
                      onChange={(e) => setForm({...form, amount: e.target.value})}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="frequency">Frequency *</Label>
                    <Select value={form.frequency} onValueChange={(val) => setForm({...form, frequency: val})}>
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
                </div>
              </div>

              <div className="border-t pt-4">
                <h3 className="font-semibold mb-3">Assign To</h3>
                
                {/* Application Tabs */}
                <Tabs value={form.applicationTab} onValueChange={(val) => setForm({...form, applicationTab: val as 'property' | 'units' | 'tenants'})}>
                  <TabsList className="grid w-full grid-cols-3">
                    <TabsTrigger value="property">Properties</TabsTrigger>
                    <TabsTrigger value="units">Units</TabsTrigger>
                    <TabsTrigger value="tenants">Tenants</TabsTrigger>
                  </TabsList>
                  
                  {/* Properties Tab */}
                  <TabsContent value="property" className="space-y-4">
                    <div className="space-y-2">
                      <Label>Select Properties</Label>
                      <div className="relative">
                        <Input 
                          placeholder="Search properties..."
                          value={propertySearch}
                          onChange={(e) => setPropertySearch(e.target.value)}
                        />
                        {propertySearch && filteredProperties.length > 0 && (
                          <div className="absolute z-10 w-full mt-1 bg-white border rounded-md shadow-lg max-h-48 overflow-y-auto">
                            {filteredProperties.map(property => (
                              <div 
                                key={property.id}
                                className="px-4 py-2 hover:bg-gray-100 cursor-pointer"
                                onClick={() => addSelectedProperty(property)}
                              >
                                <div className="font-medium">{property.name}</div>
                                <div className="text-xs text-gray-600">{property.unitCount} units</div>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                      
                      {form.selectedProperties.length > 0 && (
                        <div className="space-y-2 mt-3">
                          <Label className="text-sm">Selected Properties ({form.selectedProperties.length})</Label>
                          <div className="flex flex-wrap gap-2">
                            {form.selectedProperties.map(property => (
                              <Badge key={property.id} variant="secondary" className="gap-1">
                                {property.name} ({property.unitCount} units)
                                <X 
                                  className="h-3 w-3 cursor-pointer" 
                                  onClick={() => removeSelectedProperty(property.id)}
                                />
                              </Badge>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  </TabsContent>
                  
                  {/* Units Tab */}
                  <TabsContent value="units" className="space-y-4">
                    <div className="space-y-2">
                      <Label>Select Units</Label>
                      <div className="relative">
                        <Input 
                          placeholder="Search units..."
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
                      
                      {form.selectedUnits.length > 0 && (
                        <div className="space-y-2 mt-3">
                          <Label className="text-sm">Selected Units ({form.selectedUnits.length})</Label>
                          <div className="flex flex-wrap gap-2">
                            {form.selectedUnits.map(unit => (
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
                  
                  {/* Tenants Tab */}
                  <TabsContent value="tenants" className="space-y-4">
                    <div className="space-y-2">
                      <Label>Select Tenants</Label>
                      <div className="relative">
                        <Input 
                          placeholder="Search tenants..."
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
                      
                      {form.selectedTenants.length > 0 && (
                        <div className="space-y-2 mt-3">
                          <Label className="text-sm">Selected Tenants ({form.selectedTenants.length})</Label>
                          <div className="flex flex-wrap gap-2">
                            {form.selectedTenants.map(tenant => (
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
            </div>

            <DialogFooter>
              <Button variant="outline" onClick={() => { setDialogOpen(false); resetForm(); }}>
                Cancel
              </Button>
              <Button onClick={handleSaveCharge}>
                {editMode ? 'Update' : 'Create'} Charge
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

              {/* Applied items dialog (properties / units / tenants) */}
              <Dialog open={appliedDialogOpen} onOpenChange={setAppliedDialogOpen}>
                  <DialogContent className="max-w-lg">
                      <DialogHeader>
                          <DialogTitle>{appliedDialogTitle}</DialogTitle>
                          <DialogDescription>
                              The following items are assigned to this charge.
                          </DialogDescription>
                      </DialogHeader>

                      <div className="py-2">
                          {appliedDialogItems.length === 0 ? (
                              <p className="text-sm text-gray-600">No items assigned.</p>
                          ) : (
                              <ul className="list-disc pl-5 space-y-1">
                                  {appliedDialogItems.map((item, idx) => (
                                      <li key={idx} className="text-sm text-gray-700">{item}</li>
                                  ))}
                              </ul>
                          )}
                      </div>

                      <DialogFooter>
                          <Button variant="outline" onClick={() => setAppliedDialogOpen(false)}>
                              Close
                          </Button>
                      </DialogFooter>
                  </DialogContent>
              </Dialog>

        {/* Price History Dialog */}
        <Dialog open={priceDialogOpen} onOpenChange={setPriceDialogOpen}>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>Price History - {priceDialogCharge?.name}</DialogTitle>
              <DialogDescription>
                View past price changes and update the current price
              </DialogDescription>
            </DialogHeader>

            <div className="space-y-6">
              {/* Price History Timeline */}
              <div>
                <h3 className="font-semibold mb-3">Price History</h3>
                {priceDialogCharge && priceDialogCharge.priceHistory.length > 0 ? (
                  <div className="space-y-2">
                    {priceDialogCharge.priceHistory.slice().reverse().map((entry, idx) => (
                      <div 
                        key={idx} 
                        className="flex items-start justify-between p-3 bg-gray-50 rounded-lg border"
                      >
                        <div className="flex-1">
                          <div className="flex items-center gap-2">
                            <span className="font-semibold text-lg">${entry.amount.toFixed(2)}</span>
                            {idx === 0 && (
                              <Badge variant="default" className="text-xs">Current</Badge>
                            )}
                          </div>
                          <p className="text-sm text-gray-600 mt-1">{entry.note}</p>
                        </div>
                        <div className="text-sm text-gray-500">
                          {new Date(entry.date).toLocaleDateString('en-US', { 
                            year: 'numeric', 
                            month: 'short', 
                            day: 'numeric' 
                          })}
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-sm text-gray-600">No price history available.</p>
                )}
              </div>

              {/* Update Price Form */}
              <div className="border-t pt-4">
                <h3 className="font-semibold mb-3">Update Price</h3>
                <div className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="new-price">New Amount *</Label>
                    <Input
                      id="new-price"
                      type="number"
                      step="0.01"
                      min="0"
                      placeholder="Enter new amount"
                      value={newPrice}
                      onChange={(e) => setNewPrice(e.target.value)}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="price-note">Note (optional)</Label>
                    <Input
                      id="price-note"
                      placeholder="Reason for price change..."
                      value={priceNote}
                      onChange={(e) => setPriceNote(e.target.value)}
                    />
                  </div>
                </div>
              </div>
            </div>

            <DialogFooter>
              <Button variant="outline" onClick={() => setPriceDialogOpen(false)}>
                Cancel
              </Button>
              <Button onClick={handleUpdatePrice}>
                Update Price
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </div>
  );
}
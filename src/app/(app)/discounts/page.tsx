"use client";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle
} from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  ChevronDown,
  ChevronRight,
  Edit2,
  Plus,
  Search,
  Trash2,
} from "lucide-react";
import React, { useState } from "react";

const DiscountManager = () => {
  const [expandedTenants, setExpandedTenants] = useState(new Set());
  const [showModal, setShowModal] = useState(false);
  const [editingDiscount, setEditingDiscount] = useState(null);
  const [selectedProperty, setSelectedProperty] = useState("all");
  const [selectedUnit, setSelectedUnit] = useState("all");
  const [searchTenant, setSearchTenant] = useState("");

  const [discounts, setDiscounts] = useState([
    {
      id: 1,
      tenantId: 1,
      tenant: "John Doe",
      unit: "A1",
      amount: 500,
      notes: "Loyalty",
    },
    {
      id: 2,
      tenantId: 1,
      tenant: "John Doe",
      unit: "A1",
      amount: 200,
      notes: "Early Pay",
    },
    {
      id: 3,
      tenantId: 2,
      tenant: "Jane Smith",
      unit: "A2",
      amount: 1000,
      notes: "Negotiated",
    },
    {
      id: 4,
      tenantId: 3,
      tenant: "Peter Njoroge",
      unit: "B1",
      amount: 250,
      notes: "",
    },
  ]);

  const [modalData, setModalData] = useState({
    scope: "single",
    selectedTenants: [],
    amount: "",
    notes: "",
  });

  const properties = ["All Properties", "Property A", "Property B"];
  const units = ["All Units", "A1", "A2", "B1", "B2"];

  const allTenants = [
    { id: 1, name: "John Doe", unit: "A1" },
    { id: 2, name: "Jane Smith", unit: "A2" },
    { id: 3, name: "Peter Njoroge", unit: "B1" },
    { id: 4, name: "Mary Wanjiku", unit: "B2" },
    { id: 5, name: "David Omondi", unit: "A1" },
  ];

  const groupedDiscounts = discounts.reduce((acc, discount) => {
    if (!acc[discount.tenantId]) {
      acc[discount.tenantId] = {
        tenant: discount.tenant,
        unit: discount.unit,
        discounts: [],
        total: 0,
      };
    }
    acc[discount.tenantId].discounts.push(discount);
    acc[discount.tenantId].total += discount.amount;
    return acc;
  }, {});

  const filteredGroups = Object.entries(groupedDiscounts).filter(
    ([_, data]) => {
      if (
        searchTenant &&
        !data.tenant.toLowerCase().includes(searchTenant.toLowerCase())
      ) {
        return false;
      }
      if (selectedUnit !== "all" && data.unit !== selectedUnit) {
        return false;
      }
      return true;
    }
  );

  const toggleExpand = (tenantId) => {
    const newExpanded = new Set(expandedTenants);
    if (newExpanded.has(tenantId)) {
      newExpanded.delete(tenantId);
    } else {
      newExpanded.add(tenantId);
    }
    setExpandedTenants(newExpanded);
  };

  const handleAddDiscount = () => {
    setEditingDiscount(null);
    setModalData({
      scope: "single",
      selectedTenants: [],
      amount: "",
      notes: "",
    });
    setShowModal(true);
  };

  const handleEditDiscount = (discount) => {
    setEditingDiscount(discount);
    setModalData({
      scope: "single",
      selectedTenants: [discount.tenantId],
      amount: discount.amount.toString(),
      notes: discount.notes,
    });
    setShowModal(true);
  };

  const handleDeleteDiscount = (discountId) => {
    setDiscounts(discounts.filter((d) => d.id !== discountId));
  };

  const handleSaveDiscount = () => {
    if (!modalData.amount) return;

    if (editingDiscount) {
      setDiscounts(
        discounts.map((d) =>
          d.id === editingDiscount.id
            ? {
                ...d,
                amount: parseFloat(modalData.amount),
                notes: modalData.notes,
              }
            : d
        )
      );
    } else {
      const newDiscounts = [];

      if (modalData.scope === "single") {
        if (modalData.selectedTenants.length > 0) {
          const tenantId = modalData.selectedTenants[0];
          const tenant = allTenants.find((t) => t.id === tenantId);
          newDiscounts.push({
            id: Date.now(),
            tenantId: tenantId,
            tenant: tenant.name,
            unit: tenant.unit,
            amount: parseFloat(modalData.amount),
            notes: modalData.notes,
          });
        }
      } else if (modalData.scope === "property") {
        allTenants.forEach((tenant, index) => {
          newDiscounts.push({
            id: Date.now() + index,
            tenantId: tenant.id,
            tenant: tenant.name,
            unit: tenant.unit,
            amount: parseFloat(modalData.amount),
            notes: modalData.notes,
          });
        });
      } else if (modalData.scope === "selected") {
        modalData.selectedTenants.forEach((tenantId, index) => {
          const tenant = allTenants.find((t) => t.id === tenantId);
          newDiscounts.push({
            id: Date.now() + index,
            tenantId: tenantId,
            tenant: tenant.name,
            unit: tenant.unit,
            amount: parseFloat(modalData.amount),
            notes: modalData.notes,
          });
        });
      }

      setDiscounts([...discounts, ...newDiscounts]);
    }
    setShowModal(false);
  };

  const totalTenants = filteredGroups.length;
  const totalDiscountRecords = filteredGroups.reduce(
    (sum, [_, data]) => sum + data.discounts.length,
    0
  );
  const totalAmount = filteredGroups.reduce(
    (sum, [_, data]) => sum + data.total,
    0
  );

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-7xl mx-auto">
        <h1 className="text-3xl font-bold text-gray-900 mb-6">
          Tenant Discount Management
        </h1>

        <Card className="mb-6">
          <CardContent className="pt-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <Label htmlFor="property">Property</Label>
                <Select value={selectedProperty} onValueChange={setSelectedProperty}>
                  <SelectTrigger id="property" className="mt-2">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {properties.map((prop) => (
                      <SelectItem
                        key={prop}
                        value={prop.toLowerCase().replace(" ", "-")}
                      >
                        {prop}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label htmlFor="unit">Unit</Label>
                <Select value={selectedUnit} onValueChange={setSelectedUnit}>
                  <SelectTrigger id="unit" className="mt-2">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {units.map((unit) => (
                      <SelectItem
                        key={unit}
                        value={unit.toLowerCase().replace(" ", "-")}
                      >
                        {unit}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label htmlFor="search">Search Tenant</Label>
                <div className="relative mt-2">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                  <Input
                    id="search"
                    type="text"
                    value={searchTenant}
                    onChange={(e) => setSearchTenant(e.target.value)}
                    placeholder="Search by name..."
                    className="pl-10"
                  />
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          <div className="lg:col-span-3">
            <Card>
              <CardHeader>
                <div className="flex justify-between items-center">
                  <CardTitle>Discounts by Tenant</CardTitle>
                  <Button onClick={handleAddDiscount}>
                    <Plus className="w-4 h-4 mr-2" />
                    Add Discount
                  </Button>
                </div>
              </CardHeader>
              <CardContent className="p-0">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="w-12"></TableHead>
                      <TableHead>Tenant</TableHead>
                      <TableHead>Unit</TableHead>
                      <TableHead>Total Discount</TableHead>
                      <TableHead>Discounts</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredGroups.map(([tenantId, data]) => (
                      <React.Fragment key={tenantId}>
                        <TableRow
                          className="cursor-pointer"
                          onClick={() => toggleExpand(tenantId)}
                        >
                          <TableCell>
                            {expandedTenants.has(tenantId) ? (
                              <ChevronDown className="w-5 h-5 text-gray-400" />
                            ) : (
                              <ChevronRight className="w-5 h-5 text-gray-400" />
                            )}
                          </TableCell>
                          <TableCell className="font-medium">
                            {data.tenant}
                          </TableCell>
                          <TableCell>{data.unit}</TableCell>
                          <TableCell className="font-semibold">
                            KES {data.total.toLocaleString()}
                          </TableCell>
                          <TableCell>{data.discounts.length}</TableCell>
                        </TableRow>

                        {expandedTenants.has(tenantId) && (
                          <TableRow>
                            <TableCell colSpan={5} className="bg-gray-50">
                              <div className="space-y-2 py-2">
                                {data.discounts.map((discount) => (
                                  <div
                                    key={discount.id}
                                    className="flex items-center justify-between p-3 bg-white rounded border"
                                  >
                                    <div className="flex-1">
                                      <span className="font-medium">
                                        KES {discount.amount.toLocaleString()}
                                      </span>
                                      {discount.notes && (
                                        <span className="ml-2 text-sm text-gray-500">
                                          – {discount.notes}
                                        </span>
                                      )}
                                    </div>
                                    <div className="flex gap-2">
                                      <Button
                                        variant="ghost"
                                        size="icon"
                                        onClick={(e) => {
                                          e.stopPropagation();
                                          handleEditDiscount(discount);
                                        }}
                                      >
                                        <Edit2 className="w-4 h-4" />
                                      </Button>
                                      <Button
                                        variant="ghost"
                                        size="icon"
                                        onClick={(e) => {
                                          e.stopPropagation();
                                          handleDeleteDiscount(discount.id);
                                        }}
                                      >
                                        <Trash2 className="w-4 h-4" />
                                      </Button>
                                    </div>
                                  </div>
                                ))}
                              </div>
                            </TableCell>
                          </TableRow>
                        )}
                      </React.Fragment>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </div>

          <div className="lg:col-span-1">
            <Card className="sticky top-6">
              <CardHeader>
                <CardTitle>Summary</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="pb-4 border-b">
                  <p className="text-sm text-gray-500 mb-1">
                    Tenants with Discounts
                  </p>
                  <p className="text-2xl font-bold">{totalTenants}</p>
                </div>
                <div className="pb-4 border-b">
                  <p className="text-sm text-gray-500 mb-1">Total Discounts</p>
                  <p className="text-2xl font-bold">{totalDiscountRecords}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-500 mb-1">Total Amount</p>
                  <p className="text-2xl font-bold text-blue-600">
                    KES {totalAmount.toLocaleString()}
                  </p>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>

      <Dialog open={showModal} onOpenChange={setShowModal}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>
              {editingDiscount ? "Edit Discount" : "Add Discount"}
            </DialogTitle>
          </DialogHeader>

          <div className="space-y-4 py-4">
            {!editingDiscount && (
              <div>
                <Label htmlFor="scope">Scope</Label>
                <Select
                  value={modalData.scope}
                  onValueChange={(value) =>
                    setModalData({
                      ...modalData,
                      scope: value,
                      selectedTenants: [],
                    })
                  }
                >
                  <SelectTrigger id="scope" className="mt-2">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="single">Single Tenant</SelectItem>
                    <SelectItem value="property">
                      All Tenants in Property
                    </SelectItem>
                    <SelectItem value="selected">Selected Tenants</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            )}

            {!editingDiscount && modalData.scope === "single" && (
              <div>
                <Label htmlFor="tenant">Select Tenant</Label>
                <Select
                  value={modalData.selectedTenants[0]?.toString() || ""}
                  onValueChange={(value) =>
                    setModalData({
                      ...modalData,
                      selectedTenants: [parseInt(value)],
                    })
                  }
                >
                  <SelectTrigger id="tenant" className="mt-2">
                    <SelectValue placeholder="Choose a tenant..." />
                  </SelectTrigger>
                  <SelectContent>
                    {allTenants.map((tenant) => (
                      <SelectItem key={tenant.id} value={tenant.id.toString()}>
                        {tenant.name} ({tenant.unit})
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            )}

            {!editingDiscount && modalData.scope === "selected" && (
              <div>
                <Label>Select Tenants</Label>
                <div className="border rounded-lg p-3 max-h-48 overflow-y-auto space-y-2 mt-2">
                  {allTenants.map((tenant) => (
                    <div key={tenant.id} className="flex items-center space-x-2">
                      <Checkbox
                        id={`tenant-${tenant.id}`}
                        checked={modalData.selectedTenants.includes(tenant.id)}
                        onCheckedChange={(checked) => {
                          if (checked) {
                            setModalData({
                              ...modalData,
                              selectedTenants: [
                                ...modalData.selectedTenants,
                                tenant.id,
                              ],
                            });
                          } else {
                            setModalData({
                              ...modalData,
                              selectedTenants:
                                modalData.selectedTenants.filter(
                                  (id) => id !== tenant.id
                                ),
                            });
                          }
                        }}
                      />
                      <Label
                        htmlFor={`tenant-${tenant.id}`}
                        className="text-sm font-normal cursor-pointer"
                      >
                        {tenant.name} ({tenant.unit})
                      </Label>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div>
              <Label htmlFor="amount">Discount Amount (KES)</Label>
              <Input
                id="amount"
                type="number"
                value={modalData.amount}
                onChange={(e) =>
                  setModalData({ ...modalData, amount: e.target.value })
                }
                placeholder="Enter amount"
                className="mt-2"
              />
            </div>

            <div>
              <Label htmlFor="notes">Notes (optional)</Label>
              <Input
                id="notes"
                type="text"
                value={modalData.notes}
                onChange={(e) =>
                  setModalData({ ...modalData, notes: e.target.value })
                }
                placeholder="e.g., Loyalty, Early Pay"
                className="mt-2"
              />
            </div>
          </div>

          <div className="flex gap-3">
            <Button
              variant="outline"
              className="flex-1"
              onClick={() => setShowModal(false)}
            >
              Cancel
            </Button>
            <Button className="flex-1" onClick={handleSaveDiscount}>
              {editingDiscount ? "Update" : "Add"}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default DiscountManager;

"use client"
import React, { useState, useMemo } from 'react';
import { Calendar, Plus, Pencil, AlertCircle, Building2, Home, DollarSign, Clock, History, X, ChevronRight } from 'lucide-react';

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
  const [selectedProperty, setSelectedProperty] = useState(properties[0].id);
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
    units.filter(u => u.propertyId === selectedProperty),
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

    // Create new rent record
    const newRent = {
      id: newRentId,
      unitId: selectedUnit.id,
      amount: parseFloat(newRentForm.amount),
      validFrom: effectiveDate,
      validUntil: null,
      createdAt: new Date()
    };

    // Update the current active rent's validUntil to the new effective date
    const currentActiveRent = getActiveRent(selectedUnit.id);
    if (currentActiveRent) {
      setRentHistory(prev => prev.map(r => 
        r.id === currentActiveRent.id ? { ...r, validUntil: effectiveDate } : r
      ));
    }

    // Add the new rent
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

      // Update the current active rent's validUntil to the new effective date
      const currentActiveRent = getActiveRent(unitId);
      if (currentActiveRent) {
        setRentHistory(prev => prev.map(r => 
          r.id === currentActiveRent.id ? { ...r, validUntil: effectiveDate } : r
        ));
      }

      // Add the new rent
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
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="bg-white rounded-lg shadow-sm p-6 mb-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-2">
                <Building2 className="w-8 h-8 text-blue-600" />
                Rent Management
              </h1>
              <p className="text-gray-600 mt-1">View active rent and manage changes per unit</p>
            </div>
            <button
              onClick={() => setShowBulkAddDrawer(true)}
              className="bg-blue-600 text-white px-4 py-2 rounded-lg flex items-center gap-2 hover:bg-blue-700 transition"
            >
              <Plus className="w-5 h-5" />
              Add Rent
            </button>
          </div>

          {/* Property Selector */}
          <div className="mt-6">
            <label className="block text-sm font-medium text-gray-700 mb-2">Select Property</label>
            <select
              value={selectedProperty}
              onChange={(e) => setSelectedProperty(parseInt(e.target.value))}
              className="w-full md:w-64 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            >
              {properties.map(p => (
                <option key={p.id} value={p.id}>{p.name}</option>
              ))}
            </select>
          </div>
        </div>

        {/* Active Rents Table */}
        <div className="bg-white rounded-lg shadow-sm overflow-hidden">
          <div className="px-6 py-4 border-b border-gray-200">
            <h2 className="text-lg font-semibold text-gray-900">Active Rents</h2>
            <p className="text-sm text-gray-600 mt-1">Current rent amount for each unit</p>
          </div>
          
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 border-b border-gray-200">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Unit</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Current Rent</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Effective Since</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {activeRents.map(({ unit, activeRent }) => (
                  <tr key={unit.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        <Home className="w-4 h-4 text-gray-400 mr-2" />
                        <span className="text-sm font-medium text-gray-900">{unit.name}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      {activeRent ? (
                        <div className="flex items-center">
                          <DollarSign className="w-4 h-4 text-green-600 mr-1" />
                          <span className="text-sm font-semibold text-gray-900">{formatCurrency(activeRent.amount)}</span>
                        </div>
                      ) : (
                        <span className="text-sm text-gray-500">No active rent</span>
                      )}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">
                      {activeRent ? formatDate(activeRent.validFrom) : '-'}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm">
                      <div className="flex items-center gap-3">
                        <button
                          onClick={() => handleViewHistory(unit)}
                          className="text-blue-600 hover:text-blue-800 flex items-center gap-1 font-medium"
                        >
                          <History className="w-4 h-4" />
                          View History
                        </button>
                        <button
                          onClick={() => handleAddRent(unit)}
                          className="text-green-600 hover:text-green-800 flex items-center gap-1 font-medium"
                        >
                          <Plus className="w-4 h-4" />
                          Add New Rent
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* History Drawer */}
        {showHistoryDrawer && selectedUnit && (
          <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-end justify-end">
            <div className="bg-white h-full w-full md:w-2/3 lg:w-1/2 shadow-2xl flex flex-col animate-slide-in">
              {/* Header */}
              <div className="p-6 border-b border-gray-200 flex items-center justify-between">
                <div>
                  <h2 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
                    <History className="w-6 h-6 text-blue-600" />
                    Rent History - {selectedUnit.name}
                  </h2>
                  <p className="text-gray-600 mt-1">Complete rent change history for this unit</p>
                </div>
                <button
                  onClick={() => {
                    setShowHistoryDrawer(false);
                    setSelectedUnit(null);
                  }}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <X className="w-6 h-6" />
                </button>
              </div>

              {/* History List */}
              <div className="flex-1 overflow-y-auto p-6">
                <div className="space-y-4">
                  {getUnitHistory(selectedUnit.id).map((rent, index) => {
                    const isActive = !rent.validUntil && new Date(rent.validFrom) <= new Date();
                    const isFuture = new Date(rent.validFrom) > new Date();
                    
                    return (
                      <div 
                        key={rent.id} 
                        className={`border rounded-lg p-4 ${isActive ? 'border-green-500 bg-green-50' : isFuture ? 'border-blue-500 bg-blue-50' : 'border-gray-200 bg-white'}`}
                      >
                        <div className="flex items-start justify-between mb-3">
                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-2">
                              <span className="text-2xl font-bold text-gray-900">{formatCurrency(rent.amount)}</span>
                              {isActive && (
                                <span className="px-2 py-1 text-xs font-medium bg-green-600 text-white rounded-full">
                                  Active
                                </span>
                              )}
                              {isFuture && (
                                <span className="px-2 py-1 text-xs font-medium bg-blue-600 text-white rounded-full">
                                  Scheduled
                                </span>
                              )}
                            </div>
                            <div className="space-y-1 text-sm text-gray-600">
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
                          <button
                            onClick={() => handleEditHistoryItem(rent)}
                            className="text-blue-600 hover:text-blue-800 flex items-center gap-1 ml-4"
                          >
                            <Pencil className="w-4 h-4" />
                            Edit
                          </button>
                        </div>
                        
                        {/* Timeline connector */}
                        {index < getUnitHistory(selectedUnit.id).length - 1 && (
                          <div className="flex items-center justify-center mt-4">
                            <ChevronRight className="w-5 h-5 text-gray-400 transform rotate-90" />
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Add New Rent Drawer */}
        {showAddRentDrawer && selectedUnit && (
          <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
            <div className="bg-white rounded-lg shadow-xl max-w-md w-full">
              <div className="p-6 border-b border-gray-200">
                <h2 className="text-2xl font-bold text-gray-900">Add New Rent</h2>
                <p className="text-gray-600 mt-1">{selectedUnit.name}</p>
              </div>

              <div className="p-6">
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6 flex gap-2">
                  <AlertCircle className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
                  <div>
                    <p className="text-sm font-medium text-blue-800">Automatic Period Closure</p>
                    <p className="text-xs text-blue-700 mt-1">
                      The current rent will automatically end on the effective date you specify, and the new rent will begin.
                    </p>
                  </div>
                </div>

                {/* Show current active rent */}
                {getActiveRent(selectedUnit.id) && (
                  <div className="bg-gray-50 rounded-lg p-4 mb-6">
                    <p className="text-sm font-medium text-gray-700 mb-2">Current Active Rent</p>
                    <div className="flex items-center justify-between">
                      <span className="text-lg font-bold text-gray-900">
                        {formatCurrency(getActiveRent(selectedUnit.id).amount)}
                      </span>
                      <span className="text-sm text-gray-600">
                        Since {formatDate(getActiveRent(selectedUnit.id).validFrom)}
                      </span>
                    </div>
                  </div>
                )}

                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">New Rent Amount</label>
                    <input
                      type="number"
                      step="0.01"
                      value={newRentForm.amount}
                      onChange={(e) => setNewRentForm({...newRentForm, amount: e.target.value})}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                      placeholder="0.00"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Effective Date</label>
                    <input
                      type="date"
                      value={newRentForm.effectiveDate}
                      onChange={(e) => setNewRentForm({...newRentForm, effectiveDate: e.target.value})}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    />
                    <p className="mt-1 text-sm text-gray-500">
                      The date when this new rent amount becomes effective
                    </p>
                  </div>
                </div>
              </div>

              <div className="p-6 border-t border-gray-200 flex justify-end gap-3">
                <button
                  onClick={() => {
                    setShowAddRentDrawer(false);
                    setNewRentForm({ amount: '', effectiveDate: '' });
                    setSelectedUnit(null);
                  }}
                  className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  onClick={handleAddRentSubmit}
                  className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 flex items-center gap-2"
                >
                  <Plus className="w-4 h-4" />
                  Add Rent
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Edit Amount Dialog */}
        {showEditDialog && editingRent && (
          <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
            <div className="bg-white rounded-lg shadow-xl max-w-md w-full">
              <div className="p-6 border-b border-gray-200">
                <h2 className="text-xl font-bold text-gray-900">Edit Rent Amount</h2>
              </div>

              <div className="p-6">
                <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mb-4 flex gap-2">
                  <AlertCircle className="w-5 h-5 text-yellow-600 flex-shrink-0 mt-0.5" />
                  <div>
                    <p className="text-sm font-medium text-yellow-800">Warning: Editing Historical Data</p>
                    <p className="text-xs text-yellow-700 mt-1">
                      Modifying rent amounts can affect reporting. Only the amount can be changed; dates remain immutable.
                    </p>
                  </div>
                </div>

                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Effective From (Immutable)</label>
                    <input
                      type="text"
                      value={formatDate(editingRent.validFrom)}
                      disabled
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg bg-gray-50 text-gray-600"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Effective Until (Immutable)</label>
                    <input
                      type="text"
                      value={formatDate(editingRent.validUntil)}
                      disabled
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg bg-gray-50 text-gray-600"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Amount</label>
                    <input
                      type="number"
                      step="0.01"
                      value={editAmount}
                      onChange={(e) => setEditAmount(e.target.value)}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                      autoFocus
                    />
                  </div>
                </div>
              </div>

              <div className="p-6 border-t border-gray-200 flex justify-end gap-3">
                <button
                  onClick={() => {
                    setShowEditDialog(false);
                    setEditingRent(null);
                    setEditAmount('');
                  }}
                  className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  onClick={handleEditSubmit}
                  className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                >
                  Save Changes
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Bulk Add Rent Drawer */}
        {showBulkAddDrawer && (
          <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
            <div className="bg-white rounded-lg shadow-xl max-w-2xl w-full max-h-[90vh] overflow-hidden flex flex-col">
              <div className="p-6 border-b border-gray-200">
                <h2 className="text-2xl font-bold text-gray-900">Add Rent to Multiple Units</h2>
                <p className="text-gray-600 mt-1">Select units and set new rent amount</p>
              </div>

              <div className="flex-1 overflow-y-auto p-6">
                {/* Unit Selection */}
                <div className="mb-6">
                  <div className="flex items-center justify-between mb-3">
                    <label className="block text-sm font-medium text-gray-700">Select Units</label>
                    <button
                      onClick={toggleAllUnits}
                      className="text-sm font-medium text-blue-600 hover:text-blue-800"
                    >
                      {selectedUnitsForBulk.length === propertyUnits.length ? 'Deselect All' : 'Select All'}
                    </button>
                  </div>
                  
                  <div className="border border-gray-200 rounded-lg divide-y divide-gray-200 max-h-64 overflow-y-auto">
                    {propertyUnits.map(unit => {
                      const activeRent = getActiveRent(unit.id);
                      const isSelected = selectedUnitsForBulk.includes(unit.id);
                      
                      return (
                        <label 
                          key={unit.id} 
                          className={`flex items-center gap-3 p-4 cursor-pointer hover:bg-gray-50 transition ${isSelected ? 'bg-blue-50' : ''}`}
                        >
                          <input
                            type="checkbox"
                            checked={isSelected}
                            onChange={() => toggleUnitSelection(unit.id)}
                            className="w-5 h-5 text-blue-600 rounded focus:ring-2 focus:ring-blue-500"
                          />
                          <div className="flex-1">
                            <div className="flex items-center justify-between">
                              <span className="font-medium text-gray-900">{unit.name}</span>
                              {activeRent && (
                                <span className="text-sm text-gray-600">
                                  Current: {formatCurrency(activeRent.amount)}
                                </span>
                              )}
                            </div>
                          </div>
                        </label>
                      );
                    })}
                  </div>
                  
                  {selectedUnitsForBulk.length > 0 && (
                    <p className="mt-2 text-sm text-gray-600">
                      {selectedUnitsForBulk.length} unit(s) selected
                    </p>
                  )}
                </div>

                {/* Form Fields */}
                <div className="space-y-4">
                  <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 flex gap-2">
                    <AlertCircle className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
                    <div>
                      <p className="text-sm font-medium text-blue-800">Automatic Period Closure</p>
                      <p className="text-xs text-blue-700 mt-1">
                        Current active rents for selected units will automatically end on the effective date, and the new rent will begin.
                      </p>
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">New Rent Amount</label>
                    <input
                      type="number"
                      step="0.01"
                      value={bulkRentForm.amount}
                      onChange={(e) => setBulkRentForm({...bulkRentForm, amount: e.target.value})}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                      placeholder="0.00"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Effective Date</label>
                    <input
                      type="date"
                      value={bulkRentForm.effectiveDate}
                      onChange={(e) => setBulkRentForm({...bulkRentForm, effectiveDate: e.target.value})}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    />
                    <p className="mt-1 text-sm text-gray-500">
                      The date when this new rent amount becomes effective
                    </p>
                  </div>
                </div>
              </div>

              <div className="p-6 border-t border-gray-200 flex justify-end gap-3">
                <button
                  onClick={() => {
                    setShowBulkAddDrawer(false);
                    setBulkRentForm({ amount: '', effectiveDate: '' });
                    setSelectedUnitsForBulk([]);
                  }}
                  className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  onClick={handleBulkAddSubmit}
                  disabled={selectedUnitsForBulk.length === 0}
                  className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:bg-gray-300 disabled:cursor-not-allowed flex items-center gap-2"
                >
                  <Plus className="w-4 h-4" />
                  Add Rent to {selectedUnitsForBulk.length} Unit{selectedUnitsForBulk.length !== 1 ? 's' : ''}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default RentManagementSystem;
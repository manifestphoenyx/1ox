import React, { useState, useEffect } from 'react';
import { Home, Calculator, FileText, Send, Plus, Trash2, DollarSign, Ruler, Users, Download, Edit, Check, X, Search, BarChart3, Clock, Eye, Copy } from 'lucide-react';

export default function RoofingEstimatorApp() {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [estimates, setEstimates] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [editingEstimate, setEditingEstimate] = useState(null);
  const [selectedEstimate, setSelectedEstimate] = useState(null);
  
  const [currentEstimate, setCurrentEstimate] = useState({
    customerName: '', customerEmail: '', customerPhone: '', propertyAddress: '', city: '', state: '', zip: '',
    roofType: 'asphalt', roofArea: '', pitch: 'low', layers: '1', stories: '1', complexity: 'simple',
    wasteFactor: 10, profitMargin: 20, notes: '', status: 'draft', lineItems: [],
    includeGutters: false, includeSkylight: false, includeVentilation: false, includeWarranty: 'standard'
  });

  const roofTypes = [
    { value: 'asphalt', label: 'Asphalt Shingles', basePrice: 3.50, warranty: '20-30 years' },
    { value: 'architectural', label: 'Architectural Shingles', basePrice: 4.50, warranty: '30-50 years' },
    { value: 'metal', label: 'Metal Roofing', basePrice: 8.00, warranty: '40-70 years' },
    { value: 'tile', label: 'Clay/Concrete Tile', basePrice: 10.00, warranty: '50+ years' },
    { value: 'slate', label: 'Slate', basePrice: 15.00, warranty: '75-100 years' },
    { value: 'flat', label: 'Flat/TPO', basePrice: 5.50, warranty: '15-20 years' }
  ];

  const pitchMultipliers = {
    low: { label: 'Low (4/12 or less)', multiplier: 1.0 },
    medium: { label: 'Medium (5/12 to 8/12)', multiplier: 1.15 },
    high: { label: 'High (9/12 to 12/12)', multiplier: 1.3 },
    steep: { label: 'Steep (over 12/12)', multiplier: 1.5 }
  };

  const complexityFactors = {
    simple: { label: 'Simple', multiplier: 1.0 },
    moderate: { label: 'Moderate', multiplier: 1.1 },
    complex: { label: 'Complex', multiplier: 1.25 },
    veryComplex: { label: 'Very Complex', multiplier: 1.4 }
  };

  const warranties = {
    standard: { label: 'Standard Warranty', cost: 0 },
    extended: { label: 'Extended (10 years)', cost: 500 },
    lifetime: { label: 'Lifetime', cost: 1500 }
  };

  useEffect(() => {
    const saved = localStorage.getItem('roofing_estimates');
    if (saved) setEstimates(JSON.parse(saved));
  }, []);

  useEffect(() => {
    localStorage.setItem('roofing_estimates', JSON.stringify(estimates));
  }, [estimates]);

  const calculateEstimate = (estimate = currentEstimate) => {
    const roofType = roofTypes.find(r => r.value === estimate.roofType);
    const area = parseFloat(estimate.roofArea) || 0;
    const pitchMult = pitchMultipliers[estimate.pitch].multiplier;
    const complexityMult = complexityFactors[estimate.complexity].multiplier;
    const layers = parseInt(estimate.layers) || 1;
    const stories = parseInt(estimate.stories) || 1;
    const waste = (parseFloat(estimate.wasteFactor) || 10) / 100;
    
    const adjustedArea = area * (1 + waste);
    const materialBase = adjustedArea * roofType.basePrice * pitchMult * complexityMult;
    const tearOffCost = layers > 1 ? (layers - 1) * area * 1.25 : 0;
    const storyMultiplier = stories > 1 ? 1 + ((stories - 1) * 0.15) : 1;
    
    let totalMaterial = (materialBase + tearOffCost) * storyMultiplier;
    const laborBase = materialBase * 0.6 * pitchMult * storyMultiplier;
    
    let additionalCosts = 0;
    if (estimate.includeGutters) additionalCosts += area * 0.75;
    if (estimate.includeSkylight) additionalCosts += 800;
    if (estimate.includeVentilation) additionalCosts += 450;
    additionalCosts += warranties[estimate.includeWarranty].cost;
    
    const lineItemsTotal = estimate.lineItems.reduce((sum, item) => sum + (parseFloat(item.cost) || 0), 0);
    const subtotal = totalMaterial + laborBase + additionalCosts + lineItemsTotal;
    const profit = subtotal * ((parseFloat(estimate.profitMargin) || 20) / 100);
    const total = subtotal + profit;
    
    return {
      materialCost: totalMaterial.toFixed(2),
      laborCost: laborBase.toFixed(2),
      additionalCosts: additionalCosts.toFixed(2),
      lineItemsCost: lineItemsTotal.toFixed(2),
      subtotal: subtotal.toFixed(2),
      profit: profit.toFixed(2),
      total: total.toFixed(2),
      squareFootPrice: area > 0 ? (total / area).toFixed(2) : '0.00',
      squaresToOrder: Math.ceil(adjustedArea / 100)
    };
  };

  const addLineItem = () => {
    setCurrentEstimate({...currentEstimate, lineItems: [...currentEstimate.lineItems, { description: '', cost: '' }]});
  };

  const updateLineItem = (index, field, value) => {
    const newItems = [...currentEstimate.lineItems];
    newItems[index][field] = value;
    setCurrentEstimate({ ...currentEstimate, lineItems: newItems });
  };

  const removeLineItem = (index) => {
    const newItems = currentEstimate.lineItems.filter((_, i) => i !== index);
    setCurrentEstimate({ ...currentEstimate, lineItems: newItems });
  };

  const saveEstimate = () => {
    if (!currentEstimate.customerName || !currentEstimate.roofArea) {
      alert('Please fill in Customer Name and Roof Area');
      return;
    }
    
    const calc = calculateEstimate();
    const newEstimate = {
      id: editingEstimate ? editingEstimate.id : Date.now(),
      ...currentEstimate,
      ...calc,
      createdAt: editingEstimate ? editingEstimate.createdAt : new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    
    if (editingEstimate) {
      setEstimates(estimates.map(e => e.id === editingEstimate.id ? newEstimate : e));
      setEditingEstimate(null);
    } else {
      setEstimates([newEstimate, ...estimates]);
    }
    
    resetForm();
    setActiveTab('estimates');
  };

  const resetForm = () => {
    setCurrentEstimate({
      customerName: '', customerEmail: '', customerPhone: '', propertyAddress: '', city: '', state: '', zip: '',
      roofType: 'asphalt', roofArea: '', pitch: 'low', layers: '1', stories: '1', complexity: 'simple',
      wasteFactor: 10, profitMargin: 20, notes: '', status: 'draft', lineItems: [],
      includeGutters: false, includeSkylight: false, includeVentilation: false, includeWarranty: 'standard'
    });
  };

  const editEstimate = (estimate) => {
    setCurrentEstimate(estimate);
    setEditingEstimate(estimate);
    setActiveTab('dashboard');
  };

  const deleteEstimate = (id) => {
    if (window.confirm('Delete this estimate?')) {
      setEstimates(estimates.filter(e => e.id !== id));
    }
  };

  const updateEstimateStatus = (id, status) => {
    setEstimates(estimates.map(e => e.id === id ? { ...e, status, updatedAt: new Date().toISOString() } : e));
  };

  const duplicateEstimate = (estimate) => {
    const newEst = {
      ...estimate,
      id: Date.now(),
      customerName: estimate.customerName + ' (Copy)',
      status: 'draft',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    setEstimates([newEst, ...estimates]);
  };

  const filteredEstimates = estimates.filter(est => {
    const matchesSearch = est.customerName.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         est.propertyAddress.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = filterStatus === 'all' || est.status === filterStatus;
    return matchesSearch && matchesStatus;
  });

  const stats = {
    total: estimates.length,
    draft: estimates.filter(e => e.status === 'draft').length,
    sent: estimates.filter(e => e.status === 'sent').length,
    approved: estimates.filter(e => e.status === 'approved').length,
    totalValue: estimates.reduce((sum, e) => sum + parseFloat(e.total || 0), 0),
    avgValue: estimates.length > 0 ? (estimates.reduce((sum, e) => sum + parseFloat(e.total || 0), 0) / estimates.length) : 0
  };

  const calc = calculateEstimate();

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-gradient-to-r from-red-600 to-orange-500 text-white shadow-xl">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between flex-wrap gap-4">
            <div className="flex items-center gap-3">
              <div className="bg-white bg-opacity-20 p-2 rounded-xl">
                <Home className="w-8 h-8" />
              </div>
              <div>
                <h1 className="text-2xl font-bold">10X Roofing Pro</h1>
                <p className="text-red-100 text-sm">Professional Estimation System</p>
              </div>
            </div>
            <div className="flex gap-4">
              <div className="text-right">
                <div className="text-xs text-red-100">Pipeline</div>
                <div className="text-xl font-bold">${stats.totalValue.toLocaleString()}</div>
              </div>
              <div className="text-right">
                <div className="text-xs text-red-100">Estimates</div>
                <div className="text-xl font-bold">{stats.total}</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="bg-white border-b border-gray-200 sticky top-0 z-40 shadow-sm">
        <div className="max-w-7xl mx-auto px-4">
          <div className="flex gap-1 overflow-x-auto">
            {['dashboard', 'estimates', 'analytics'].map(tab => (
              <button
                key={tab}
                onClick={() => { setActiveTab(tab); if(tab === 'dashboard') { resetForm(); setEditingEstimate(null); }}}
                className={`px-6 py-4 font-semibold transition-all whitespace-nowrap ${
                  activeTab === tab ? 'text-red-600 border-b-2 border-red-600 bg-red-50' : 'text-gray-600 hover:text-red-600'
                }`}
              >
                {tab === 'dashboard' && <Calculator className="w-5 h-5 inline mr-2" />}
                {tab === 'estimates' && <FileText className="w-5 h-5 inline mr-2" />}
                {tab === 'analytics' && <BarChart3 className="w-5 h-5 inline mr-2" />}
                {tab.charAt(0).toUpperCase() + tab.slice(1)} {tab === 'estimates' && `(${stats.total})`}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-6">
        {activeTab === 'dashboard' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 space-y-6">
              {editingEstimate && (
                <div className="bg-blue-50 border-2 border-blue-500 rounded-xl p-4 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <Edit className="w-6 h-6 text-blue-600" />
                    <div>
                      <div className="font-bold text-blue-900">Editing: {editingEstimate.customerName}</div>
                    </div>
                  </div>
                  <button onClick={() => { resetForm(); setEditingEstimate(null); }} className="text-blue-600">
                    <X className="w-6 h-6" />
                  </button>
                </div>
              )}

              <div className="bg-white rounded-xl shadow-lg p-6">
                <h2 className="text-2xl font-bold text-gray-800 mb-4 flex items-center gap-2">
                  <Users className="w-6 h-6 text-red-600" />Customer Information
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="md:col-span-2">
                    <label className="block text-sm font-semibold text-gray-700 mb-2">Customer Name *</label>
                    <input type="text" value={currentEstimate.customerName}
                      onChange={(e) => setCurrentEstimate({...currentEstimate, customerName: e.target.value})}
                      className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:border-red-500 focus:outline-none"
                      placeholder="John Smith" />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">Email</label>
                    <input type="email" value={currentEstimate.customerEmail}
                      onChange={(e) => setCurrentEstimate({...currentEstimate, customerEmail: e.target.value})}
                      className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:border-red-500 focus:outline-none"
                      placeholder="john@email.com" />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">Phone</label>
                    <input type="tel" value={currentEstimate.customerPhone}
                      onChange={(e) => setCurrentEstimate({...currentEstimate, customerPhone: e.target.value})}
                      className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:border-red-500 focus:outline-none"
                      placeholder="(555) 123-4567" />
                  </div>
                  <div className="md:col-span-2">
                    <label className="block text-sm font-semibold text-gray-700 mb-2">Property Address *</label>
                    <input type="text" value={currentEstimate.propertyAddress}
                      onChange={(e) => setCurrentEstimate({...currentEstimate, propertyAddress: e.target.value})}
                      className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:border-red-500 focus:outline-none"
                      placeholder="123 Main St" />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">City</label>
                    <input type="text" value={currentEstimate.city}
                      onChange={(e) => setCurrentEstimate({...currentEstimate, city: e.target.value})}
                      className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:border-red-500 focus:outline-none"
                      placeholder="Phoenix" />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2">State</label>
                      <input type="text" value={currentEstimate.state} maxLength="2"
                        onChange={(e) => setCurrentEstimate({...currentEstimate, state: e.target.value})}
                        className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:border-red-500 focus:outline-none"
                        placeholder="AZ" />
                    </div>
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2">ZIP</label>
                      <input type="text" value={currentEstimate.zip}
                        onChange={(e) => setCurrentEstimate({...currentEstimate, zip: e.target.value})}
                        className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:border-red-500 focus:outline-none"
                        placeholder="85001" />
                    </div>
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-xl shadow-lg p-6">
                <h2 className="text-2xl font-bold text-gray-800 mb-4 flex items-center gap-2">
                  <Ruler className="w-6 h-6 text-red-600" />Roof Specifications
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="md:col-span-2">
                    <label className="block text-sm font-semibold text-gray-700 mb-2">Roof Material *</label>
                    <select value={currentEstimate.roofType}
                      onChange={(e) => setCurrentEstimate({...currentEstimate, roofType: e.target.value})}
                      className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:border-red-500 focus:outline-none">
                      {roofTypes.map(type => (
                        <option key={type.value} value={type.value}>
                          {type.label} - ${type.basePrice}/sq ft ({type.warranty})
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">Total Area (sq ft) *</label>
                    <input type="number" value={currentEstimate.roofArea}
                      onChange={(e) => setCurrentEstimate({...currentEstimate, roofArea: e.target.value})}
                      className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:border-red-500 focus:outline-none"
                      placeholder="2000" />
                    {currentEstimate.roofArea && <p className="text-xs text-gray-600 mt-1">≈ {calc.squaresToOrder} squares</p>}
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">Roof Pitch</label>
                    <select value={currentEstimate.pitch}
                      onChange={(e) => setCurrentEstimate({...currentEstimate, pitch: e.target.value})}
                      className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:border-red-500 focus:outline-none">
                      {Object.entries(pitchMultipliers).map(([key, val]) => (
                        <option key={key} value={key}>{val.label}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">Layers</label>
                    <select value={currentEstimate.layers}
                      onChange={(e) => setCurrentEstimate({...currentEstimate, layers: e.target.value})}
                      className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:border-red-500 focus:outline-none">
                      <option value="1">1 Layer</option>
                      <option value="2">2 Layers</option>
                      <option value="3">3 Layers</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">Stories</label>
                    <select value={currentEstimate.stories}
                      onChange={(e) => setCurrentEstimate({...currentEstimate, stories: e.target.value})}
                      className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:border-red-500 focus:outline-none">
                      <option value="1">1 Story</option>
                      <option value="2">2 Stories</option>
                      <option value="3">3 Stories</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">Complexity</label>
                    <select value={currentEstimate.complexity}
                      onChange={(e) => setCurrentEstimate({...currentEstimate, complexity: e.target.value})}
                      className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:border-red-500 focus:outline-none">
                      {Object.entries(complexityFactors).map(([key, val]) => (
                        <option key={key} value={key}>{val.label}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">Waste Factor (%)</label>
                    <input type="number" value={currentEstimate.wasteFactor}
                      onChange={(e) => setCurrentEstimate({...currentEstimate, wasteFactor: e.target.value})}
                      className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:border-red-500 focus:outline-none" />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">Profit Margin (%)</label>
                    <input type="number" value={currentEstimate.profitMargin}
                      onChange={(e) => setCurrentEstimate({...currentEstimate, profitMargin: e.target.value})}
                      className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:border-red-500 focus:outline-none" />
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-xl shadow-lg p-6">
                <h2 className="text-2xl font-bold text-gray-800 mb-4 flex items-center gap-2">
                  <Plus className="w-6 h-6 text-red-600" />Optional Add-ons
                </h2>
                <div className="space-y-3">
                  <label className="flex items-center gap-3 p-4 border-2 border-gray-200 rounded-lg cursor-pointer hover:border-red-500">
                    <input type="checkbox" checked={currentEstimate.includeGutters}
                      onChange={(e) => setCurrentEstimate({...currentEstimate, includeGutters: e.target.checked})}
                      className="w-5 h-5" />
                    <div>
                      <div className="font-semibold">Gutters</div>
                      <div className="text-sm text-gray-600">$0.75/sq ft</div>
                    </div>
                  </label>
                  <label className="flex items-center gap-3 p-4 border-2 border-gray-200 rounded-lg cursor-pointer hover:border-red-500">
                    <input type="checkbox" checked={currentEstimate.includeSkylight}
                      onChange={(e) => setCurrentEstimate({...currentEstimate, includeSkylight: e.target.checked})}
                      className="w-5 h-5" />
                    <div>
                      <div className="font-semibold">Skylight</div>
                      <div className="text-sm text-gray-600">+$800</div>
                    </div>
                  </label>
                  <label className="flex items-center gap-3 p-4 border-2 border-gray-200 rounded-lg cursor-pointer hover:border-red-500">
                    <input type="checkbox" checked={currentEstimate.includeVentilation}
                      onChange={(e) => setCurrentEstimate({...currentEstimate, includeVentilation: e.target.checked})}
                      className="w-5 h-5" />
                    <div>
                      <div className="font-semibold">Ventilation</div>
                      <div className="text-sm text-gray-600">+$450</div>
                    </div>
                  </label>
                  <div className="p-4 border-2 border-gray-200 rounded-lg">
                    <label className="block font-semibold mb-3">Warranty</label>
                    {Object.entries(warranties).map(([key, val]) => (
                      <label key={key} className="flex items-center gap-3 mb-2 cursor-pointer">
                        <input type="radio" name="warranty" value={key}
                          checked={currentEstimate.includeWarranty === key}
                          onChange={(e) => setCurrentEstimate({...currentEstimate, includeWarranty: e.target.value})}
                          className="w-4 h-4" />
                        <span>{val.label} {val.cost > 0 && `(+$${val.cost})`}</span>
                      </label>
                    ))}
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-xl shadow-lg p-6">
                <div className="flex justify-between items-center mb-4">
                  <h2 className="text-2xl font-bold">Custom Line Items</h2>
                  <button onClick={addLineItem}
                    className="bg-red-600 text-white px-4 py-2 rounded-lg hover:bg-red-700 flex items-center gap-2">
                    <Plus className="w-4 h-4" />Add
                  </button>
                </div>
                {currentEstimate.lineItems.map((item, i) => (
                  <div key={i} className="flex gap-2 mb-3">
                    <input type="text" value={item.description}
                      onChange={(e) => updateLineItem(i, 'description', e.target.value)}
                      className="flex-1 px-4 py-2 border-2 border-gray-300 rounded-lg focus:border-red-500 focus:outline-none"
                      placeholder="Description" />
                    <input type="number" value={item.cost}
                      onChange={(e) => updateLineItem(i, 'cost', e.target.value)}
                      className="w-32 px-4 py-2 border-2 border-gray-300 rounded-lg focus:border-red-500 focus:outline-none"
                      placeholder="Cost" />
                    <button onClick={() => removeLineItem(i)}
                      className="px-4 py-2 bg-red-100 text-red-600 rounded-lg hover:bg-red-200">
                      <Trash2 className="w-5 h-5" />
                    </button>
                  </div>
                ))}
                {currentEstimate.lineItems.length === 0 && (
                  <p className="text-gray-500 text-center py-4">No custom items</p>
                )}
              </div>

              <div className="bg-white rounded-xl shadow-lg p-6">
                <h2 className="text-2xl font-bold mb-4">Notes</h2>
                <textarea value={currentEstimate.notes}
                  onChange={(e) => setCurrentEstimate({...currentEstimate, notes: e.target.value})}
                  className="w-full px-4 py-2 border-2 border-gray-300 rounded-lg focus:border-red-500 focus:outline-none"
                  rows="4" placeholder="Additional project notes..." />
              </div>
            </div>

            <div className="space-y-6">
              <div className="bg-gradient-to-br from-red-600 to-orange-500 rounded-xl shadow-lg p-6 text-white sticky top-20">
                <h2 className="text-2xl font-bold mb-6 flex items-center gap-2">
                  <DollarSign className="w-6 h-6" />Estimate Summary
                </h2>
                <div className="space-y-4">
                  <div className="flex justify-between pb-3 border-b border-red-400">
                    <span className="text-red-100">Materials</span>
                    <span className="text-xl font-bold">${calc.materialCost}</span>
                  </div>
                  <div className="flex justify-between pb-3 border-b border-red-400">
                    <span className="text-red-100">Labor</span>
                    <span className="text-xl font-bold">${calc.laborCost}</span>
                  </div>
                  {parseFloat(calc.additionalCosts) > 0 && (
                    <div className="flex justify-between pb-3 border-b border-red-400">
                      <span className="text-red-100">Add-ons</span>
                      <span className="text-xl font-bold">${calc.additionalCosts}</span>
                    </div>
                  )}
                  {parseFloat(calc.lineItemsCost) > 0 && (
                    <div className="flex justify-between pb-3 border-b border-red-400">
                      <span className="text-red-100">Custom Items</span>
                      <span className="text-xl font-bold">${calc.lineItemsCost}</span>
                    </div>
                  )}
                  <div className="flex justify-between pb-3 border-b border-red-400">
                    <span className="text-red-100">Subtotal</span>
                    <span className="text-xl font-bold">${calc.subtotal}</span>
                  </div>
                  <div className="flex justify-between pb-3 border-b border-red-400">
                    <span className="text-red-100">Profit ({currentEstimate.profitMargin}%)</span>
                    <span className="text-xl font-bold">${calc.profit}</span>
                  </div>
                  <div className="flex justify-between pt-2">
                    <span className="text-2xl font-bold">TOTAL</span>
                    <span className="text-3xl font-bold">${calc.total}</span>
                  </div>
                  {currentEstimate.roofArea && (
                    <div className="bg-white bg-opacity-20 rounded-lg p-4 mt-4">
                      <div className="text-center">
                        <div className="text-red-100 text-sm">Per Square Foot</div>
                        <div className="text-2xl font-bold">${calc.squareFootPrice}</div>
                      </div>
                    </div>
                  )}
                </div>
                <button onClick={saveEstimate}
                  disabled={!currentEstimate.customerName || !currentEstimate.roofArea}
                  className="w-full mt-6 bg-white text-red-600 px-6 py-4 rounded-lg font-bold text-lg hover:bg-red-50 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2">
                  <Send className="w-5 h-5" />
                  {editingEstimate ? 'Update Estimate' : 'Save Estimate'}
                </button>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'estimates' && (
          <div className="space-y-4">
            <div className="bg-white rounded-xl shadow-lg p-6">
              <div className="flex flex-col md:flex-row gap-4 mb-6">
                <div className="flex-1">
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                    <input
                      type="text"
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      placeholder="Search by customer or address..."
                      className="w-full pl-10 pr-4 py-3 border-2 border-gray-300 rounded-lg focus:border-red-500 focus:outline-none"
                    />
                  </div>
                </div>
                <select
                  value={filterStatus}
                  onChange={(e) => setFilterStatus(e.target.value)}
                  className="px-4 py-3 border-2 border-gray-300 rounded-lg focus:border-red-500 focus:outline-none"
                >
                  <option value="all">All Status</option>
                  <option value="draft">Draft ({stats.draft})</option>
                  <option value="sent">Sent ({stats.sent})</option>
                  <option value="approved">Approved ({stats.approved})</option>
                </select>
              </div>

              {filteredEstimates.length === 0 ? (
                <div className="text-center py-12">
                  <FileText className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                  <p className="text-gray-500 text-lg">No estimates found</p>
                  <button
                    onClick={() => setActiveTab('dashboard')}
                    className="mt-4 bg-red-600 text-white px-6 py-2 rounded-lg hover:bg-red-700"
                  >
                    Create New Estimate
                  </button>
                </div>
              ) : (
                <div className="space-y-4">
                  {filteredEstimates.map((est) => (
                    <div key={est.id} className="border-2 border-gray-200 rounded-lg p-6 hover:border-red-500 transition-all">
                      <div className="flex flex-col md:flex-row justify-between gap-4 mb-4">
                        <div className="flex-1">
                          <div className="flex items-start justify-between gap-4">
                            <div>
                              <h3 className="text-xl font-bold text-gray-800">{est.customerName}</h3>
                              <p className="text-gray-600">{est.propertyAddress}</p>
                              {est.city && <p className="text-sm text-gray-500">{est.city}, {est.state} {est.zip}</p>}
                              <div className="flex gap-2 mt-2">
                                <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                                  est.status === 'draft' ? 'bg-gray-100 text-gray-700' :
                                  est.status === 'sent' ? 'bg-blue-100 text-blue-700' :
                                  'bg-green-100 text-green-700'
                                }`}>
                                  {est.status.toUpperCase()}
                                </span>
                              </div>
                            </div>
                            <div className="text-right">
                              <div className="text-3xl font-bold text-red-600">${est.total}</div>
                              <div className="text-sm text-gray-600">{est.roofArea} sq ft</div>
                              <div className="text-xs text-gray-500">${est.squareFootPrice}/sq ft</div>
                            </div>
                          </div>
                          
                          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-4 text-sm">
                            <div>
                              <span className="text-gray-600">Material:</span>
                              <span className="font-semibold ml-2">{roofTypes.find(r => r.value === est.roofType)?.label}</span>
                            </div>
                            <div>
                              <span className="text-gray-600">Pitch:</span>
                              <span className="font-semibold ml-2">{pitchMultipliers[est.pitch].label.split('(')[0]}</span>
                            </div>
                            <div>
                              <span className="text-gray-600">Materials:</span>
                              <span className="font-semibold ml-2">${est.materialCost}</span>
                            </div>
                            <div>
                              <span className="text-gray-600">Labor:</span>
                              <span className="font-semibold ml-2">${est.laborCost}</span>
                            </div>
                          </div>
                          
                          {est.customerEmail && (
                            <div className="text-sm text-gray-600 mt-2">
                              📧 {est.customerEmail} {est.customerPhone && `• 📞 ${est.customerPhone}`}
                            </div>
                          )}
                          
                          <div className="text-xs text-gray-500 mt-2">
                            <Clock className="w-3 h-3 inline mr-1" />
                            Created: {new Date(est.createdAt).toLocaleString()}
                          </div>
                        </div>
                      </div>

                      {selectedEstimate === est.id && (
                        <div className="mt-4 p-4 bg-gray-50 rounded-lg">
                          <h4 className="font-bold mb-2">Detailed Breakdown</h4>
                          <div className="grid grid-cols-2 gap-2 text-sm">
                            <div>Materials: ${est.materialCost}</div>
                            <div>Labor: ${est.laborCost}</div>
                            {parseFloat(est.additionalCosts) > 0 && <div>Add-ons: ${est.additionalCosts}</div>}
                            {parseFloat(est.lineItemsCost) > 0 && <div>Custom Items: ${est.lineItemsCost}</div>}
                            <div>Subtotal: ${est.subtotal}</div>
                            <div>Profit: ${est.profit}</div>
                          </div>
                          {est.notes && (
                            <div className="mt-3 p-3 bg-white rounded border">
                              <strong>Notes:</strong> {est.notes}
                            </div>
                          )}
                        </div>
                      )}
                      
                      <div className="flex flex-wrap gap-2 mt-4">
                        <button
                          onClick={() => setSelectedEstimate(selectedEstimate === est.id ? null : est.id)}
                          className="flex-1 md:flex-none bg-gray-100 text-gray-700 px-4 py-2 rounded-lg hover:bg-gray-200 flex items-center justify-center gap-2"
                        >
                          <Eye className="w-4 h-4" />
                          {selectedEstimate === est.id ? 'Hide' : 'Details'}
                        </button>
                        <button
                          onClick={() => editEstimate(est)}
                          className="flex-1 md:flex-none bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 flex items-center justify-center gap-2"
                        >
                          <Edit className="w-4 h-4" />
                          Edit
                        </button>
                        <button
                          onClick={() => duplicateEstimate(est)}
                          className="flex-1 md:flex-none bg-purple-600 text-white px-4 py-2 rounded-lg hover:bg-purple-700 flex items-center justify-center gap-2"
                        >
                          <Copy className="w-4 h-4" />
                          Copy
                        </button>
                        <select
                          value={est.status}
                          onChange={(e) => updateEstimateStatus(est.id, e.target.value)}
                          className="flex-1 md:flex-none px-4 py-2 border-2 border-gray-300 rounded-lg focus:border-red-500 focus:outline-none"
                        >
                          <option value="draft">Draft</option>
                          <option value="sent">Sent</option>
                          <option value="approved">Approved</option>
                        </select>
                        <button
                          onClick={() => window.print()}
                          className="flex-1 md:flex-none bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 flex items-center justify-center gap-2"
                        >
                          <Download className="w-4 h-4" />
                          Print
                        </button>
                        <button
                          onClick={() => deleteEstimate(est.id)}
                          className="flex-1 md:flex-none bg-red-600 text-white px-4 py-2 rounded-lg hover:bg-red-700 flex items-center justify-center gap-2"
                        >
                          <Trash2 className="w-4 h-4" />
                          Delete
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {activeTab === 'analytics' && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="bg-white rounded-xl shadow-lg p-6">
              <div className="flex items-center justify-between mb-4">
                <div className="bg-blue-100 p-3 rounded-lg">
                  <FileText className="w-8 h-8 text-blue-600" />
                </div>
              </div>
              <div className="text-3xl font-bold text-gray-800">{stats.total}</div>
              <div className="text-sm text-gray-600">Total Estimates</div>
            </div>

            <div className="bg-white rounded-xl shadow-lg p-6">
              <div className="flex items-center justify-between mb-4">
                <div className="bg-green-100 p-3 rounded-lg">
                  <DollarSign className="w-8 h-8 text-green-600" />
                </div>
              </div>
              <div className="text-3xl font-bold text-gray-800">${stats.totalValue.toLocaleString()}</div>
              <div className="text-sm text-gray-600">Pipeline Value</div>
            </div>

            <div className="bg-white rounded-xl shadow-lg p-6">
              <div className="flex items-center justify-between mb-4">
                <div className="bg-purple-100 p-3 rounded-lg">
                  <TrendingUp className="w-8 h-8 text-purple-600" />
                </div>
              </div>
              <div className="text-3xl font-bold text-gray-800">${stats.avgValue.toLocaleString()}</div>
              <div className="text-sm text-gray-600">Average Estimate</div>
            </div>

            <div className="bg-white rounded-xl shadow-lg p-6">
              <div className="flex items-center justify-between mb-4">
                <div className="bg-orange-100 p-3 rounded-lg">
                  <Check className="w-8 h-8 text-orange-600" />
                </div>
              </div>
              <div className="text-3xl font-bold text-gray-800">{stats.approved}</div>
              <div className="text-sm text-gray-600">Approved</div>
            </div>

            <div className="bg-white rounded-xl shadow-lg p-6 md:col-span-2 lg:col-span-4">
              <h2 className="text-2xl font-bold text-gray-800 mb-4">Estimate Status Breakdown</h2>
              <div className="grid grid-cols-3 gap-4">
                <div className="text-center p-4 bg-gray-50 rounded-lg">
                  <div className="text-3xl font-bold text-gray-600">{stats.draft}</div>
                  <div className="text-sm text-gray-600 mt-1">Draft</div>
                </div>
                <div className="text-center p-4 bg-blue-50 rounded-lg">
                  <div className="text-3xl font-bold text-blue-600">{stats.sent}</div>
                  <div className="text-sm text-blue-600 mt-1">Sent</div>
                </div>
                <div className="text-center p-4 bg-green-50 rounded-lg">
                  <div className="text-3xl font-bold text-green-600">{stats.approved}</div>
                  <div className="text-sm text-green-600 mt-1">Approved</div>
                </div>
              </div>
            </div>

            {estimates.length > 0 && (
              <div className="bg-white rounded-xl shadow-lg p-6 md:col-span-2 lg:col-span-4">
                <h2 className="text-2xl font-bold text-gray-800 mb-4">Recent Activity</h2>
                <div className="space-y-3">
                  {estimates.slice(0, 5).map(est => (
                    <div key={est.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                      <div>
                        <div className="font-semibold">{est.customerName}</div>
                        <div className="text-sm text-gray-600">{new Date(est.updatedAt).toLocaleDateString()}</div>
                      </div>
                      <div className="text-right">
                        <div className="font-bold text-red-600">${est.total}</div>
                        <div className="text-xs text-gray-500">{est.status}</div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
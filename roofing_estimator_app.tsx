import React, { useState } from 'react';
import { Home, Calculator, FileText, Send, Plus, Trash2, DollarSign, Ruler, Users } from 'lucide-react';

export default function RoofingEstimatorApp() {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [estimates, setEstimates] = useState([]);
  const [currentEstimate, setCurrentEstimate] = useState({
    customerName: '',
    customerEmail: '',
    customerPhone: '',
    propertyAddress: '',
    roofType: 'asphalt',
    roofArea: '',
    pitch: 'low',
    layers: '1',
    materialCost: 0,
    laborCost: 0,
    wasteFactor: 10,
    profitMargin: 20,
    notes: '',
    lineItems: []
  });

  const roofTypes = [
    { value: 'asphalt', label: 'Asphalt Shingles', basePrice: 3.50 },
    { value: 'metal', label: 'Metal Roofing', basePrice: 8.00 },
    { value: 'tile', label: 'Clay/Concrete Tile', basePrice: 10.00 },
    { value: 'slate', label: 'Slate', basePrice: 15.00 },
    { value: 'flat', label: 'Flat/TPO', basePrice: 5.50 }
  ];

  const pitchMultipliers = {
    low: { label: 'Low (4/12 or less)', multiplier: 1.0 },
    medium: { label: 'Medium (5/12 to 8/12)', multiplier: 1.15 },
    high: { label: 'High (9/12 to 12/12)', multiplier: 1.3 },
    steep: { label: 'Steep (over 12/12)', multiplier: 1.5 }
  };

  const calculateEstimate = () => {
    const roofType = roofTypes.find(r => r.value === currentEstimate.roofType);
    const area = parseFloat(currentEstimate.roofArea) || 0;
    const pitchMult = pitchMultipliers[currentEstimate.pitch].multiplier;
    const layers = parseInt(currentEstimate.layers) || 1;
    const waste = (parseFloat(currentEstimate.wasteFactor) || 10) / 100;
    
    // Calculate material cost
    const adjustedArea = area * (1 + waste);
    const materialBase = adjustedArea * roofType.basePrice * pitchMult;
    const tearOffCost = layers > 1 ? (layers - 1) * area * 1.25 : 0;
    const totalMaterial = materialBase + tearOffCost;
    
    // Calculate labor cost (typically 60% of material for residential)
    const laborBase = materialBase * 0.6 * pitchMult;
    
    // Add line items costs
    const lineItemsTotal = currentEstimate.lineItems.reduce((sum, item) => 
      sum + (parseFloat(item.cost) || 0), 0);
    
    const subtotal = totalMaterial + laborBase + lineItemsTotal;
    const profit = subtotal * ((parseFloat(currentEstimate.profitMargin) || 20) / 100);
    const total = subtotal + profit;
    
    return {
      materialCost: totalMaterial.toFixed(2),
      laborCost: laborBase.toFixed(2),
      lineItemsCost: lineItemsTotal.toFixed(2),
      subtotal: subtotal.toFixed(2),
      profit: profit.toFixed(2),
      total: total.toFixed(2),
      squareFootPrice: (total / area).toFixed(2)
    };
  };

  const addLineItem = () => {
    setCurrentEstimate({
      ...currentEstimate,
      lineItems: [...currentEstimate.lineItems, { description: '', cost: '' }]
    });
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
    const calc = calculateEstimate();
    const newEstimate = {
      id: Date.now(),
      ...currentEstimate,
      ...calc,
      createdAt: new Date().toLocaleString()
    };
    setEstimates([newEstimate, ...estimates]);
    
    // Reset form
    setCurrentEstimate({
      customerName: '',
      customerEmail: '',
      customerPhone: '',
      propertyAddress: '',
      roofType: 'asphalt',
      roofArea: '',
      pitch: 'low',
      layers: '1',
      materialCost: 0,
      laborCost: 0,
      wasteFactor: 10,
      profitMargin: 20,
      notes: '',
      lineItems: []
    });
    
    setActiveTab('estimates');
  };

  const deleteEstimate = (id) => {
    setEstimates(estimates.filter(e => e.id !== id));
  };

  const calc = calculateEstimate();

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
      {/* Header */}
      <div className="bg-gradient-to-r from-red-600 to-orange-500 text-white shadow-lg">
        <div className="max-w-7xl mx-auto px-4 py-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Home className="w-10 h-10" />
              <div>
                <h1 className="text-3xl font-bold">10X Roofing Estimator</h1>
                <p className="text-red-100">Professional Bidding & Estimation Tool</p>
              </div>
            </div>
            <div className="text-right">
              <div className="text-sm text-red-100">Total Estimates</div>
              <div className="text-2xl font-bold">{estimates.length}</div>
            </div>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <div className="bg-white shadow">
        <div className="max-w-7xl mx-auto px-4">
          <div className="flex gap-1">
            <button
              onClick={() => setActiveTab('dashboard')}
              className={`px-6 py-4 font-semibold transition-all ${
                activeTab === 'dashboard'
                  ? 'text-red-600 border-b-3 border-red-600 bg-red-50'
                  : 'text-gray-600 hover:text-red-600 hover:bg-gray-50'
              }`}
            >
              <Calculator className="w-5 h-5 inline mr-2" />
              New Estimate
            </button>
            <button
              onClick={() => setActiveTab('estimates')}
              className={`px-6 py-4 font-semibold transition-all ${
                activeTab === 'estimates'
                  ? 'text-red-600 border-b-3 border-red-600 bg-red-50'
                  : 'text-gray-600 hover:text-red-600 hover:bg-gray-50'
              }`}
            >
              <FileText className="w-5 h-5 inline mr-2" />
              Saved Estimates ({estimates.length})
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-8">
        {activeTab === 'dashboard' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Left Column - Input Form */}
            <div className="lg:col-span-2 space-y-6">
              {/* Customer Information */}
              <div className="bg-white rounded-xl shadow-lg p-6">
                <h2 className="text-2xl font-bold text-gray-800 mb-4 flex items-center gap-2">
                  <Users className="w-6 h-6 text-red-600" />
                  Customer Information
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                      Customer Name *
                    </label>
                    <input
                      type="text"
                      value={currentEstimate.customerName}
                      onChange={(e) => setCurrentEstimate({...currentEstimate, customerName: e.target.value})}
                      className="w-full px-4 py-2 border-2 border-gray-300 rounded-lg focus:border-red-500 focus:outline-none"
                      placeholder="John Smith"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                      Email
                    </label>
                    <input
                      type="email"
                      value={currentEstimate.customerEmail}
                      onChange={(e) => setCurrentEstimate({...currentEstimate, customerEmail: e.target.value})}
                      className="w-full px-4 py-2 border-2 border-gray-300 rounded-lg focus:border-red-500 focus:outline-none"
                      placeholder="john@email.com"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                      Phone
                    </label>
                    <input
                      type="tel"
                      value={currentEstimate.customerPhone}
                      onChange={(e) => setCurrentEstimate({...currentEstimate, customerPhone: e.target.value})}
                      className="w-full px-4 py-2 border-2 border-gray-300 rounded-lg focus:border-red-500 focus:outline-none"
                      placeholder="(555) 123-4567"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                      Property Address *
                    </label>
                    <input
                      type="text"
                      value={currentEstimate.propertyAddress}
                      onChange={(e) => setCurrentEstimate({...currentEstimate, propertyAddress: e.target.value})}
                      className="w-full px-4 py-2 border-2 border-gray-300 rounded-lg focus:border-red-500 focus:outline-none"
                      placeholder="123 Main St"
                    />
                  </div>
                </div>
              </div>

              {/* Roof Specifications */}
              <div className="bg-white rounded-xl shadow-lg p-6">
                <h2 className="text-2xl font-bold text-gray-800 mb-4 flex items-center gap-2">
                  <Ruler className="w-6 h-6 text-red-600" />
                  Roof Specifications
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                      Roof Type *
                    </label>
                    <select
                      value={currentEstimate.roofType}
                      onChange={(e) => setCurrentEstimate({...currentEstimate, roofType: e.target.value})}
                      className="w-full px-4 py-2 border-2 border-gray-300 rounded-lg focus:border-red-500 focus:outline-none"
                    >
                      {roofTypes.map(type => (
                        <option key={type.value} value={type.value}>
                          {type.label} (${type.basePrice}/sq ft)
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                      Total Roof Area (sq ft) *
                    </label>
                    <input
                      type="number"
                      value={currentEstimate.roofArea}
                      onChange={(e) => setCurrentEstimate({...currentEstimate, roofArea: e.target.value})}
                      className="w-full px-4 py-2 border-2 border-gray-300 rounded-lg focus:border-red-500 focus:outline-none"
                      placeholder="2000"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                      Roof Pitch
                    </label>
                    <select
                      value={currentEstimate.pitch}
                      onChange={(e) => setCurrentEstimate({...currentEstimate, pitch: e.target.value})}
                      className="w-full px-4 py-2 border-2 border-gray-300 rounded-lg focus:border-red-500 focus:outline-none"
                    >
                      {Object.entries(pitchMultipliers).map(([key, val]) => (
                        <option key={key} value={key}>
                          {val.label}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                      Existing Layers
                    </label>
                    <input
                      type="number"
                      value={currentEstimate.layers}
                      onChange={(e) => setCurrentEstimate({...currentEstimate, layers: e.target.value})}
                      className="w-full px-4 py-2 border-2 border-gray-300 rounded-lg focus:border-red-500 focus:outline-none"
                      min="1"
                      max="3"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                      Waste Factor (%)
                    </label>
                    <input
                      type="number"
                      value={currentEstimate.wasteFactor}
                      onChange={(e) => setCurrentEstimate({...currentEstimate, wasteFactor: e.target.value})}
                      className="w-full px-4 py-2 border-2 border-gray-300 rounded-lg focus:border-red-500 focus:outline-none"
                      min="0"
                      max="30"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                      Profit Margin (%)
                    </label>
                    <input
                      type="number"
                      value={currentEstimate.profitMargin}
                      onChange={(e) => setCurrentEstimate({...currentEstimate, profitMargin: e.target.value})}
                      className="w-full px-4 py-2 border-2 border-gray-300 rounded-lg focus:border-red-500 focus:outline-none"
                      min="0"
                      max="100"
                    />
                  </div>
                </div>
              </div>

              {/* Additional Line Items */}
              <div className="bg-white rounded-xl shadow-lg p-6">
                <div className="flex justify-between items-center mb-4">
                  <h2 className="text-2xl font-bold text-gray-800 flex items-center gap-2">
                    <Plus className="w-6 h-6 text-red-600" />
                    Additional Items
                  </h2>
                  <button
                    onClick={addLineItem}
                    className="bg-red-600 text-white px-4 py-2 rounded-lg hover:bg-red-700 transition-colors flex items-center gap-2"
                  >
                    <Plus className="w-4 h-4" />
                    Add Item
                  </button>
                </div>
                
                {currentEstimate.lineItems.map((item, index) => (
                  <div key={index} className="flex gap-2 mb-3">
                    <input
                      type="text"
                      value={item.description}
                      onChange={(e) => updateLineItem(index, 'description', e.target.value)}
                      className="flex-1 px-4 py-2 border-2 border-gray-300 rounded-lg focus:border-red-500 focus:outline-none"
                      placeholder="Item description (e.g., Chimney flashing)"
                    />
                    <input
                      type="number"
                      value={item.cost}
                      onChange={(e) => updateLineItem(index, 'cost', e.target.value)}
                      className="w-32 px-4 py-2 border-2 border-gray-300 rounded-lg focus:border-red-500 focus:outline-none"
                      placeholder="Cost"
                    />
                    <button
                      onClick={() => removeLineItem(index)}
                      className="px-4 py-2 bg-red-100 text-red-600 rounded-lg hover:bg-red-200 transition-colors"
                    >
                      <Trash2 className="w-5 h-5" />
                    </button>
                  </div>
                ))}
                
                {currentEstimate.lineItems.length === 0 && (
                  <p className="text-gray-500 text-center py-4">No additional items added</p>
                )}
              </div>

              {/* Notes */}
              <div className="bg-white rounded-xl shadow-lg p-6">
                <h2 className="text-2xl font-bold text-gray-800 mb-4">Notes</h2>
                <textarea
                  value={currentEstimate.notes}
                  onChange={(e) => setCurrentEstimate({...currentEstimate, notes: e.target.value})}
                  className="w-full px-4 py-2 border-2 border-gray-300 rounded-lg focus:border-red-500 focus:outline-none"
                  rows="4"
                  placeholder="Additional notes about the project..."
                />
              </div>
            </div>

            {/* Right Column - Cost Summary */}
            <div className="space-y-6">
              <div className="bg-gradient-to-br from-red-600 to-orange-500 rounded-xl shadow-lg p-6 text-white sticky top-4">
                <h2 className="text-2xl font-bold mb-6 flex items-center gap-2">
                  <DollarSign className="w-6 h-6" />
                  Estimate Summary
                </h2>
                
                <div className="space-y-4">
                  <div className="flex justify-between items-center pb-3 border-b border-red-400">
                    <span className="text-red-100">Materials</span>
                    <span className="text-xl font-bold">${calc.materialCost}</span>
                  </div>
                  
                  <div className="flex justify-between items-center pb-3 border-b border-red-400">
                    <span className="text-red-100">Labor</span>
                    <span className="text-xl font-bold">${calc.laborCost}</span>
                  </div>
                  
                  {parseFloat(calc.lineItemsCost) > 0 && (
                    <div className="flex justify-between items-center pb-3 border-b border-red-400">
                      <span className="text-red-100">Additional Items</span>
                      <span className="text-xl font-bold">${calc.lineItemsCost}</span>
                    </div>
                  )}
                  
                  <div className="flex justify-between items-center pb-3 border-b border-red-400">
                    <span className="text-red-100">Subtotal</span>
                    <span className="text-xl font-bold">${calc.subtotal}</span>
                  </div>
                  
                  <div className="flex justify-between items-center pb-3 border-b border-red-400">
                    <span className="text-red-100">Profit ({currentEstimate.profitMargin}%)</span>
                    <span className="text-xl font-bold">${calc.profit}</span>
                  </div>
                  
                  <div className="flex justify-between items-center pt-2">
                    <span className="text-2xl font-bold">TOTAL</span>
                    <span className="text-3xl font-bold">${calc.total}</span>
                  </div>
                  
                  {currentEstimate.roofArea && (
                    <div className="bg-white bg-opacity-20 rounded-lg p-4 mt-4">
                      <div className="text-center">
                        <div className="text-red-100 text-sm">Price per Square Foot</div>
                        <div className="text-2xl font-bold">${calc.squareFootPrice}</div>
                      </div>
                    </div>
                  )}
                </div>
                
                <button
                  onClick={saveEstimate}
                  disabled={!currentEstimate.customerName || !currentEstimate.roofArea}
                  className="w-full mt-6 bg-white text-red-600 px-6 py-4 rounded-lg font-bold text-lg hover:bg-red-50 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                >
                  <Send className="w-5 h-5" />
                  Save & Generate Estimate
                </button>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'estimates' && (
          <div className="space-y-4">
            <div className="bg-white rounded-xl shadow-lg p-6">
              <h2 className="text-2xl font-bold text-gray-800 mb-4">Saved Estimates</h2>
              
              {estimates.length === 0 ? (
                <div className="text-center py-12">
                  <FileText className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                  <p className="text-gray-500 text-lg">No estimates created yet</p>
                  <button
                    onClick={() => setActiveTab('dashboard')}
                    className="mt-4 bg-red-600 text-white px-6 py-2 rounded-lg hover:bg-red-700 transition-colors"
                  >
                    Create Your First Estimate
                  </button>
                </div>
              ) : (
                <div className="space-y-4">
                  {estimates.map((est) => (
                    <div key={est.id} className="border-2 border-gray-200 rounded-lg p-6 hover:border-red-500 transition-all">
                      <div className="flex justify-between items-start mb-4">
                        <div>
                          <h3 className="text-xl font-bold text-gray-800">{est.customerName}</h3>
                          <p className="text-gray-600">{est.propertyAddress}</p>
                          <p className="text-sm text-gray-500 mt-1">{est.createdAt}</p>
                        </div>
                        <div className="text-right">
                          <div className="text-3xl font-bold text-red-600">${est.total}</div>
                          <div className="text-sm text-gray-600">{est.roofArea} sq ft</div>
                        </div>
                      </div>
                      
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm mb-4">
                        <div>
                          <span className="text-gray-600">Type:</span>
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
                      
                      <div className="flex gap-2">
                        <button className="flex-1 bg-red-600 text-white px-4 py-2 rounded-lg hover:bg-red-700 transition-colors flex items-center justify-center gap-2">
                          <Send className="w-4 h-4" />
                          Send to Customer
                        </button>
                        <button
                          onClick={() => deleteEstimate(est.id)}
                          className="px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition-colors"
                        >
                          <Trash2 className="w-5 h-5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
import React, { useState } from 'react';
import { 
  Plus, 
  Printer, 
  CheckSquare, 
  RefreshCw, 
  Coins, 
  ShoppingBag, 
  Truck, 
  Layers,
  Sparkles
} from 'lucide-react';
import { Table, TableStatus } from '../types';

interface TableViewProps {
  tables: Table[];
  onSelectTable: (tableId: string) => void;
  onAddTable: (name: string, type: string) => void;
  onRefresh: () => void;
}

export default function TableView({ tables, onSelectTable, onAddTable, onRefresh }: TableViewProps) {
  const [activeTab, setActiveTab] = useState<string>('General AC');
  const [showAddForm, setShowAddForm] = useState(false);
  const [newTableName, setNewTableName] = useState('');
  const [isAddingSection, setIsAddingSection] = useState(false);
  const [newSectionName, setNewSectionName] = useState('');
  const [customSections, setCustomSections] = useState<string[]>([]);

  // Compute unique sections: default list + those existing in the tables + any custom ones added by user
  const sections = Array.from(new Set([
    'General AC',
    'Family AC',
    ...tables.map(t => t.type),
    ...customSections
  ]));

  const handleCreateSection = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newSectionName.trim();
    if (!trimmed) return;
    if (sections.map(s => (s || '').toLowerCase()).includes(trimmed.toLowerCase())) {
      alert('This floor/section already exists!');
      return;
    }
    setCustomSections(prev => [...prev, trimmed]);
    setActiveTab(trimmed);
    setNewSectionName('');
    setIsAddingSection(false);
  };

  const activeTables = tables.filter(t => t.type === activeTab).sort((a, b) => {
    return a.name.localeCompare(b.name, undefined, { numeric: true, sensitivity: 'base' });
  });

  const getStatusColor = (status: TableStatus) => {
    switch (status) {
      case 'blank':
        return 'bg-gray-100 text-gray-400 border-2 border-dashed border-gray-300';
      case 'running':
        return 'bg-green-500 text-white border-2 border-green-600 shadow-md';
      case 'printed':
        return 'bg-amber-100 text-amber-800 border-2 border-amber-400 shadow-md';
      case 'paid':
        return 'bg-blue-500 text-white border-2 border-blue-600 shadow-md';
      case 'running_kot':
        return 'bg-red-500 text-white border-2 border-red-600 shadow-md';
      default:
        return 'bg-white text-gray-700 border border-gray-300';
    }
  };

  const handleCreateTable = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTableName.trim()) return;
    onAddTable(newTableName, activeTab);
    setNewTableName('');
    setShowAddForm(false);
  };

  return (
    <div className="flex-1 bg-[#eaeaea] p-4 font-sans select-none overflow-y-auto min-w-0 w-full relative">
      {/* Header action bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
        {/* Floor selector tabs */}
        <div className="flex flex-wrap items-center gap-1.5 bg-white p-1.5 rounded-lg border border-gray-200 shadow-sm">
          {sections.map((sec) => (
            <button
              key={sec}
              onClick={() => setActiveTab(sec)}
              className={`px-3 py-1.5 text-xs font-bold rounded-md transition-colors ${
                activeTab === sec ? 'bg-[#013a63] text-white' : 'text-gray-700 hover:bg-gray-100'
              }`}
            >
              {sec}
            </button>
          ))}
          
          {/* Add Section Inline Control */}
          <div className="flex items-center pl-2 border-l border-gray-200 min-h-[28px]">
            {isAddingSection ? (
              <form onSubmit={handleCreateSection} className="flex items-center space-x-1.5">
                <input
                  type="text"
                  required
                  autoFocus
                  placeholder="e.g. No AC, 1st Floor..."
                  value={newSectionName}
                  onChange={(e) => setNewSectionName(e.target.value)}
                  className="px-2 py-1 text-xs border border-gray-300 rounded focus:outline-none focus:border-[#013a63] w-36 font-semibold"
                />
                <button
                  type="submit"
                  className="bg-[#013a63] text-white px-2 py-1 text-xs rounded font-bold hover:bg-[#012a4a] transition-all"
                >
                  Save
                </button>
                <button
                  type="button"
                  onClick={() => setIsAddingSection(false)}
                  className="text-gray-400 hover:text-gray-600 px-1 text-xs font-semibold"
                >
                  Cancel
                </button>
              </form>
            ) : (
              <button
                type="button"
                onClick={() => setIsAddingSection(true)}
                className="text-gray-500 hover:text-[#013a63] px-2.5 py-1 text-xs font-bold flex items-center space-x-1 hover:bg-gray-50 rounded-md transition-colors"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Section / Floor</span>
              </button>
            )}
          </div>
        </div>

        {/* Legend block / Header Buttons */}
        <div className="flex flex-wrap items-center gap-2 text-xs">
          {/* Legend Items */}
          <div className="hidden xl:flex items-center space-x-3 bg-white px-3 py-1.5 rounded-lg shadow-sm border border-gray-200">
            <div className="flex items-center space-x-1">
              <span className="w-2.5 h-2.5 bg-gray-200 rounded-full"></span>
              <span className="text-[10px] text-gray-500 font-bold">Blank</span>
            </div>
            <div className="flex items-center space-x-1">
              <span className="w-2.5 h-2.5 bg-green-500 rounded-full"></span>
              <span className="text-[10px] text-gray-500 font-bold">Running</span>
            </div>
            <div className="flex items-center space-x-1">
              <span className="w-2.5 h-2.5 bg-amber-400 rounded-full"></span>
              <span className="text-[10px] text-gray-500 font-bold">Printed</span>
            </div>
            <div className="flex items-center space-x-1">
              <span className="w-2.5 h-2.5 bg-blue-500 rounded-full"></span>
              <span className="text-[10px] text-gray-500 font-bold">Paid</span>
            </div>
            <div className="flex items-center space-x-1">
              <span className="w-2.5 h-2.5 bg-red-500 rounded-full"></span>
              <span className="text-[10px] text-gray-500 font-bold">KOT</span>
            </div>
          </div>

          <button 
            onClick={() => setShowAddForm(true)}
            className="bg-[#013a63] hover:bg-[#012a4a] text-white font-bold px-3 py-2 rounded-lg flex items-center space-x-1 transition-transform active:scale-95"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Table</span>
          </button>

          <button 
            onClick={() => onSelectTable('delivery_dummy')}
            className="bg-[#1b72cc] hover:bg-blue-600 text-white font-bold px-3 py-2 rounded-lg flex items-center space-x-1 transition-transform active:scale-95"
          >
            <Truck className="w-3.5 h-3.5" />
            <span>Delivery</span>
          </button>

          <button 
            onClick={() => onSelectTable('pickup_dummy')}
            className="bg-[#56aa6a] hover:bg-green-600 text-white font-bold px-3 py-2 rounded-lg flex items-center space-x-1 transition-transform active:scale-95"
          >
            <ShoppingBag className="w-3.5 h-3.5" />
            <span>Pick Up</span>
          </button>

          <button 
            onClick={onRefresh}
            className="bg-white border border-gray-300 p-2 rounded-lg text-gray-700 hover:bg-gray-50 transition-all"
          >
            <RefreshCw className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Quick Add Table Modal Form overlay */}
      {showAddForm && (
        <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl shadow-xl p-5 max-w-sm w-full border border-gray-100">
            <h3 className="font-extrabold text-gray-800 text-sm mb-3">Add New Table to {activeTab}</h3>
            <form onSubmit={handleCreateTable} className="space-y-3">
              <div>
                <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Table Name/Code</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. G10, F8"
                  value={newTableName}
                  onChange={(e) => setNewTableName(e.target.value)}
                  className="w-full border border-gray-300 px-3 py-2 rounded-lg text-sm focus:outline-none focus:border-[#013a63]"
                />
              </div>
              <div className="flex space-x-2 pt-2 text-xs font-bold">
                <button
                  type="button"
                  onClick={() => setShowAddForm(false)}
                  className="flex-1 border border-gray-300 py-2 rounded-lg text-gray-700 hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 bg-[#013a63] text-white py-2 rounded-lg hover:bg-[#012a4a]"
                >
                  Create
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Grid Floor Layout of Tables */}
      <div className="grid grid-cols-[repeat(auto-fill,minmax(140px,1fr))] content-start gap-4 py-2">
        {activeTables.map((table) => {
          const isBlank = table.status === 'blank';
          const isRunning = table.status === 'running' || table.status === 'running_kot';
          const isPrinted = table.status === 'printed';
          const isPaid = table.status === 'paid';

          return (
            <div
              key={table.id}
              onClick={() => onSelectTable(table.id)}
              className={`h-28 rounded-lg ${getStatusColor(table.status)} flex flex-col justify-between p-3 cursor-pointer transition-all hover:scale-[1.03] select-none shadow`}
              id={`table-card-${table.id}`}
            >
              {/* Header: minutes elapsed and print buttons */}
              <div className="flex items-center justify-between text-[10px] font-bold">
                {isBlank ? (
                  <span className="text-gray-400">Empty</span>
                ) : (
                  <span className="flex items-center space-x-1">
                    <span className="animate-pulse">●</span>
                    <span>
                      {table.minutesElapsed !== undefined 
                        ? `${table.minutesElapsed} Min` 
                        : (isRunning ? '12 Min' : '0 Min')
                      }
                    </span>
                  </span>
                )}

                {/* Print/Save Buttons */}
                {!isBlank && (
                  <div className="flex space-x-1">
                    <button 
                      onClick={(e) => {
                        e.stopPropagation();
                        alert(`Print KOT and Bill for Table ${table.id} initiated.`);
                      }}
                      className="p-1 hover:bg-black/10 rounded text-inherit transition-colors"
                      title="Quick Print"
                    >
                      <Printer className="w-3 h-3" />
                    </button>
                    <button 
                      onClick={(e) => {
                        e.stopPropagation();
                        onSelectTable(table.id);
                      }}
                      className="p-1 hover:bg-black/10 rounded text-inherit transition-colors"
                      title="Quick Save"
                    >
                      <CheckSquare className="w-3 h-3" />
                    </button>
                  </div>
                )}
              </div>

              {/* Table Name */}
              <div className="text-center my-1">
                <span className="font-black text-xl tracking-wider">{table.name}</span>
                <p className="text-[8px] uppercase tracking-widest opacity-75">{table.type}</p>
              </div>

              {/* Table bottom: Cash value or click guidance */}
              <div className="text-center text-xs font-extrabold font-mono border-t border-black/5 pt-1.5 flex items-center justify-center space-x-0.5">
                {isBlank ? (
                  <span className="text-[10px] font-bold text-gray-400 flex items-center space-x-1">
                    <span>Create Bill</span>
                  </span>
                ) : (
                  <span>₹{table.amount || '0.00'}</span>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

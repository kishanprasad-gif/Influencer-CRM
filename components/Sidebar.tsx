
import React, { useRef } from 'react';
import { Search, Globe, Tag, DollarSign, Ban, ChevronRight, User, Download, Upload } from 'lucide-react';
import { FilterState, CollaborationStatus, InvoiceStatus, Collaboration } from '../types';
import { COUNTRIES } from '../constants';

interface SidebarProps {
  filters: FilterState;
  setFilters: React.Dispatch<React.SetStateAction<FilterState>>;
  availableManagers: string[];
  onExport: () => void;
  onImport: (data: Collaboration[]) => void;
}

const Sidebar: React.FC<SidebarProps> = ({ filters, setFilters, availableManagers, onExport, onImport }) => {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const toggleArrayFilter = <T,>(key: keyof FilterState, value: T) => {
    setFilters(prev => {
      const current = prev[key] as T[];
      const next = current.includes(value)
        ? current.filter(v => v !== value)
        : [...current, value];
      return { ...prev, [key]: next };
    });
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const json = JSON.parse(event.target?.result as string);
        onImport(json);
      } catch (err) {
        alert("Invalid CRM data file.");
      }
    };
    reader.readAsText(file);
  };

  return (
    <div className="w-64 bg-white border-r border-gray-200 h-screen overflow-y-auto flex flex-col fixed left-0 top-0">
      <div className="p-6">
        <h1 className="text-xl font-bold text-indigo-600 mb-8 flex items-center gap-2">
          <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center text-white">IM</div>
          Influencer CRM
        </h1>

        <div className="space-y-6">
          <div>
            <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2 block">
              Quick Search
            </label>
            <div className="relative">
              <Search className="absolute left-3 top-2.5 h-4 w-4 text-gray-400" />
              <input
                type="text"
                placeholder="Name or Email..."
                className="w-full pl-10 pr-4 py-2 bg-gray-50 border border-gray-200 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none text-sm"
                value={filters.search}
                onChange={(e) => setFilters(prev => ({ ...prev, search: e.target.value }))}
              />
            </div>
          </div>

          <div>
            <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2 block flex items-center gap-2">
              <User className="h-4 w-4" /> Team Managers
            </label>
            <div className="space-y-1">
              {availableManagers.map(m => (
                <label key={m} className="flex items-center gap-2 text-sm text-gray-600 hover:text-indigo-600 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={filters.managers.includes(m)}
                    onChange={() => toggleArrayFilter('managers', m)}
                    className="rounded border-gray-300 text-indigo-600 focus:ring-indigo-500"
                  />
                  {m || 'Unassigned'}
                </label>
              ))}
            </div>
          </div>

          <div>
            <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2 block flex items-center gap-2">
              <Globe className="h-4 w-4" /> Country
            </label>
            <div className="space-y-1 max-h-32 overflow-y-auto pr-2 custom-scrollbar">
              {COUNTRIES.map(country => (
                <label key={country} className="flex items-center gap-2 text-sm text-gray-600 hover:text-indigo-600 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={filters.country.includes(country)}
                    onChange={() => toggleArrayFilter('country', country)}
                    className="rounded border-gray-300 text-indigo-600 focus:ring-indigo-500"
                  />
                  {country}
                </label>
              ))}
            </div>
          </div>

          <div>
            <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2 block flex items-center gap-2">
              <Tag className="h-4 w-4" /> Pipeline
            </label>
            <div className="space-y-1">
              {Object.values(CollaborationStatus).map(status => (
                <label key={status} className="flex items-center gap-2 text-sm text-gray-600 hover:text-indigo-600 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={filters.status.includes(status)}
                    onChange={() => toggleArrayFilter('status', status)}
                    className="rounded border-gray-300 text-indigo-600 focus:ring-indigo-500"
                  />
                  <span className="truncate">{status}</span>
                </label>
              ))}
            </div>
          </div>

          <div className="pt-6 border-t border-gray-100">
            <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3 block">Data Management</label>
            <div className="grid grid-cols-2 gap-2">
              <button 
                onClick={onExport}
                className="flex items-center justify-center gap-2 py-2 px-3 bg-gray-50 hover:bg-gray-100 text-gray-700 rounded-lg text-xs font-bold transition-colors"
              >
                <Download className="h-3 w-3" /> Export
              </button>
              <button 
                onClick={() => fileInputRef.current?.click()}
                className="flex items-center justify-center gap-2 py-2 px-3 bg-gray-50 hover:bg-gray-100 text-gray-700 rounded-lg text-xs font-bold transition-colors"
              >
                <Upload className="h-3 w-3" /> Import
              </button>
            </div>
            <input 
              type="file" 
              ref={fileInputRef} 
              className="hidden" 
              accept=".json" 
              onChange={handleFileChange} 
            />
          </div>
        </div>
      </div>
    </div>
  );
};

export default Sidebar;

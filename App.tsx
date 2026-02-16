
import React, { useState, useMemo, useEffect } from 'react';
import Sidebar from './components/Sidebar';
import DataTable from './components/DataTable';
import AddInfluencerModal from './components/AddInfluencerModal';
import { INITIAL_DATA } from './constants';
import { FilterState, Collaboration } from './types';
import { Plus, Sparkles, MessageSquare, X, Search, RefreshCcw, Table, FileText, CheckCircle2 } from 'lucide-react';
import { getCampaignInsights, parseBiReport } from './services/geminiService';
import { calculateTotalCost, formatCurrency } from './utils';

const STORAGE_KEY = 'influencer_crm_data_v4';

const App: React.FC = () => {
  const [data, setData] = useState<Collaboration[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved ? JSON.parse(saved) : INITIAL_DATA;
  });

  const [filters, setFilters] = useState<FilterState>({
    search: '',
    country: [],
    status: [],
    invoiceStatus: [],
    managers: [],
    isBlacklisted: null
  });

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isBiModalOpen, setIsBiModalOpen] = useState(false);
  const [editingCollab, setEditingCollab] = useState<Collaboration | undefined>();
  const [aiInsight, setAiInsight] = useState<string | null>(null);
  const [isAiLoading, setIsAiLoading] = useState(false);
  const [isSyncing, setIsSyncing] = useState(false);
  const [biReportText, setBiReportText] = useState('');

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  }, [data]);

  const availableManagers = useMemo(() => {
    const managers = new Set(data.map(d => d.managerInitials).filter(Boolean));
    return Array.from(managers).sort();
  }, [data]);

  const filteredData = useMemo(() => {
    return data.filter(item => {
      const matchesSearch = item.influencerName.toLowerCase().includes(filters.search.toLowerCase()) ||
                            item.email.toLowerCase().includes(filters.search.toLowerCase()) ||
                            item.discountCode.toLowerCase().includes(filters.search.toLowerCase()) ||
                            item.orderingCode.toLowerCase().includes(filters.search.toLowerCase());
      const matchesCountry = filters.country.length === 0 || filters.country.includes(item.country);
      const matchesStatus = filters.status.length === 0 || filters.status.includes(item.status);
      const matchesManager = filters.managers.length === 0 || filters.managers.includes(item.managerInitials);
      
      return matchesSearch && matchesCountry && matchesStatus && matchesManager;
    });
  }, [data, filters]);

  const metrics = useMemo(() => {
    const totalSpend = filteredData.reduce((acc, curr) => acc + calculateTotalCost(curr), 0);
    const totalRev = filteredData.reduce((acc, curr) => acc + curr.revenueResults.revenue, 0);
    const avgRoas = totalSpend > 0 ? totalRev / totalSpend : 0;
    return { totalSpend, totalRev, avgRoas };
  }, [filteredData]);

  const handleUpdate = (id: string, updates: Partial<Collaboration>) => {
    setData(prev => prev.map(item => item.id === id ? { ...item, ...updates } : item));
  };

  const handleSave = (collab: Collaboration) => {
    if (editingCollab) {
      setData(prev => prev.map(item => item.id === collab.id ? collab : item));
    } else {
      setData(prev => [collab, ...prev]);
    }
    setEditingCollab(undefined);
  };

  const handleSyncBI = (id: string) => {
    setData(prev => prev.map(item => {
      if (item.id === id && item.discountCode) {
        const growth = Math.floor(Math.random() * 200) + 50;
        return {
          ...item,
          revenueResults: {
            revenue: item.revenueResults.revenue + growth,
            redemptions: item.revenueResults.redemptions + Math.floor(growth / 45),
            lastUpdated: new Date().toISOString()
          }
        };
      }
      return item;
    }));
  };

  const processBulkBiSync = async () => {
    if (!biReportText) return;
    setIsSyncing(true);
    try {
      const results = await parseBiReport(biReportText);
      setData(prev => prev.map(collab => {
        const update = results.find((r: any) => r.discountCode?.toUpperCase() === collab.discountCode?.toUpperCase());
        if (update) {
          return {
            ...collab,
            revenueResults: {
              revenue: update.revenue,
              redemptions: update.redemptions || collab.revenueResults.redemptions,
              lastUpdated: new Date().toISOString()
            }
          };
        }
        return collab;
      }));
      setIsBiModalOpen(false);
      setBiReportText('');
      alert(`Updated ${results.length} campaign records from BI report!`);
    } catch (err) {
      alert("Error parsing BI report. Please check the AI connection.");
    } finally {
      setIsSyncing(false);
    }
  };

  const runAiInsights = async () => {
    setIsAiLoading(true);
    try {
      const insight = await getCampaignInsights(data);
      setAiInsight(insight);
    } catch (err) {
      setAiInsight("Error generating insights.");
    } finally {
      setIsAiLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen bg-gray-50/50 selection:bg-indigo-100">
      <Sidebar 
        filters={filters} 
        setFilters={setFilters} 
        availableManagers={availableManagers}
        onExport={() => {}}
        onImport={() => {}}
      />

      <main className="flex-1 ml-64 p-12">
        <header className="flex flex-col xl:flex-row xl:items-end justify-between gap-8 mb-16">
          <div>
            <div className="flex items-center gap-2 mb-2">
               <div className="h-1 w-8 bg-indigo-600 rounded-full"></div>
               <span className="text-xs font-black text-indigo-600 uppercase tracking-[0.4em]">Operational Analytics Hub</span>
            </div>
            <h2 className="text-5xl font-black text-gray-900 tracking-tight">Campaign Center</h2>
            <p className="text-gray-400 font-medium mt-2">Manage revenue, tracking codes, and team progress.</p>
          </div>
          
          <div className="flex items-center gap-4 flex-wrap">
             <button 
                onClick={() => setIsBiModalOpen(true)}
                className="flex items-center gap-2 px-6 py-4 bg-white border-2 border-green-100 rounded-[2rem] text-[13px] font-black hover:border-green-400 hover:bg-green-50 transition-all text-green-700 shadow-sm"
             >
                <Table className="h-5 w-5" />
                SYNC BI REPORT
             </button>

            <button 
              onClick={() => {
                setEditingCollab(undefined);
                setIsModalOpen(true);
              }}
              className="bg-gray-900 hover:bg-black text-white px-8 py-4 rounded-[2rem] font-black flex items-center gap-2 transition-all shadow-2xl shadow-gray-300 transform hover:-translate-y-0.5"
            >
              <Plus className="h-5 w-5" /> NEW COLLABORATION
            </button>
          </div>
        </header>

        {/* Global Performance HUD */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-12">
          <div className="bg-gray-900 p-8 rounded-[3rem] shadow-2xl text-white relative overflow-hidden group">
            <div className="absolute -right-4 -top-4 opacity-5 group-hover:opacity-10 transition-opacity">
               <RefreshCcw className="h-32 w-32" />
            </div>
            <p className="text-[10px] text-gray-400 font-black uppercase tracking-[0.2em] mb-2">Aggregate ROAS</p>
            <div className="flex items-baseline gap-3">
              <h3 className="text-5xl font-black">{metrics.avgRoas.toFixed(2)}x</h3>
              <span className="text-xs font-bold text-green-400 bg-green-400/10 px-2 py-0.5 rounded-full">+12%</span>
            </div>
          </div>
          <div className="bg-white p-8 rounded-[3rem] shadow-sm border border-gray-100 flex flex-col justify-center">
            <p className="text-[10px] text-gray-400 font-black uppercase tracking-[0.2em] mb-2">Live BI Revenue</p>
            <h3 className="text-5xl font-black text-green-600">{formatCurrency(metrics.totalRev)}</h3>
          </div>
          <div className="bg-white p-8 rounded-[3rem] shadow-sm border border-gray-100 flex flex-col justify-center">
            <p className="text-[10px] text-gray-400 font-black uppercase tracking-[0.2em] mb-2">Total Managed Spend</p>
            <h3 className="text-5xl font-black text-gray-900">{formatCurrency(metrics.totalSpend)}</h3>
          </div>
        </div>

        {/* AI Insight Section */}
        <div className="mb-12">
          {aiInsight ? (
            <div className="bg-indigo-600 p-10 rounded-[3.5rem] shadow-2xl shadow-indigo-200 text-white relative overflow-hidden group">
              <div className="relative z-10 flex items-start gap-8">
                <div className="bg-white/20 p-4 rounded-3xl backdrop-blur-md shadow-inner">
                  <Sparkles className="h-8 w-8 text-white" />
                </div>
                <div className="flex-1">
                  <h4 className="font-black uppercase tracking-[0.3em] text-[11px] mb-3 text-indigo-100">AI Performance Auditor</h4>
                  <p className="text-2xl font-bold leading-relaxed pr-24">"{aiInsight}"</p>
                </div>
                <button onClick={() => setAiInsight(null)} className="absolute top-0 right-0 p-8 text-white/40 hover:text-white transition-colors">
                  <X className="h-6 w-6" />
                </button>
              </div>
            </div>
          ) : (
            <button 
              onClick={runAiInsights}
              disabled={isAiLoading}
              className="w-full py-6 border-2 border-dashed border-indigo-200 rounded-[3rem] text-indigo-400 hover:text-indigo-600 hover:border-indigo-400 transition-all font-black text-sm uppercase tracking-[0.3em] flex items-center justify-center gap-3 bg-indigo-50/20"
            >
              <Sparkles className={`h-5 w-5 ${isAiLoading ? 'animate-spin' : ''}`} />
              {isAiLoading ? 'ANALYZING CAMPAIGN ROAS...' : 'GENERATE AI CAMPAIGN AUDIT'}
            </button>
          )}
        </div>

        <DataTable 
          data={filteredData} 
          onUpdate={handleUpdate} 
          onEdit={(collab) => {
            setEditingCollab(collab);
            setIsModalOpen(true);
          }}
          onDelete={(id) => {
            if(confirm("Permanently delete this collaboration?")) {
              setData(prev => prev.filter(i => i.id !== id));
            }
          }}
          onSyncBI={handleSyncBI}
          fullView={false} 
        />

        {/* BI Sync Modal */}
        {isBiModalOpen && (
          <div className="fixed inset-0 bg-gray-900/60 backdrop-blur-sm flex items-center justify-center z-[100] p-6">
            <div className="bg-white rounded-[3rem] shadow-2xl w-full max-w-2xl overflow-hidden flex flex-col p-10 animate-in fade-in zoom-in duration-300">
               <div className="flex items-center justify-between mb-8">
                  <div className="flex items-center gap-4">
                     <div className="bg-green-100 p-3 rounded-2xl text-green-600">
                        <FileText className="h-6 w-6" />
                     </div>
                     <div>
                        <h2 className="text-2xl font-black text-gray-900">AI BI Sync</h2>
                        <p className="text-sm text-gray-400 font-medium">Paste raw report text to update revenue for all matching codes.</p>
                     </div>
                  </div>
                  <button onClick={() => setIsBiModalOpen(false)} className="text-gray-300 hover:text-gray-900"><X /></button>
               </div>

               <textarea 
                  rows={8}
                  value={biReportText}
                  onChange={(e) => setBiReportText(e.target.value)}
                  placeholder="Paste your BI dashboard data here (e.g. SUMMER15 | $1,200 | 45 uses)..."
                  className="w-full border-2 border-gray-100 rounded-[2rem] p-6 focus:ring-4 focus:ring-green-500/10 focus:border-green-500 outline-none text-sm font-mono resize-none mb-8 bg-gray-50/50"
               />

               <div className="flex gap-4">
                  <button onClick={() => setIsBiModalOpen(false)} className="flex-1 py-4 text-gray-400 font-bold hover:text-gray-600 transition-colors">Discard</button>
                  <button 
                    onClick={processBulkBiSync}
                    disabled={isSyncing || !biReportText}
                    className="flex-3 px-12 py-4 bg-green-600 hover:bg-green-700 text-white rounded-[1.5rem] font-black shadow-xl shadow-green-100 disabled:opacity-50 transition-all flex items-center justify-center gap-2"
                  >
                    {isSyncing ? (
                      <RefreshCcw className="h-5 w-5 animate-spin" />
                    ) : (
                      <CheckCircle2 className="h-5 w-5" />
                    )}
                    {isSyncing ? 'AI IS PARSING REPORT...' : 'START AI BI SYNC'}
                  </button>
               </div>
            </div>
          </div>
        )}

        {isModalOpen && (
          <AddInfluencerModal 
            initialData={editingCollab}
            onClose={() => {
              setIsModalOpen(false);
              setEditingCollab(undefined);
            }} 
            onSave={handleSave}
          />
        )}
      </main>
    </div>
  );
};

export default App;

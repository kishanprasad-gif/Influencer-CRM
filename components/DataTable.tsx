
import React from 'react';
import { 
  Collaboration, 
  CollaborationStatus, 
  InvoiceStatus 
} from '../types';
import { 
  calculateEngagementRate, 
  calculateROAS, 
  formatCurrency, 
  formatPercentage,
  calculateTotalCost
} from '../utils';
import { ExternalLink, History, Ban, Edit3, Trash2, Package, Hash, Play, Link as LinkIcon, RefreshCw, Clock } from 'lucide-react';

interface DataTableProps {
  data: Collaboration[];
  onUpdate: (id: string, updates: Partial<Collaboration>) => void;
  onEdit: (collab: Collaboration) => void;
  onDelete: (id: string) => void;
  onSyncBI: (id: string) => void;
  fullView: boolean;
}

const DataTable: React.FC<DataTableProps> = ({ data, onUpdate, onEdit, onDelete, onSyncBI, fullView }) => {
  const emailCounts = data.reduce((acc, curr) => {
    acc[curr.email] = (acc[curr.email] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  return (
    <div className="bg-white rounded-3xl shadow-sm border border-gray-200 overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse min-w-[1400px]">
          <thead>
            <tr className="bg-gray-50 border-b border-gray-200">
              <th className="px-6 py-4 text-[10px] font-black text-gray-400 uppercase tracking-widest">Influencer / Post Details</th>
              <th className="px-6 py-4 text-[10px] font-black text-gray-400 uppercase tracking-widest">Ordering Code</th>
              <th className="px-6 py-4 text-[10px] font-black text-gray-400 uppercase tracking-widest">Discount Code</th>
              <th className="px-6 py-4 text-[10px] font-black text-gray-400 uppercase tracking-widest">Status</th>
              <th className="px-6 py-4 text-[10px] font-black text-gray-400 uppercase tracking-widest">Spend</th>
              <th className="px-6 py-4 text-[10px] font-black text-gray-400 uppercase tracking-widest">Engagement</th>
              <th className="px-6 py-4 text-[10px] font-black text-gray-400 uppercase tracking-widest">BI Revenue</th>
              <th className="px-6 py-4 text-[10px] font-black text-gray-400 uppercase tracking-widest">ROAS</th>
              <th className="px-6 py-4 text-[10px] font-black text-gray-400 uppercase tracking-widest text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {data.map((collab) => {
              const isRepeat = emailCounts[collab.email] > 1;
              const er = calculateEngagementRate(collab);
              const roas = calculateROAS(collab);
              const totalCost = calculateTotalCost(collab);

              return (
                <tr 
                  key={collab.id} 
                  className={`group hover:bg-indigo-50/30 transition-colors ${isRepeat ? 'bg-indigo-50/10' : ''}`}
                >
                  <td className="px-6 py-5">
                    <div className="flex flex-col">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="text-sm font-black text-gray-900">{collab.influencerName}</span>
                        {/* Fixed: Wrapped Lucide icons in a span to provide a native tooltip via the title attribute */}
                        {isRepeat && <span title="Returning Partner"><History className="h-3 w-3 text-indigo-500" /></span>}
                        {collab.isBlacklisted && <span title="Blacklisted"><Ban className="h-3 w-3 text-red-500" /></span>}
                        <span className={`text-[9px] px-2 py-0.5 rounded-full font-black tracking-tighter uppercase ${
                          collab.postType === 'Reel' ? 'bg-purple-100 text-purple-700' : 
                          collab.postType === 'Story' ? 'bg-pink-100 text-pink-700' : 'bg-blue-100 text-blue-700'
                        }`}>
                          {collab.postType}
                        </span>
                      </div>
                      <div className="flex items-center gap-3">
                        <a href={collab.profileLink} target="_blank" className="text-[10px] text-gray-400 hover:text-indigo-600 flex items-center gap-1 font-medium transition-colors">
                          Profile <ExternalLink className="h-2 w-2"/>
                        </a>
                        {collab.postLink && (
                          <a href={collab.postLink} target="_blank" className="text-[10px] text-indigo-600 font-black flex items-center gap-1 hover:underline">
                            View Post <LinkIcon className="h-2 w-2"/>
                          </a>
                        )}
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-5">
                    <button 
                      onClick={() => {
                        navigator.clipboard.writeText(collab.orderingCode);
                        alert(`Copied Ordering Code: ${collab.orderingCode}`);
                      }}
                      className="flex items-center gap-1.5 text-[11px] text-gray-600 hover:text-indigo-600 font-mono bg-white border border-gray-100 px-2 py-1 rounded shadow-sm hover:shadow transition-all group/code"
                      title="Copy to Clipboard"
                    >
                      <Package className="h-3 w-3 text-gray-300 group-hover/code:text-indigo-500" />
                      {collab.orderingCode || 'N/A'}
                    </button>
                  </td>
                  <td className="px-6 py-5">
                    <div className="flex items-center gap-2">
                      <Hash className="h-3 w-3 text-indigo-200" />
                      <span className="text-xs font-black text-gray-700 tracking-tighter bg-gray-50 px-2 py-1 rounded">{collab.discountCode || 'NONE'}</span>
                    </div>
                  </td>
                  <td className="px-6 py-5">
                    <div className="flex flex-col gap-1">
                      <select 
                        value={collab.status}
                        onChange={(e) => onUpdate(collab.id, { 
                          status: e.target.value as CollaborationStatus,
                          statusDate: new Date().toISOString()
                        })}
                        className="text-[11px] border-none bg-transparent font-bold focus:ring-0 cursor-pointer p-0 text-gray-700"
                      >
                        {Object.values(CollaborationStatus).map(s => (
                          <option key={s} value={s}>{s}</option>
                        ))}
                      </select>
                      <span className="text-[9px] text-gray-400 font-medium uppercase tracking-tighter">Updated: {new Date(collab.statusDate).toLocaleDateString()}</span>
                    </div>
                  </td>
                  <td className="px-6 py-5">
                     <div className="flex flex-col">
                        <span className="text-sm font-black text-gray-900">{formatCurrency(totalCost)}</span>
                        <span className="text-[9px] text-gray-400">Cash: {formatCurrency(collab.costs.additionalPayment)}</span>
                     </div>
                  </td>
                  <td className="px-6 py-5">
                    <div className="flex flex-col">
                       <span className={`px-2 py-0.5 rounded-full text-[10px] font-black w-fit mb-1 ${er > 0.05 ? 'bg-green-100 text-green-700' : er > 0.02 ? 'bg-yellow-100 text-yellow-700' : 'bg-red-100 text-red-700'}`}>
                        {formatPercentage(er)}
                      </span>
                      <span className="text-[9px] text-gray-400 font-bold uppercase">{collab.social.reelViews.toLocaleString()} Views</span>
                    </div>
                  </td>
                  <td className="px-6 py-5">
                    <div className="flex items-center gap-2 group/bi">
                      <div className="flex flex-col">
                        <span className="text-sm text-green-600 font-black leading-none">{formatCurrency(collab.revenueResults.revenue)}</span>
                        <span className="text-[9px] text-gray-400 font-medium mt-1 uppercase tracking-tighter flex items-center gap-1">
                          {collab.revenueResults.redemptions} Uses 
                          {collab.revenueResults.lastUpdated && (
                            <>
                              <Clock className="h-2 w-2 ml-1" />
                              Synced {new Date(collab.revenueResults.lastUpdated).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                            </>
                          )}
                        </span>
                      </div>
                      <button 
                        onClick={() => onSyncBI(collab.id)}
                        className="opacity-0 group-hover/bi:opacity-100 transition-opacity p-1.5 bg-green-50 text-green-600 rounded-full hover:bg-green-100"
                        title="Quick Refresh BI Data"
                      >
                        <RefreshCw className="h-3 w-3" />
                      </button>
                    </div>
                  </td>
                  <td className="px-6 py-5">
                    <span className={`text-sm font-black px-2 py-1 rounded-lg ${roas >= 4 ? 'bg-green-600 text-white' : roas >= 2 ? 'bg-blue-600 text-white' : 'bg-gray-100 text-gray-400'}`}>
                      {roas.toFixed(2)}x
                    </span>
                  </td>
                  <td className="px-6 py-5 text-right">
                    <div className="flex items-center justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button onClick={() => onEdit(collab)} className="p-2 text-gray-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-xl transition-all shadow-sm bg-white">
                        <Edit3 className="h-4 w-4" />
                      </button>
                      <button onClick={() => onDelete(collab.id)} className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-xl transition-all shadow-sm bg-white">
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default DataTable;

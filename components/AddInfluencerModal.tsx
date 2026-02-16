
import React, { useState, useEffect } from 'react';
/* Added Plus to the imported icons from lucide-react */
import { X, CheckCircle2, Sparkles, Link as LinkIcon, Wand2, Package, Hash, Plus } from 'lucide-react';
import { Collaboration, CollaborationStatus, InvoiceStatus, PostType } from '../types';
import { COUNTRIES } from '../constants';
import { generateOutreachEmail, analyzeSocialPost } from '../services/geminiService';

interface AddInfluencerModalProps {
  initialData?: Collaboration;
  onClose: () => void;
  onSave: (collab: Collaboration) => void;
}

const AddInfluencerModal: React.FC<AddInfluencerModalProps> = ({ initialData, onClose, onSave }) => {
  const [formData, setFormData] = useState({
    country: 'USA',
    managerInitials: '',
    influencerName: '',
    profileLink: '',
    email: '',
    followers: 0,
    orderingCode: '',
    voucher: 0,
    additionalPayment: 0,
    discountCode: '',
    notes: '',
    revenue: 0,
    likes: 0,
    comments: 0,
    reelViews: 0,
    isBlacklisted: false,
    postLink: '',
    postType: 'Reel' as PostType
  });

  const [isAiDrafting, setIsAiDrafting] = useState(false);
  const [isScanning, setIsScanning] = useState(false);

  useEffect(() => {
    if (initialData) {
      setFormData({
        country: initialData.country,
        managerInitials: initialData.managerInitials,
        influencerName: initialData.influencerName,
        profileLink: initialData.profileLink,
        email: initialData.email,
        followers: initialData.followers,
        orderingCode: initialData.orderingCode,
        voucher: initialData.costs.voucher,
        additionalPayment: initialData.costs.additionalPayment,
        discountCode: initialData.discountCode,
        notes: initialData.notes,
        revenue: initialData.revenueResults.revenue,
        likes: initialData.social.likes,
        comments: initialData.social.comments,
        reelViews: initialData.social.reelViews,
        isBlacklisted: initialData.isBlacklisted,
        postLink: initialData.postLink,
        postType: initialData.postType
      });
    }
  }, [initialData]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const collab: Collaboration = {
      id: initialData?.id || Math.random().toString(36).substr(2, 9),
      ...formData,
      status: initialData?.status || CollaborationStatus.AGREED,
      statusDate: initialData?.statusDate || new Date().toISOString(),
      invoiceStatus: initialData?.invoiceStatus || InvoiceStatus.NOT_NEEDED,
      invoiceDate: initialData?.invoiceDate || new Date().toISOString(),
      costs: {
        voucher: Number(formData.voucher),
        additionalPayment: Number(formData.additionalPayment),
      },
      social: {
        likes: Number(formData.likes),
        comments: Number(formData.comments),
        reelViews: Number(formData.reelViews),
      },
      revenueResults: {
        revenue: Number(formData.revenue),
        redemptions: Math.floor(Number(formData.revenue) / 45),
        lastUpdated: initialData?.revenueResults.lastUpdated
      },
    };
    onSave(collab);
    onClose();
  };

  const handleSmartScan = async () => {
    if (!formData.notes && !formData.postLink) {
        alert("Please paste the post description or text into 'Notes' for the AI to analyze and extract metrics!");
        return;
    }
    setIsScanning(true);
    try {
      const data = await analyzeSocialPost(formData.notes);
      setFormData(prev => ({
        ...prev,
        likes: data.likes || prev.likes,
        comments: data.comments || prev.comments,
        reelViews: data.views || prev.reelViews
      }));
    } catch (err) {
      alert("AI Scan failed. Please enter metrics manually.");
    } finally {
      setIsScanning(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-gray-900/80 backdrop-blur-md flex items-center justify-center z-[100] p-4">
      <div className="bg-white rounded-[3.5rem] shadow-2xl w-full max-w-5xl overflow-hidden flex flex-col max-h-[92vh] animate-in slide-in-from-bottom-8 duration-500">
        <div className="p-10 flex items-center justify-between border-b border-gray-100">
          <div className="flex items-center gap-6">
             <div className="w-16 h-16 bg-gray-900 rounded-[1.5rem] flex items-center justify-center text-white">
                <Plus className="h-8 w-8" />
             </div>
             <div>
                <h2 className="text-3xl font-black text-gray-900">{initialData ? 'Update Record' : 'New Collaboration'}</h2>
                <p className="text-gray-400 font-medium">Tracking via Code: <span className="text-indigo-600 font-black">{formData.discountCode || 'Pending Assignment'}</span></p>
             </div>
          </div>
          <button onClick={onClose} className="p-3 bg-gray-50 text-gray-400 hover:text-gray-900 hover:bg-gray-100 rounded-2xl transition-all">
            <X className="h-6 w-6" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-10 overflow-y-auto space-y-10 custom-scrollbar">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
             {/* Left Column: Identifiers */}
             <div className="space-y-8">
                <section className="bg-gray-50/50 p-8 rounded-[2rem] border border-gray-100 space-y-6">
                   <h3 className="text-[11px] font-black text-indigo-600 uppercase tracking-[0.3em]">Critical Tracking</h3>
                   <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div className="space-y-2">
                        <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest flex items-center gap-1"><Hash className="h-3 w-3"/> Discount Code (BI)</label>
                        <input required type="text" placeholder="e.g. VIP20" value={formData.discountCode} onChange={e => setFormData({...formData, discountCode: e.target.value.toUpperCase()})} className="w-full border-none bg-white rounded-2xl p-4 shadow-sm text-sm font-black focus:ring-4 focus:ring-indigo-500/10 transition-all outline-none" />
                      </div>
                      <div className="space-y-2">
                        <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest flex items-center gap-1"><Package className="h-3 w-3"/> Ordering Code</label>
                        <input required type="text" placeholder="Order Reference" value={formData.orderingCode} onChange={e => setFormData({...formData, orderingCode: e.target.value})} className="w-full border-none bg-white rounded-2xl p-4 shadow-sm text-sm font-mono focus:ring-4 focus:ring-indigo-500/10 transition-all outline-none" />
                      </div>
                   </div>
                   <div className="grid grid-cols-2 gap-6 pt-2">
                      <div className="space-y-2">
                        <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Target Country</label>
                        <select value={formData.country} onChange={e => setFormData({...formData, country: e.target.value})} className="w-full border-none bg-white rounded-2xl p-4 shadow-sm text-sm font-bold focus:ring-4 focus:ring-indigo-500/10 outline-none">
                           {COUNTRIES.map(c => <option key={c} value={c}>{c}</option>)}
                        </select>
                      </div>
                      <div className="space-y-2">
                        <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Team Manager</label>
                        <input required type="text" placeholder="Initials" value={formData.managerInitials} onChange={e => setFormData({...formData, managerInitials: e.target.value.toUpperCase()})} className="w-full border-none bg-white rounded-2xl p-4 shadow-sm text-sm font-bold focus:ring-4 focus:ring-indigo-500/10 outline-none" />
                      </div>
                   </div>
                </section>

                <section className="space-y-6">
                   <h3 className="text-[11px] font-black text-indigo-600 uppercase tracking-[0.3em]">Partner Info</h3>
                   <div className="space-y-4">
                      <input required type="text" placeholder="Influencer Display Name" value={formData.influencerName} onChange={e => setFormData({...formData, influencerName: e.target.value})} className="w-full border-b-2 border-gray-100 p-4 text-xl font-bold focus:border-indigo-600 transition-colors outline-none bg-transparent" />
                      <input required type="email" placeholder="Contact Email Address" value={formData.email} onChange={e => setFormData({...formData, email: e.target.value})} className="w-full border-b-2 border-gray-100 p-4 text-sm font-medium focus:border-indigo-600 transition-colors outline-none bg-transparent" />
                      <div className="relative">
                        <LinkIcon className="absolute left-4 top-4 h-4 w-4 text-gray-300" />
                        <input required type="url" placeholder="Social Profile Link" value={formData.profileLink} onChange={e => setFormData({...formData, profileLink: e.target.value})} className="w-full pl-12 border-b-2 border-gray-100 p-4 text-sm font-medium focus:border-indigo-600 transition-colors outline-none bg-transparent" />
                      </div>
                   </div>
                </section>
             </div>

             {/* Right Column: Results */}
             <div className="space-y-8">
                <section className="bg-green-50/50 p-8 rounded-[2rem] border border-green-100 space-y-6">
                   <h3 className="text-[11px] font-black text-green-600 uppercase tracking-[0.3em]">Campaign Results (BI Sync Override)</h3>
                   <div className="grid grid-cols-2 gap-6">
                      <div className="space-y-2">
                         <label className="text-[10px] font-black text-gray-400 uppercase">Current Revenue ($)</label>
                         <input type="number" value={formData.revenue} onChange={e => setFormData({...formData, revenue: Number(e.target.value)})} className="w-full border-none bg-white rounded-2xl p-4 shadow-sm text-2xl font-black text-green-600 focus:ring-4 focus:ring-green-500/10 transition-all outline-none" />
                      </div>
                      <div className="space-y-2">
                         <label className="text-[10px] font-black text-gray-400 uppercase">Follower Count</label>
                         <input type="number" value={formData.followers} onChange={e => setFormData({...formData, followers: Number(e.target.value)})} className="w-full border-none bg-white rounded-2xl p-4 shadow-sm text-xl font-bold focus:ring-4 focus:ring-indigo-500/10 outline-none" />
                      </div>
                   </div>
                </section>

                <section className="space-y-6">
                   <div className="flex items-center justify-between">
                      <h3 className="text-[11px] font-black text-indigo-600 uppercase tracking-[0.3em]">Content & Social Data</h3>
                      <button type="button" onClick={handleSmartScan} disabled={isScanning} className="flex items-center gap-2 text-[10px] font-black text-white bg-indigo-600 px-4 py-2 rounded-full hover:bg-indigo-700 transition-all shadow-lg shadow-indigo-100 disabled:opacity-50">
                        <Wand2 className={`h-3 w-3 ${isScanning ? 'animate-spin' : ''}`} />
                        {isScanning ? 'SCANNING NOTES...' : 'AI SCAN FROM NOTES'}
                      </button>
                   </div>
                   <div className="grid grid-cols-3 gap-6">
                      <div className="space-y-1">
                        <label className="text-[9px] font-black text-gray-400 uppercase">Likes</label>
                        <input type="number" value={formData.likes} onChange={e => setFormData({...formData, likes: Number(e.target.value)})} className="w-full border-b border-gray-100 p-2 text-sm font-bold focus:border-indigo-600 outline-none" />
                      </div>
                      <div className="space-y-1">
                        <label className="text-[9px] font-black text-gray-400 uppercase">Comments</label>
                        <input type="number" value={formData.comments} onChange={e => setFormData({...formData, comments: Number(e.target.value)})} className="w-full border-b border-gray-100 p-2 text-sm font-bold focus:border-indigo-600 outline-none" />
                      </div>
                      <div className="space-y-1">
                        <label className="text-[9px] font-black text-gray-400 uppercase">Reel Views</label>
                        <input type="number" value={formData.reelViews} onChange={e => setFormData({...formData, reelViews: Number(e.target.value)})} className="w-full border-b border-gray-100 p-2 text-sm font-bold focus:border-indigo-600 outline-none" />
                      </div>
                   </div>
                   <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <select value={formData.postType} onChange={e => setFormData({...formData, postType: e.target.value as PostType})} className="w-full border-none bg-gray-50 rounded-2xl p-4 text-sm font-bold focus:ring-2 focus:ring-indigo-500 outline-none">
                        <option value="Reel">Instagram Reel</option>
                        <option value="Post">Static Post</option>
                        <option value="Carousel">Carousel</option>
                        <option value="Story">Instagram Story</option>
                        <option value="Video">YouTube/Video</option>
                      </select>
                      <input type="url" placeholder="Direct Link to Post" value={formData.postLink} onChange={e => setFormData({...formData, postLink: e.target.value})} className="w-full border-none bg-gray-50 rounded-2xl p-4 text-sm font-medium focus:ring-2 focus:ring-indigo-500 outline-none" />
                   </div>
                </section>
             </div>
          </div>

          <section className="space-y-4">
            <div className="flex items-center justify-between">
               <label className="text-[11px] font-black text-gray-400 uppercase tracking-widest">Internal Campaign Notes & BI Raw Text</label>
               <span className="text-[10px] text-gray-400 italic font-medium">Tip: Paste social captions here for AI Metric Extraction</span>
            </div>
            <textarea rows={6} value={formData.notes} onChange={e => setFormData({...formData, notes: e.target.value})} className="w-full border-none bg-gray-50 rounded-[2rem] p-8 focus:ring-4 focus:ring-indigo-500/10 outline-none text-sm font-medium resize-none leading-relaxed" placeholder="Describe the collaboration context or paste the influencer's post text here..." />
          </section>

          <div className="pt-10 flex justify-end gap-6 border-t border-gray-100">
            <button type="button" onClick={onClose} className="px-10 py-4 text-gray-400 font-black uppercase tracking-widest text-[11px] hover:text-gray-900 transition-colors">Cancel</button>
            <button type="submit" className="px-12 py-4 bg-gray-900 text-white rounded-[1.5rem] font-black shadow-2xl shadow-gray-200 hover:bg-black transition-all transform hover:-translate-y-0.5">
              Confirm Record Update
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AddInfluencerModal;

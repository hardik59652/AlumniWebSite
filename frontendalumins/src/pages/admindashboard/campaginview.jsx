import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import axios from "axios";
import { 
  ArrowLeft, Target, CalendarDays, Wallet, 
  AlignLeft, CheckCircle, Clock, Edit, AlertCircle 
} from "lucide-react";

const CampaignDetailsAdmin = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [campaign, setCampaign] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchCampaignDetail = async () => {
      try {
        const res = await axios.get(`http://localhost:8000/api/v1/campaign/admin/${id}`, {
          withCredentials: true
        });
        if (res.data?.data) {
          setCampaign(res.data.data);
        }
      } catch (err) {
        console.error("Error fetching campaign details:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchCampaignDetail();
  }, [id]);

  if (loading) {
    return (
      <div className="min-h-screen bg-[#F4F7F9] flex flex-col items-center justify-center">
        <div className="w-6 h-6 border-2 border-slate-300 border-t-slate-800 rounded-full animate-spin"></div>
        <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mt-3">Loading Campaign</p>
      </div>
    );
  }

  if (!campaign) {
    return (
      <div className="min-h-screen bg-[#F4F7F9] flex items-center justify-center">
        <p className="text-xs font-bold text-slate-500 uppercase tracking-widest">Campaign record not found</p>
      </div>
    );
  }

  const progress = campaign.targetAmount > 0 
    ? Math.min(Math.round((campaign.currentAmount / campaign.targetAmount) * 100), 100) 
    : 0;

  return (
    <div className="min-h-screen bg-[#F4F7F9] font-sans text-slate-800 pb-20 selection:bg-blue-100">
      
      {/* Formal Header */}
      <header className="bg-white border-b border-slate-200 py-5 px-6 lg:px-12 sticky top-0 z-30 shadow-sm">
        <div className="max-w-[1440px] mx-auto flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <button 
              onClick={() => navigate(-1)}
              className="p-1.5 hover:bg-slate-100 rounded-sm text-slate-500 transition-colors shrink-0"
              title="Go Back"
            >
              <ArrowLeft size={20} />
            </button>
            <div className="h-8 w-px bg-slate-200 hidden sm:block"></div>
            <div>
              <h1 className="text-xl md:text-2xl font-black text-slate-900 tracking-tight leading-none">Campaign Overview</h1>
              <p className="text-[10px] md:text-[11px] font-bold text-slate-500 uppercase tracking-widest mt-1.5">Fundraising Administration</p>
            </div>
          </div>
          
          <button 
            onClick={() => navigate(`/edit-campaign/${campaign._id}`)}
            className="bg-white border border-slate-300 text-slate-700 px-5 py-2 rounded-sm text-[11px] font-black uppercase tracking-widest hover:bg-slate-50 transition-colors shadow-sm flex items-center gap-2 w-full sm:w-auto justify-center"
          >
            <Edit size={14} /> Edit Record
          </button>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="max-w-4xl mx-auto px-6 lg:px-8 mt-10">
        <article className="bg-white border border-slate-200 rounded-sm shadow-sm overflow-hidden flex flex-col">
          
          {/* Title & Status */}
          <div className="p-8 border-b border-slate-200 bg-slate-50">
            <div className="flex flex-col md:flex-row md:items-start justify-between gap-6 mb-6">
              <div>
                <h2 className="text-2xl md:text-3xl font-black text-slate-900 tracking-tight leading-tight mb-2">
                  {campaign.title}
                </h2>
                <p className="text-xs font-bold text-slate-500 flex items-center gap-1.5">
                  <Target size={14} /> Record ID: {campaign._id?.slice(-8)}
                </p>
              </div>
              
              <div className="shrink-0">
                {campaign.status === "active" || campaign.status === "Active" ? (
                  <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-sm bg-emerald-50 border border-emerald-200 text-[10px] font-black text-emerald-700 uppercase tracking-widest shadow-sm">
                    <CheckCircle size={12} /> Active
                  </span>
                ) : campaign.status === "completed" || campaign.status === "Completed" ? (
                  <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-sm bg-blue-50 border border-blue-200 text-[10px] font-black text-blue-700 uppercase tracking-widest shadow-sm">
                    <CheckCircle size={12} /> Completed
                  </span>
                ) : campaign.status === "expired" || campaign.status === "Expired" ? (
                  <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-sm bg-red-50 border border-red-200 text-[10px] font-black text-red-700 uppercase tracking-widest shadow-sm">
                    <AlertCircle size={12} /> Expired
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-sm bg-amber-50 border border-amber-200 text-[10px] font-black text-amber-700 uppercase tracking-widest shadow-sm">
                    <Clock size={12} /> Draft State
                  </span>
                )}
              </div>
            </div>

            {/* Financial Progress Tracker */}
            <div className="bg-white border border-slate-200 rounded-sm p-6 shadow-sm mb-6">
              <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-4 flex items-center gap-2">
                <Wallet size={14} className="text-blue-600" /> Financial Progress
              </h3>
              
              <div className="flex justify-between items-end mb-2">
                <div>
                  <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-0.5">Raised</p>
                  <p className="text-2xl font-black text-blue-700">₹{campaign.currentAmount?.toLocaleString()}</p>
                </div>
                <div className="text-right">
                  <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-0.5">Target</p>
                  <p className="text-lg font-bold text-slate-700">₹{campaign.targetAmount?.toLocaleString()}</p>
                </div>
              </div>
              
              <div className="w-full bg-slate-100 h-2.5 rounded-full overflow-hidden mt-2">
                <div 
                  className="bg-blue-600 h-full rounded-full transition-all duration-1000 ease-out" 
                  style={{ width: `${progress}%` }}
                ></div>
              </div>
              <p className="text-right text-[10px] font-bold text-slate-400 mt-1.5">{progress}% Funded</p>
            </div>

            {/* Date Metrics Pill Box */}
            <div className="flex flex-wrap items-center gap-3">
              <div className="flex items-center gap-2 bg-white border border-slate-200 px-3 py-1.5 rounded-sm text-xs font-bold text-slate-600 shadow-sm">
                <CalendarDays size={14} className="text-slate-400" />
                <span className="text-[10px] uppercase text-slate-400 mr-1 tracking-widest">Start:</span>
                {new Date(campaign.startDate).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })}
              </div>
              <div className="flex items-center gap-2 bg-white border border-slate-200 px-3 py-1.5 rounded-sm text-xs font-bold text-slate-600 shadow-sm">
                <CalendarDays size={14} className="text-slate-400" />
                <span className="text-[10px] uppercase text-slate-400 mr-1 tracking-widest">End:</span>
                {new Date(campaign.endDate).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })}
              </div>
            </div>
          </div>

          {/* Description Content */}
          <div className="p-8 bg-white">
            <h3 className="text-[11px] font-black text-slate-400 uppercase tracking-[0.15em] border-b border-slate-100 pb-2 mb-6 flex items-center gap-2">
              <AlignLeft size={14} /> Campaign Brief
            </h3>
            <div className="text-sm text-slate-700 font-medium leading-relaxed whitespace-pre-wrap max-w-3xl">
              {campaign.description}
            </div>
          </div>

        </article>
      </main>

    </div>
  );
};

export default CampaignDetailsAdmin;
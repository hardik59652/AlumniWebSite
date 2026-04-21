import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import axios from "axios";
import { 
  ArrowLeft, Save, Edit, Info, Target, CalendarDays, AlignLeft 
} from "lucide-react";

const EditCampaign = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const [formData, setFormData] = useState({
    title: "",
    description: "",
    targetAmount: "",
    startDate: "",
    endDate: ""
  });

  useEffect(() => {
    const fetchCampaignData = async () => {
      try {
        const res = await axios.get(`http://localhost:8000/api/v1/campaign/admin/${id}`, {
          withCredentials: true
        });
        
        if (res.data?.data) {
          const campaign = res.data.data;
          
          // Format dates for <input type="date"> (YYYY-MM-DD)
          const formatToDateInput = (dateString) => {
            return dateString ? new Date(dateString).toISOString().split('T')[0] : "";
          };

          setFormData({
            title: campaign.title || "",
            description: campaign.description || "",
            targetAmount: campaign.targetAmount || "",
            startDate: formatToDateInput(campaign.startDate),
            endDate: formatToDateInput(campaign.endDate)
          });
        }
      } catch (err) {
        console.error("Error fetching campaign:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchCampaignData();
  }, [id]);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (new Date(formData.endDate) <= new Date(formData.startDate)) {
      alert("End date must be strictly after the start date.");
      return;
    }

    setSubmitting(true);

    try {
      // Sending JSON data as there is no file upload for campaigns
      await axios.put(
        `http://localhost:8000/api/v1/campaign/admin/${id}`,
        formData,
        {
          withCredentials: true,
          headers: { "Content-Type": "application/json" }
        }
      );

      navigate(-1); // Navigate back to the previous page (view or list)
    } catch (err) {
      console.error("Update Error:", err);
      alert("Failed to update the campaign record.");
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#F4F7F9] flex flex-col items-center justify-center">
        <div className="w-8 h-8 border-4 border-slate-200 border-t-[#1e3a8a] rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F4F7F9] text-slate-900 font-sans pb-20 selection:bg-blue-100">
      
      {/* Formal Header */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-30 shadow-sm">
        <div className="max-w-[1440px] mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button 
              onClick={() => navigate(-1)}
              className="p-1.5 hover:bg-slate-100 rounded-sm text-slate-500 transition-colors"
            >
              <ArrowLeft size={18} />
            </button>
            <div className="h-6 w-px bg-slate-200 hidden sm:block"></div>
            <h2 className="font-semibold text-lg text-slate-950 tracking-tight flex items-center gap-2">
              <Edit size={18} className="text-slate-400 hidden sm:block" />
              Update Campaign Record
            </h2>
          </div>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-6 py-10">
        
        <form onSubmit={handleSubmit} className="bg-white border border-slate-200 rounded-sm shadow-sm overflow-hidden flex flex-col">
          
          <div className="p-8 space-y-8">
            
            {/* Context Box */}
            <div className="bg-slate-50 border border-slate-200 p-4 rounded-sm flex gap-3 text-slate-600">
              <Info size={18} className="shrink-0 text-blue-600 mt-0.5" />
              <p className="text-xs font-medium leading-relaxed">
                Update the campaign metrics below. Note: Changing the target amount while a campaign is active will automatically recalculate the progress percentage for all users.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              
              {/* Title Field */}
              <div className="flex flex-col gap-2 md:col-span-2">
                <label className="text-[10px] font-black text-slate-700 uppercase tracking-widest flex items-center gap-1.5">
                   Campaign Title <span className="text-red-500"></span>
                </label>
                <input
                  type="text"
                  name="title"
                  value={formData.title}
                  onChange={handleChange}
                 
                  placeholder="e.g., Campus Library Expansion Fund"
                  className="w-full bg-slate-50 border border-slate-300 rounded-sm px-4 py-3 text-sm font-semibold text-slate-900 focus:outline-none focus:border-blue-600 focus:bg-white transition-all"
                />
              </div>

              {/* Target Amount Field */}
              <div className="flex flex-col gap-2 md:col-span-2">
                <label className="text-[10px] font-black text-slate-700 uppercase tracking-widest flex items-center gap-1.5">
                  <Target size={14} className="text-slate-400" /> Target Amount <span className="text-red-500"></span>
                </label>
                <div className="relative flex items-center bg-slate-50 border border-slate-300 rounded-sm focus-within:border-blue-600 focus-within:bg-white transition-colors overflow-hidden">
                  <span className="pl-4 pr-1 text-slate-500 font-bold text-sm">₹</span>
                  <input
                    type="number"
                    name="targetAmount"
                    value={formData.targetAmount}
                    onChange={handleChange}
                    min="1"
                 
                    placeholder="e.g., 50000"
                    className="w-full text-sm font-semibold text-slate-900 py-3 pr-4 outline-none bg-transparent [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                  />
                </div>
              </div>

              {/* Start Date Field */}
              <div className="flex flex-col gap-2">
                <label className="text-[10px] font-black text-slate-700 uppercase tracking-widest flex items-center gap-1.5">
                  <CalendarDays size={14} className="text-slate-400" /> Start Date <span className="text-red-500"></span>
                </label>
                <input
                  type="date"
                  name="startDate"
                  value={formData.startDate}
                  onChange={handleChange}
                 
                  className="w-full bg-slate-50 border border-slate-300 rounded-sm px-4 py-3 text-sm font-semibold text-slate-900 focus:outline-none focus:border-blue-600 focus:bg-white transition-all"
                />
              </div>

              {/* End Date Field */}
              <div className="flex flex-col gap-2">
                <label className="text-[10px] font-black text-slate-700 uppercase tracking-widest flex items-center gap-1.5">
                  <CalendarDays size={14} className="text-slate-400" /> End Date <span className="text-red-500"></span>
                </label>
                <input
                  type="date"
                  name="endDate"
                  value={formData.endDate}
                  onChange={handleChange}
                 
                  className="w-full bg-slate-50 border border-slate-300 rounded-sm px-4 py-3 text-sm font-semibold text-slate-900 focus:outline-none focus:border-blue-600 focus:bg-white transition-all"
                />
              </div>

              {/* Description Field */}
              <div className="flex flex-col gap-2 md:col-span-2">
                <label className="text-[10px] font-black text-slate-700 uppercase tracking-widest flex items-center gap-1.5">
                  <AlignLeft size={14} className="text-slate-400" /> Full Description <span className="text-red-500"></span>
                </label>
                <textarea
                  name="description"
                  value={formData.description}
                  onChange={handleChange}
                  rows="6"
                
                  placeholder="Detail the purpose, goals, and intended impact of this fundraising campaign..."
                  className="w-full bg-slate-50 border border-slate-300 rounded-sm px-4 py-4 text-sm font-medium text-slate-900 focus:outline-none focus:border-blue-600 focus:bg-white transition-all resize-y"
                />
              </div>

            </div>

          </div>

          {/* Footer Actions */}
          <div className="bg-slate-50 px-8 py-5 border-t border-slate-200 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={() => navigate(-1)}
              className="px-6 py-2.5 bg-white border border-slate-300 text-slate-600 rounded-sm text-[11px] font-black uppercase tracking-widest hover:bg-slate-100 transition-colors shadow-sm"
            >
              Cancel
            </button>
            
            <button
              type="submit"
              disabled={submitting}
              className={`px-8 py-2.5 bg-[#0A192F] text-white rounded-sm text-[11px] font-black uppercase tracking-widest shadow-sm transition-all flex items-center justify-center gap-2 ${submitting ? 'opacity-70 cursor-not-allowed' : 'hover:bg-[#112240]'}`}
            >
              {submitting ? "Processing..." : (
                <>
                  <Save size={14} /> Save Changes
                </>
              )}
            </button>
          </div>

        </form>

      </main>
    </div>
  );
};

export default EditCampaign;
import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { UploadCloud, CheckCircle, Megaphone, Target, Eye, Edit, Trash2, X } from "lucide-react";

function Campaign() {
  const navigate = useNavigate();
  const [campaigns, setCampaigns] = useState([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showTextModal, setShowTextModal] = useState(null); // State for "Read More" modal

  const [formData, setFormData] = useState({
    title: "",
    description: "",
    targetAmount: "",
    startDate: "",
    endDate: ""
  });

  const fetchCampaigns = async () => {
    try {
      const res = await fetch(
        "http://localhost:8000/api/v1/campaign/all",
        {
          credentials: "include"
        }
      );
      const data = await res.json();
      if (res.ok) {
        setCampaigns(data.data);
      }
    } catch (error) {
      console.error(error);
    }
  };

  useEffect(() => {
    fetchCampaigns();
  }, []);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const createCampaign = async (e) => {
    e.preventDefault();

    if (new Date(formData.endDate) <= new Date(formData.startDate)) {
      alert("End date must be strictly after the start date.");
      return;
    }

    setIsSubmitting(true);

    try {
      const res = await fetch(
        "http://localhost:8000/api/v1/campaign/create",
        {
          method: "POST",
          credentials: "include",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify(formData)
        }
      );

      if (res.ok) {
        setFormData({
          title: "",
          description: "",
          targetAmount: "",
          startDate: "",
          endDate: ""
        });
        fetchCampaigns();
        alert("Campaign drafted successfully.");
      } else {
        alert("Failed to draft campaign. Please check your inputs.");
      }
    } catch (error) {
      console.error(error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const publishCampaign = async (id) => {
    if (!window.confirm("Are you sure you want to publish this campaign? It will be active immediately.")) {
      return;
    }

    try {
      const res = await fetch(
        `http://localhost:8000/api/v1/campaign/publish/${id}`,
        {
          method: "PATCH",
          credentials: "include"
        }
      );

      if (res.ok) {
        setCampaigns(prev =>
          prev.map(c =>
            c._id === id ? { ...c, status: "active" } : c
          )
        );
      } else {
        alert("Failed to publish campaign.");
      }
    } catch (error) {
      console.error(error);
    }
  };

  const handleView = (id) => {
    navigate(`/admin-dashboard/campaign-details/${id}`);
  };

  const handleEdit = (id) => {
    navigate(`/admin-dashboard/edit-campaign/${id}`);
  };

  const handleDelete = async (id) => {
    const confirmDelete = window.confirm("Are you sure you want to permanently delete this campaign? Financial records may be affected.");
    if (!confirmDelete) return;

    try {
      const res = await fetch(
        `http://localhost:8000/api/v1/campaign/admin/${id}`,
        {
          method: "DELETE",
          credentials: "include"
        }
      );
      
      if (res.ok) {
        setCampaigns(prev => prev.filter(c => c._id !== id));
      } else {
        alert("Failed to delete the campaign.");
      }
    } catch (err) {
      console.error("Delete Error:", err);
      alert("A network error occurred while deleting.");
    }
  };

  return (
    <div className="space-y-8 font-sans text-slate-800">

      <div className="flex items-center gap-3 mb-6 border-b border-slate-200 pb-4">
        <div className="w-10 h-10 bg-blue-50 border border-blue-100 rounded-sm flex items-center justify-center text-blue-700">
          <Megaphone size={20} />
        </div>
        <div>
          <h1 className="text-xl font-bold text-slate-900 uppercase tracking-wide leading-tight">Fundraising Campaigns</h1>
        </div>
      </div>

      {/* DRAFTING SECTION */}
      <div className="bg-white border border-slate-200 rounded-sm shadow-sm overflow-hidden">
        <div className="bg-slate-50 px-6 py-4 border-b border-slate-200">
          <h2 className="text-sm font-bold text-slate-800 uppercase tracking-wider">
            Draft New Campaign
          </h2>
        </div>

        <div className="p-6">
          <form onSubmit={createCampaign} className="space-y-6">
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              
              <div className="md:col-span-2">
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                  Campaign Title <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  name="title"
                  placeholder="e.g., Campus Library Expansion Fund"
                  value={formData.title}
                  onChange={handleChange}
                  required
                  className="w-full bg-white border border-slate-300 text-sm rounded-sm px-3 py-2.5 focus:outline-none focus:border-blue-600 focus:ring-1 focus:ring-blue-600 transition-colors"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                  Target Amount <span className="text-red-500">*</span>
                </label>
                <div className="relative flex items-center bg-white border border-slate-300 rounded-sm focus-within:border-blue-600 focus-within:ring-1 focus-within:ring-blue-600 transition-colors overflow-hidden">
                  {formData.targetAmount && (
                    <span className="pl-3 pr-1 text-slate-700 font-bold text-sm">₹</span>
                  )}
                  <input
                    type="number"
                    name="targetAmount"
                    placeholder="₹ 50000"
                    min="1"
                    value={formData.targetAmount}
                    onChange={handleChange}
                    required
                    className={`w-full text-sm py-2.5 outline-none bg-transparent [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none ${
                      formData.targetAmount ? 'pl-1 pr-3' : 'px-3'
                    }`}
                  />
                </div>
              </div>

              <div></div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                  Start Date <span className="text-red-500">*</span>
                </label>
                <input
                  type="date"
                  name="startDate"
                  value={formData.startDate}
                  onChange={handleChange}
                  required
                  className="w-full bg-white border border-slate-300 text-sm rounded-sm px-3 py-2.5 focus:outline-none focus:border-blue-600 focus:ring-1 focus:ring-blue-600 transition-colors"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                  End Date <span className="text-red-500">*</span>
                </label>
                <input
                  type="date"
                  name="endDate"
                  value={formData.endDate}
                  onChange={handleChange}
                  required
                  className="w-full bg-white border border-slate-300 text-sm rounded-sm px-3 py-2.5 focus:outline-none focus:border-blue-600 focus:ring-1 focus:ring-blue-600 transition-colors"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                Campaign Description <span className="text-red-500">*</span>
              </label>
              <textarea
                name="description"
                placeholder="Detail the purpose, goals, and intended impact of this fundraising campaign..."
                value={formData.description}
                onChange={handleChange}
                required
                rows="4"
                className="w-full bg-white border border-slate-300 text-sm rounded-sm px-3 py-2.5 focus:outline-none focus:border-blue-600 focus:ring-1 focus:ring-blue-600 transition-colors resize-y"
              />
            </div>

            <div className="pt-2 flex justify-end">
              <button
                type="submit"
                disabled={isSubmitting}
                className={`flex items-center gap-2 bg-[#0A192F] text-white px-6 py-2.5 rounded-sm text-[11px] font-bold uppercase tracking-wider transition-colors shadow-sm ${isSubmitting ? 'opacity-70 cursor-not-allowed' : 'hover:bg-[#112240]'}`}
              >
                {isSubmitting ? "Processing..." : (
                  <>
                    <UploadCloud size={14} /> Save Draft
                  </>
                )}
              </button>
            </div>
          </form>
        </div>
      </div>

      {/* DIRECTORY SECTION */}
      <div className="bg-white border border-slate-200 rounded-sm shadow-sm overflow-hidden flex flex-col">
        <div className="bg-slate-50 px-6 py-4 border-b border-slate-200 flex justify-between items-center">
          <h2 className="text-sm font-bold text-slate-800 uppercase tracking-wider flex items-center gap-2">
            <Target size={16} className="text-blue-700" /> Active & Past Campaigns
          </h2>
          <span className="bg-slate-200 text-slate-700 text-[10px] font-bold px-2.5 py-1 rounded-sm uppercase tracking-widest">
            Total: {campaigns.length}
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full whitespace-nowrap text-left border-collapse">
            <thead className="bg-white border-b-2 border-slate-100 text-[10px] font-bold text-slate-500 uppercase tracking-widest">
              <tr>
                <th className="px-6 py-4">Campaign Details</th>
                <th className="px-6 py-4">Financials</th>
                <th className="px-6 py-4">Duration</th>
                <th className="px-6 py-4">Status</th>
                <th className="px-6 py-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {campaigns.length > 0 ? (
                campaigns.map((campaign) => {
                  
                  const progress = campaign.targetAmount > 0 
                    ? Math.min(Math.round((campaign.currentAmount / campaign.targetAmount) * 100), 100) 
                    : 0;

                  return (
                    <tr key={campaign._id} className="hover:bg-slate-50 transition-colors group">
                      
                      <td className="px-6 py-5 align-top">
                        <p className="text-sm font-bold text-slate-900 truncate max-w-[200px] md:max-w-xs">{campaign.title}</p>
                        
                        {/* TRUNCATED DESCRIPTION WITH READ MORE */}
                        <div className="mt-1 max-w-[200px] md:max-w-xs whitespace-normal">
                          <p className="text-xs text-slate-500 line-clamp-2 leading-relaxed">
                            {campaign.description}
                          </p>
                          {campaign.description?.length > 80 && (
                            <button 
                              onClick={() => setShowTextModal({ title: campaign.title, text: campaign.description })}
                              className="text-blue-700 text-[10px] font-bold uppercase tracking-widest mt-1 hover:underline block"
                            >
                              Read More
                            </button>
                          )}
                        </div>
                      </td>

                      <td className="px-6 py-5 align-top">
                        <div className="flex flex-col gap-1.5 w-36">
                          <div className="flex justify-between text-[11px] font-bold">
                            <span className="text-blue-700">₹{campaign.currentAmount?.toLocaleString()}</span>
                            <span className="text-slate-400">₹{campaign.targetAmount?.toLocaleString()}</span>
                          </div>
                          <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden">
                            <div className="bg-blue-600 h-full rounded-full transition-all duration-500" style={{ width: `${progress}%` }}></div>
                          </div>
                        </div>
                      </td>

                      <td className="px-6 py-5 align-top">
                        <p className="text-xs font-semibold text-slate-800">
                          {new Date(campaign.startDate).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })}
                        </p>
                        <p className="text-[10px] text-slate-500 font-medium uppercase mt-1">
                          To {new Date(campaign.endDate).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })}
                        </p>
                      </td>

                      <td className="px-6 py-5 align-top">
                        {campaign.status === "active" || campaign.status === "Active" ? (
                          <span className="inline-flex items-center px-2.5 py-1 rounded-sm bg-emerald-50 border border-emerald-200 text-[9px] font-black text-emerald-700 uppercase tracking-widest">
                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 mr-1.5"></span> Active
                          </span>
                        ) : campaign.status === "completed" || campaign.status === "Completed" ? (
                          <span className="inline-flex items-center px-2.5 py-1 rounded-sm bg-blue-50 border border-blue-200 text-[9px] font-black text-blue-700 uppercase tracking-widest">
                            Completed
                          </span>
                        ) : campaign.status === "expired" || campaign.status === "Expired" ? (
                          <span className="inline-flex items-center px-2.5 py-1 rounded-sm bg-red-50 border border-red-200 text-[9px] font-black text-red-700 uppercase tracking-widest">
                            Expired
                          </span>
                        ) : (
                          <span className="inline-flex items-center px-2.5 py-1 rounded-sm bg-amber-50 border border-amber-200 text-[9px] font-black text-amber-700 uppercase tracking-widest">
                            <span className="w-1.5 h-1.5 rounded-full bg-amber-500 mr-1.5"></span> Draft
                          </span>
                        )}
                      </td>

                      <td className="px-6 py-5 align-top text-right">
                        <div className="flex items-center justify-end gap-2 opacity-100 md:opacity-0 md:group-hover:opacity-100 transition-opacity">
                          
                          {(campaign.status === "draft" || campaign.status === "Draft") && (
                            <button
                              onClick={() => publishCampaign(campaign._id)}
                              className="p-1.5 text-emerald-600 hover:bg-emerald-50 rounded-sm transition-colors border border-transparent hover:border-emerald-200"
                              title="Publish"
                            >
                              <CheckCircle size={16} />
                            </button>
                          )}
                          
                          <button
                            onClick={() => handleView(campaign._id)}
                            className="p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-900 rounded-sm transition-colors border border-transparent hover:border-slate-200"
                            title="View Details"
                          >
                            <Eye size={16} />
                          </button>
                          
                          <button
                            onClick={() => handleEdit(campaign._id)}
                            className="p-1.5 text-blue-600 hover:bg-blue-50 rounded-sm transition-colors border border-transparent hover:border-blue-200"
                            title="Edit Record"
                          >
                            <Edit size={16} />
                          </button>
                          
                          <button
                            onClick={() => handleDelete(campaign._id)}
                            className="p-1.5 text-red-500 hover:bg-red-50 hover:text-red-700 rounded-sm transition-colors border border-transparent hover:border-red-200"
                            title="Delete Record"
                          >
                            <Trash2 size={16} />
                          </button>

                        </div>
                      </td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan="5" className="px-6 py-16 text-center bg-slate-50/50 border-t border-slate-100">
                    <div className="flex flex-col items-center justify-center text-slate-400">
                      <Target size={32} className="mb-3 opacity-40" />
                      <p className="text-[11px] font-black text-slate-500 uppercase tracking-widest">No campaigns found</p>
                      <p className="text-xs mt-1 font-medium text-slate-400">Draft your first campaign above.</p>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* --- READ MORE TEXT MODAL --- */}
      <AnimatePresence>
        {showTextModal && (
          <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm" onClick={() => setShowTextModal(null)} />
            <motion.div initial={{ scale: 0.98, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.98, opacity: 0 }} className="bg-white rounded-sm w-full max-w-2xl shadow-2xl relative z-10 flex flex-col max-h-[80vh] overflow-hidden">
              <div className="bg-slate-50 px-6 py-4 border-b border-slate-200 flex justify-between items-start">
                <h2 className="text-lg font-black text-slate-900 leading-tight pr-6">{showTextModal.title}</h2>
                <button onClick={() => setShowTextModal(null)} className="text-slate-400 hover:text-red-500 transition-colors shrink-0"><X size={20} /></button>
              </div>
              <div className="p-6 overflow-y-auto">
                <p className="text-sm text-slate-700 font-medium leading-relaxed whitespace-pre-wrap">
                  {showTextModal.text}
                </p>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
}

export default Campaign;
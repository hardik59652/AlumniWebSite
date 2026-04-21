import React, { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { CheckCircle, XCircle, Trophy, Image as ImageIcon, Clock, User, X, Maximize2 } from "lucide-react";

function PendingAchievements() {
  const [achievements, setAchievements] = useState([]);
  const [processingId, setProcessingId] = useState(null);
  
  const [showTextModal, setShowTextModal] = useState(null); // State for "Read More" modal
  const [showImageModal, setShowImageModal] = useState(null); // State for Image View modal

  const fetchPendingAchievements = async () => {
    try {
      const res = await fetch(
        "http://localhost:8000/api/v1/achievements/pending",
        { credentials: "include" }
      );

      const data = await res.json();

      if (res.ok) {
        setAchievements(data.data || []);
      }
    } catch (error) {
      console.log("Error fetching achievements:", error);
    }
  };

  useEffect(() => {
    fetchPendingAchievements();
    
    // Auto Update
    const intervalId = setInterval(() => {
      fetchPendingAchievements();
    }, 10000);

    return () => clearInterval(intervalId);
  }, []);

  const approveAchievement = async (id) => {
    if (!window.confirm("Approve this achievement?")) return;

    setProcessingId(id);

    try {
      const res = await fetch(
        `http://localhost:8000/api/v1/achievements/approve/${id}`,
        {
          method: "PATCH",
          credentials: "include",
        }
      );

      if (res.ok) {
        setAchievements((prev) => prev.filter((a) => a._id !== id));
      } else {
        alert("Failed to approve achievement");
      }
    } catch (error) {
      console.log(error);
    } finally {
      setProcessingId(null);
    }
  };

  const rejectAchievement = async (id) => {
    if (!window.confirm("Reject this achievement?")) return;

    setProcessingId(id);

    try {
      const res = await fetch(
        `http://localhost:8000/api/v1/achievements/reject/${id}`,
        {
          method: "PATCH",
          credentials: "include",
        }
      );

      if (res.ok) {
        setAchievements((prev) => prev.filter((a) => a._id !== id));
      } else {
        alert("Failed to reject achievement");
      }
    } catch (error) {
      console.log(error);
    } finally {
      setProcessingId(null);
    }
  };

  return (
    <div className="space-y-8 font-sans text-slate-800">

      {/* HEADER */}
      <div className="flex items-center justify-between border-b border-slate-200 pb-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-amber-50 border border-amber-100 rounded flex items-center justify-center text-amber-600">
            <Trophy size={20} />
          </div>

          <div>
            <h1 className="text-xl font-bold text-slate-900 uppercase tracking-wide">
              Achievement Moderation
            </h1>
          </div>
        </div>

        <div className="px-3 py-1.5 bg-slate-100 border border-slate-200 rounded text-[10px] font-bold text-slate-600 uppercase tracking-wider">
          Pending Review: <span className="text-amber-600 ml-1">{achievements.length}</span>
        </div>
      </div>

      {/* TABLE */}
      <div className="bg-white border border-slate-200 rounded-md shadow-sm overflow-hidden">

        <div className="bg-slate-50 px-6 py-4 border-b border-slate-200 flex items-center gap-2">
          <Clock size={16} className="text-slate-400" />
          <h2 className="text-sm font-bold text-slate-800 uppercase tracking-wider">
            Awaiting Approval
          </h2>
        </div>

        <div className="overflow-x-auto">

          <table className="w-full text-left">

            <thead className="bg-white border-b-2 border-slate-100 text-[10px] font-bold text-slate-500 uppercase tracking-widest">
              <tr>
                <th className="px-6 py-4">User</th>
                <th className="px-6 py-4 w-1/3">Achievement Details</th>
                <th className="px-6 py-4">Visual Proof</th>
                <th className="px-6 py-4">Status</th>
                <th className="px-6 py-4 text-right">Action</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-100">

              {achievements.length > 0 ? (

                achievements.map((item) => (

                  <tr key={item._id} className="hover:bg-slate-50 transition-colors group">

                    <td className="px-6 py-4 align-top">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded bg-slate-100 border border-slate-200 flex items-center justify-center text-slate-400 shrink-0">
                          <User size={16} />
                        </div>
                        <div>
                          <p className="text-sm font-bold text-slate-800">
                            {item.userId?.fullName || "Unknown"}
                          </p>
                          <p className="text-[10px] text-slate-500 font-medium">
                            ID: {item.userId?._id?.slice(-6) || "N/A"}
                          </p>
                        </div>
                      </div>
                    </td>

                    <td className="px-6 py-4 align-top">
                      <p className="text-sm font-bold text-slate-800 truncate max-w-[250px] mb-1">{item.title}</p>
                      
                      {/* TRUNCATED DESCRIPTION WITH READ MORE */}
                      <div className="max-w-[300px]">
                        <p className="text-xs text-slate-500 line-clamp-2 leading-relaxed">
                          {item.description}
                        </p>
                        {item.description?.length > 100 && (
                          <button 
                            onClick={() => setShowTextModal({ title: item.title, text: item.description, user: item.userId?.fullName })}
                            className="text-amber-600 text-[10px] font-bold uppercase tracking-widest mt-1 hover:underline block"
                          >
                            Read More
                          </button>
                        )}
                      </div>
                    </td>

                    <td className="px-6 py-4 align-top">
                      {/* IMAGE PREVIEW LOGIC IN TABLE */}
                      {item.photo ? (
                        <div 
                          className="w-16 h-12 rounded border border-slate-200 overflow-hidden relative group/img cursor-pointer" 
                          onClick={() => setShowImageModal(`http://localhost:8000/${item.photo}`)}
                        >
                          <img
                            src={`http://localhost:8000/${item.photo}`}
                            alt="Proof"
                            className="w-full h-full object-cover"
                          />
                          <div className="absolute inset-0 bg-slate-900/60 opacity-0 group-hover/img:opacity-100 transition-opacity flex items-center justify-center">
                            <Maximize2 size={12} className="text-white" />
                          </div>
                        </div>
                      ) : (
                        <div className="w-16 h-12 rounded border border-slate-100 bg-slate-50 flex items-center justify-center text-slate-300" title="No Image Attached">
                          <ImageIcon size={16} />
                        </div>
                      )}
                    </td>

                    <td className="px-6 py-4 align-top">
                      <span className="inline-flex items-center px-2.5 py-1 rounded bg-amber-50 border border-amber-200 text-[10px] font-bold text-amber-700 uppercase tracking-wider">
                        <span className="w-1.5 h-1.5 rounded-full bg-amber-500 mr-1.5"></span> Pending
                      </span>
                    </td>

                    <td className="px-6 py-4 align-top text-right">
                      <div className="flex justify-end gap-2">
                        <button
                          onClick={() => approveAchievement(item._id)}
                          disabled={processingId === item._id}
                          title="Approve"
                          className={`p-1.5 text-emerald-600 border border-transparent hover:border-emerald-200 hover:bg-emerald-50 rounded transition-colors ${processingId === item._id ? 'opacity-50 cursor-not-allowed' : ''}`}
                        >
                          <CheckCircle size={18} />
                        </button>
                        <button
                          onClick={() => rejectAchievement(item._id)}
                          disabled={processingId === item._id}
                          title="Reject"
                          className={`p-1.5 text-red-600 border border-transparent hover:border-red-200 hover:bg-red-50 rounded transition-colors ${processingId === item._id ? 'opacity-50 cursor-not-allowed' : ''}`}
                        >
                          <XCircle size={18} />
                        </button>
                      </div>
                    </td>

                  </tr>

                ))

              ) : (

                <tr>
                  <td colSpan="5" className="text-center py-12 text-slate-400 bg-slate-50/50">
                    <div className="flex flex-col items-center justify-center">
                      <Trophy size={32} className="mb-3 opacity-30 text-amber-600" />
                      <p className="text-sm font-bold text-slate-600">Queue is empty</p>
                      <p className="text-xs mt-1">No pending achievements to review.</p>
                    </div>
                  </td>
                </tr>

              )}

            </tbody>

          </table>

        </div>

      </div>

      {/* --- IMAGE VIEW MODAL --- */}
      <AnimatePresence>
        {showImageModal && (
          <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="absolute inset-0 bg-slate-900/90 backdrop-blur-sm" onClick={() => setShowImageModal(null)} />
            <motion.div initial={{ scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.95, opacity: 0 }} className="relative z-10 max-w-4xl w-full flex flex-col items-center">
              <button onClick={() => setShowImageModal(null)} className="absolute -top-10 right-0 text-white hover:text-red-400 transition-colors"><X size={24} /></button>
              <img src={showImageModal} alt="Full View" className="max-h-[80vh] w-auto object-contain border border-slate-700 shadow-2xl rounded-md bg-black" />
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* --- READ MORE TEXT MODAL --- */}
      <AnimatePresence>
        {showTextModal && (
          <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm" onClick={() => setShowTextModal(null)} />
            <motion.div initial={{ scale: 0.98, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.98, opacity: 0 }} className="bg-white rounded-md w-full max-w-2xl shadow-2xl relative z-10 flex flex-col max-h-[80vh] overflow-hidden">
              <div className="bg-slate-50 px-6 py-4 border-b border-slate-200 flex justify-between items-start">
                <div>
                   <h2 className="text-lg font-bold text-slate-900 leading-tight">{showTextModal.title}</h2>
                   <p className="text-[10px] font-bold text-amber-600 uppercase tracking-widest mt-1">By: {showTextModal.user}</p>
                </div>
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

export default PendingAchievements;
import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { 
  ArrowLeft, Trophy, AlignLeft, 
  User, CheckCircle, Tag, Calendar, X, Maximize2 
} from "lucide-react";

const AchievementDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [achievement, setAchievement] = useState(null);
  const [loading, setLoading] = useState(true);

  // States for modals
  const [showImageModal, setShowImageModal] = useState(null);
  const [showTextModal, setShowTextModal] = useState(null);

  useEffect(() => {
    const fetchAchievement = async () => {
      try {
        const res = await fetch(
          `http://localhost:8000/api/v1/achievements/${id}`,
          { credentials: "include" }
        );
        const data = await res.json();

        if (data?.data) {
          setAchievement(data.data);
        }
      } catch (err) {
        console.error("Error fetching achievement:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchAchievement();
  }, [id]);

  if (loading) {
    return (
      <div className="min-h-screen bg-[#F4F7F9] flex flex-col items-center justify-center">
        <div className="w-6 h-6 border-2 border-slate-300 border-t-slate-800 rounded-full animate-spin"></div>
        <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mt-3">Loading Details</p>
      </div>
    );
  }

  if (!achievement) {
    return (
      <div className="min-h-screen bg-[#F4F7F9] flex items-center justify-center">
        <p className="text-xs font-bold text-slate-500 uppercase tracking-widest">Achievement Not Found</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F4F7F9] font-sans text-slate-800 pb-20 selection:bg-blue-100">
      
      {/* FORMAL HEADER */}
      <header className="bg-white border-b border-slate-200 py-5 px-6 lg:px-12 sticky top-0 z-30 shadow-sm">
        <div className="max-w-[1440px] mx-auto flex items-center gap-4">
          <button 
            onClick={() => navigate(-1)}
            className="p-1.5 hover:bg-slate-100 rounded text-slate-500 transition-colors shrink-0"
            title="Go Back"
          >
            <ArrowLeft size={20} />
          </button>
          <div className="h-8 w-px bg-slate-200 hidden sm:block"></div>
          <div>
            <h1 className="text-xl md:text-2xl font-black text-slate-900 tracking-tight leading-none">Achievement Overview</h1>
            <p className="text-[10px] md:text-[11px] font-bold text-slate-500 uppercase tracking-widest mt-1.5">Detailed view of professional milestone</p>
          </div>
        </div>
      </header>

      {/* MAIN CONTENT AREA */}
      <main className="max-w-4xl mx-auto px-6 lg:px-8 mt-8">
        
        <article className="bg-white border border-slate-200 rounded-sm shadow-sm overflow-hidden flex flex-col">
          
          {/* HERO IMAGE SECTION with Hover Logic */}
          {achievement.photo && (
            <div className="w-full h-64 md:h-80 lg:h-96 bg-slate-100 border-b border-slate-200 overflow-hidden relative group">
              <img
                src={`http://localhost:8000/${achievement.photo}`}
                alt={achievement.title}
                className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-slate-900/40 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center">
                 <button 
                   onClick={() => setShowImageModal(`http://localhost:8000/${achievement.photo}`)}
                   className="bg-white/90 text-slate-900 px-6 py-2.5 rounded-sm text-[10px] font-black uppercase tracking-widest flex items-center gap-2 hover:bg-white transition-colors shadow-lg"
                 >
                   <Maximize2 size={14} /> View Full Photo
                 </button>
              </div>
            </div>
          )}

          {/* HEADER BLOCK */}
          <div className="p-8 border-b border-slate-200 bg-slate-50">
            <div className="flex flex-col md:flex-row md:items-start justify-between gap-6">
              <div>
                <h2 className="text-2xl md:text-3xl font-black text-slate-900 tracking-tight leading-tight mb-3">
                  {achievement.title}
                </h2>
                <div className="flex flex-wrap items-center gap-3">
                  {achievement.category && (
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-white border border-slate-300 text-slate-700 rounded-sm text-[10px] font-black uppercase tracking-widest shadow-sm">
                      <Tag size={10} className="text-slate-400" />
                      {achievement.category}
                    </span>
                  )}
                  {achievement.date && (
                    <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600">
                      <Calendar size={14} className="text-slate-400" />
                      {new Date(achievement.date).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })}
                    </span>
                  )}
                </div>
              </div>
              
              <div className="shrink-0 flex items-center">
                <span className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-sm text-[10px] font-black uppercase tracking-widest border ${
                  achievement.status === 'Pending' || achievement.status === 'pending'
                    ? 'bg-amber-50 text-amber-700 border-amber-200' 
                    : 'bg-emerald-50 text-emerald-700 border-emerald-200'
                }`}>
                  {achievement.status !== 'Pending' && achievement.status !== 'pending' && <CheckCircle size={12} />}
                  {achievement.status || 'Published'}
                </span>
              </div>
            </div>
          </div>

          {/* METADATA GRID */}
          <div className="grid grid-cols-1 sm:grid-cols-2 divide-y sm:divide-y-0 sm:divide-x divide-slate-200 border-b border-slate-200 bg-white">
            <div className="p-6 flex flex-col gap-2">
              <div className="flex items-center gap-1.5 text-[10px] font-black text-slate-400 uppercase tracking-widest">
                <User size={14} /> Posted By
              </div>
              <div className="text-sm font-bold text-slate-900">
                {achievement?.userId?.fullName || "System / Admin"}
              </div>
            </div>
            
            <div className="p-6 flex flex-col gap-2">
              <div className="flex items-center gap-1.5 text-[10px] font-black text-slate-400 uppercase tracking-widest">
                <Trophy size={14} /> Record ID
              </div>
              <div className="text-sm font-bold text-slate-500 uppercase tracking-widest">
                {achievement._id?.slice(-8) || "N/A"}
              </div>
            </div>
          </div>

          {/* DESCRIPTION SECTION with Word Limit */}
          <div className="p-8 bg-white">
            <h3 className="text-[11px] font-black text-slate-400 uppercase tracking-[0.15em] border-b border-slate-100 pb-2 mb-4 flex items-center gap-2">
              <AlignLeft size={14} /> Achievement Details
            </h3>
            <div className="relative">
              <div className="text-sm text-slate-700 font-medium leading-relaxed whitespace-pre-wrap max-w-3xl line-clamp-[12]">
                {achievement.description || <span className="text-slate-400 italic">No detailed description provided.</span>}
              </div>
              {achievement.description?.length > 800 && (
                <button 
                  onClick={() => setShowTextModal({ title: achievement.title, text: achievement.description })}
                  className="text-blue-700 text-[11px] font-black uppercase tracking-widest mt-4 hover:underline flex items-center gap-1"
                >
                  Read Full Description <AlignLeft size={12} />
                </button>
              )}
            </div>
          </div>

        </article>

      </main>

      {/* --- IMAGE VIEW MODAL --- */}
      <AnimatePresence>
        {showImageModal && (
          <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="absolute inset-0 bg-slate-900/90 backdrop-blur-sm" onClick={() => setShowImageModal(null)} />
            <motion.div initial={{ scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.95, opacity: 0 }} className="relative z-10 max-w-5xl w-full flex flex-col items-center">
              <button onClick={() => setShowImageModal(null)} className="absolute -top-12 right-0 text-white hover:text-red-400 transition-colors"><X size={30} /></button>
              <img src={showImageModal} alt="Full View" className="max-h-[85vh] w-auto object-contain border border-slate-700 shadow-2xl rounded-sm bg-black" />
            </motion.div>
          </div>
        )}
      </AnimatePresence>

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
              <div className="p-8 overflow-y-auto">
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
};

export default AchievementDetail;
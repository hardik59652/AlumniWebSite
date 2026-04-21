import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import axios from "axios";
import { 
  ArrowLeft, CalendarDays, MapPin, 
  AlignLeft, CheckCircle, Image as ImageIcon, Edit, Sparkles 
} from "lucide-react";

const ReunionDetailsAdmin = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [reunion, setReunion] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchReunionDetail = async () => {
      try {
        const res = await axios.get(`http://localhost:8000/api/v1/reunion/admin/${id}`, {
          withCredentials: true
        });
        if (res.data?.data) {
          setReunion(res.data.data);
        }
      } catch (err) {
        console.error("Error fetching reunion details:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchReunionDetail();
  }, [id]);

  if (loading) {
    return (
      <div className="min-h-screen bg-[#F4F7F9] flex flex-col items-center justify-center">
        <div className="w-6 h-6 border-2 border-slate-300 border-t-[#1e3a8a] rounded-full animate-spin"></div>
        <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mt-3">Loading Record</p>
      </div>
    );
  }

  if (!reunion) {
    return (
      <div className="min-h-screen bg-[#F4F7F9] flex flex-col items-center justify-center">
        <p className="text-xs font-bold text-slate-500 uppercase tracking-widest">Reunion record not found</p>
        <button 
          onClick={() => navigate(-1)}
          className="mt-4 text-[11px] font-black text-indigo-600 uppercase tracking-widest hover:underline"
        >
          Go Back
        </button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F4F7F9] font-sans text-slate-800 pb-20 selection:bg-indigo-100">
      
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
              <h1 className="text-xl md:text-2xl font-black text-slate-900 tracking-tight leading-none">Reunion Overview</h1>
              <p className="text-[10px] md:text-[11px] font-bold text-slate-500 uppercase tracking-widest mt-1.5">Alumni Network Administration</p>
            </div>
          </div>
          
          <button 
            onClick={() => navigate(`/admin-dashboard/edit-reunion/${reunion._id}`)}
            className="bg-white border border-slate-300 text-slate-700 px-5 py-2 rounded-sm text-[11px] font-black uppercase tracking-widest hover:bg-slate-50 transition-colors shadow-sm flex items-center gap-2 w-full sm:w-auto justify-center"
          >
            <Edit size={14} /> Edit Record
          </button>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="max-w-4xl mx-auto px-6 lg:px-8 mt-10">
        <article className="bg-white border border-slate-200 rounded-sm shadow-sm overflow-hidden flex flex-col">
          
          {/* Banner Image */}
          {reunion.bannerImage ? (
            <div className="w-full h-64 md:h-80 bg-slate-100 border-b border-slate-200 overflow-hidden relative">
              <img
                src={`http://localhost:8000/${reunion.bannerImage}`}
                alt={reunion.title}
                className="w-full h-full object-cover"
                onError={(e) => { e.target.src = "https://via.placeholder.com/800x400?text=Image+Not+Found" }}
              />
            </div>
          ) : (
            <div className="w-full h-48 bg-slate-50 border-b border-slate-200 flex flex-col items-center justify-center text-slate-300">
              <ImageIcon size={32} className="mb-2" />
              <span className="text-[10px] font-black uppercase tracking-widest">No Banner Image</span>
            </div>
          )}

          {/* Title & Core Metadata */}
          <div className="p-8 border-b border-slate-200 bg-slate-50">
            <h2 className="text-2xl md:text-3xl font-black text-slate-900 tracking-tight leading-tight mb-5">
              {reunion.title}
            </h2>

            <div className="flex flex-wrap items-center gap-3 mb-6">
              <div className="flex items-center gap-2 bg-white border border-slate-200 px-3 py-1.5 rounded-sm text-xs font-bold text-slate-600 shadow-sm">
                <CalendarDays size={14} className="text-indigo-600" />
                {new Date(reunion.date).toLocaleDateString('en-GB', { day: '2-digit', month: 'long', year: 'numeric' })}
              </div>
              <div className="flex items-center gap-2 bg-white border border-slate-200 px-3 py-1.5 rounded-sm text-xs font-bold text-slate-600 shadow-sm">
                <MapPin size={14} className="text-indigo-600" />
                {reunion.location}
              </div>
            </div>

            {/* Highlights Section */}
            {reunion.highlights && reunion.highlights.length > 0 && (
              <div>
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3 flex items-center gap-1.5">
                  <Sparkles size={12} /> Key Highlights
                </p>
                <div className="flex flex-wrap gap-2">
                  {reunion.highlights.map((h, index) => (
                    <span
                      key={index}
                      className="inline-flex items-center gap-1.5 bg-indigo-50 border border-indigo-100 text-indigo-700 px-3 py-1.5 rounded-sm text-[10px] font-bold uppercase tracking-widest shadow-sm"
                    >
                      <CheckCircle size={12} className="text-indigo-500" />
                      {h.title}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Description Content */}
          <div className="p-8 bg-white">
            <h3 className="text-[11px] font-black text-slate-400 uppercase tracking-[0.15em] border-b border-slate-100 pb-2 mb-6 flex items-center gap-2">
              <AlignLeft size={14} /> Full Description
            </h3>
            <div className="text-sm text-slate-700 font-medium leading-relaxed whitespace-pre-wrap max-w-3xl">
              {reunion.description}
            </div>
          </div>

        </article>
      </main>

    </div>
  );
};

export default ReunionDetailsAdmin;
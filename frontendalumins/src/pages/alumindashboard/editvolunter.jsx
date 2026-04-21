import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, Save, X, BookOpen, Clock, Heart, Trash2, Info } from "lucide-react";

const UpdatevolunteerProfile = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const [form, setForm] = useState({
    domains: "", 
    availability: "",
    motivation: ""
  });

  // 1. Fetch Existing Data
  useEffect(() => {
    const fetchMentorDetails = async () => {
      try {
        const res = await fetch(
          "http://localhost:8000/api/v1/giveback/volunteer/my",
          { credentials: "include" }
        );
        const data = await res.json();
        
        if (res.ok && data?.data) {
          setForm({
            domains: Array.isArray(data.data.domains) ? data.data.domains.join(", ") : data.data.domains || "",
            availability: data.data.availability || "",
            motivation: data.data.motivation || ""
          });
        }
      } catch (error) {
        console.error("Fetch Error:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchMentorDetails();
  }, []);

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value
    });
  };

  // 2. Handle Update (PUT Request)
  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);

    const domainsArray = form.domains
      .split(",")
      .map(domain => domain.trim())
      .filter(domain => domain !== "");

    try {
      const res = await fetch(
        "http://localhost:8000/api/v1/giveback/volunteer/update",
        {
          method: "PUT", 
          headers: { "Content-Type": "application/json" },
          credentials: "include",
          body: JSON.stringify({
            ...form,
            domains: domainsArray
          })
        }
      );

      if (res.ok) {
        navigate("/my-mentor");
      }
    } catch (error) {
      console.error("Update Error:", error);
    } finally {
      setSubmitting(false);
    }
  };

  // 3. Handle Delete (Withdraw Application)
  const handleDelete = async () => {
    const confirmDelete = window.confirm("Are you sure you want to withdraw your mentorship application? This record will be permanently deleted.");
    if (!confirmDelete) return;

    try {
      const res = await fetch(
        "http://localhost:8000/api/v1/giveback/mentor/my",
        {
          method: "DELETE",
          credentials: "include"
        }
      );

      if (res.ok) {
        alert("Application withdrawn successfully.");
        navigate("/my-mentor"); 
      }
    } catch (error) {
      console.error("Delete Error:", error);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#f1f5f9]">
        <div className="w-8 h-8 border-4 border-slate-200 border-t-[#1e3a8a] rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#f1f5f9] text-slate-900 font-sans pb-20">
      
      {/* HEADER (Width 8xl equivalent) */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-30 shadow-sm">
        <div className="max-w-[1440px] mx-auto px-6 lg:px-12 h-16 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <button 
              onClick={() => navigate(-1)}
              className="p-1.5 hover:bg-slate-100 rounded text-slate-500 transition-colors shrink-0"
            >
              <ArrowLeft size={20} />
            </button>
            <div className="h-8 w-px bg-slate-200 hidden sm:block"></div>
            <div>
              <h1 className="text-xl font-black text-slate-900 tracking-tight leading-none uppercase">Update Profile</h1>
              <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mt-1.5">volunteership Program Administration</p>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-6 mt-10">
        
        <form onSubmit={handleSubmit} className="bg-white border border-slate-200 rounded-sm shadow-sm overflow-hidden">
          
          <div className="p-8 space-y-10">
            
            {/* Context Header */}
            <div className="border-l-4 border-[#1e3a8a] pl-5">
              <h3 className="text-sm font-black text-slate-900 uppercase tracking-widest">Application Data</h3>
              <p className="text-xs text-slate-500 font-medium mt-1">Refine your volunteership criteria and professional details.</p>
            </div>

            {/* Input: Domains */}
            <div className="flex flex-col gap-2">
              <label className="text-[10px] font-black text-slate-700 uppercase tracking-widest flex items-center gap-1.5">
                <BookOpen size={14} className="text-slate-400" /> Areas of Expertise
              </label>
              <input
                type="text"
                name="domains"
                value={form.domains}
                onChange={handleChange}
                placeholder="React, Backend Engineering, Product Growth..."
                className="w-full bg-slate-50 border border-slate-300 rounded-sm px-4 py-3 text-sm font-semibold text-slate-900 focus:outline-none focus:border-[#1e3a8a] focus:bg-white transition-all"
              />
              <span className="text-[9px] font-bold text-slate-400 uppercase tracking-tight italic">Comma separated values only.</span>
            </div>

            {/* Input: Availability */}
            <div className="flex flex-col gap-2">
              <label className="text-[10px] font-black text-slate-700 uppercase tracking-widest flex items-center gap-1.5">
                <Clock size={14} className="text-slate-400" /> Availability / Schedule
              </label>
              <input
                type="text"
                name="availability"
                value={form.availability}
                onChange={handleChange}
                required
                className="w-full bg-slate-50 border border-slate-300 rounded-sm px-4 py-3 text-sm font-semibold text-slate-900 focus:outline-none focus:border-[#1e3a8a] focus:bg-white transition-all"
              />
            </div>

            {/* Input: Motivation */}
            <div className="flex flex-col gap-2">
              <label className="text-[10px] font-black text-slate-700 uppercase tracking-widest flex items-center gap-1.5">
                <Heart size={14} className="text-slate-400" /> Personal Statement
              </label>
              <textarea
                name="motivation"
                value={form.motivation}
                onChange={handleChange}
                rows="6"
                required
                className="w-full bg-slate-50 border border-slate-300 rounded-sm px-4 py-4 text-sm font-medium text-slate-900 focus:outline-none focus:border-[#1e3a8a] focus:bg-white transition-all resize-none"
              />
            </div>

          </div>

          {/* FOOTER ACTIONS */}
          <div className="bg-slate-50 px-8 py-5 border-t border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-4">
            
            {/* Withdraw/Delete Button */}
            <button
              type="button"
              onClick={handleDelete}
              className="flex items-center gap-2 text-red-600 hover:text-red-700 text-[11px] font-black uppercase tracking-widest transition-colors"
            >
              <Trash2 size={16} /> Withdraw Application
            </button>

            <div className="flex items-center gap-3 w-full sm:w-auto">
              <button
                type="button"
                onClick={() => navigate("/my-volunteer")}
                className="flex-1 sm:flex-none bg-white border border-slate-300 text-slate-600 px-6 py-2.5 rounded-sm text-[11px] font-black uppercase tracking-widest hover:bg-slate-100 transition-colors"
              >
                Cancel
              </button>
              
              <button
                type="submit"
                disabled={submitting}
                className={`flex-1 sm:flex-none bg-[#1e3a8a] text-white px-8 py-2.5 rounded-sm text-[11px] font-black uppercase tracking-widest shadow-sm transition-all flex items-center justify-center gap-2 ${submitting ? 'opacity-70 cursor-not-allowed' : 'hover:bg-blue-900'}`}
              >
                <Save size={16} /> {submitting ? "Updating..." : "Save Changes"}
              </button>
            </div>
            
          </div>

        </form>

      </main>
    </div>
  );
};

export default UpdatevolunteerProfile;
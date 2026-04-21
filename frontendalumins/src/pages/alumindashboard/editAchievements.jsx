import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { 
  ArrowLeft, Save, X, Trophy, UploadCloud, 
  Image as ImageIcon, Maximize2 
} from "lucide-react";

const EditAchievement = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [preview, setPreview] = useState("");
  const [showImageModal, setShowImageModal] = useState(null); // Added for Image View

  const [form, setForm] = useState({
    title: "",
    category: "",
    description: "",
    photo: null
  });

  useEffect(() => {
    const fetchAchievement = async () => {
      try {
        const res = await fetch(
          `http://localhost:8000/api/v1/achievements/${id}`,
          { credentials: "include" }
        );
        const data = await res.json();

        if (data?.data) {
          setForm({
            title: data.data.title || "",
            category: data.data.category || "",
            description: data.data.description || "",
            photo: null
          });
          
          if (data.data.photo) {
            setPreview(`http://localhost:8000/${data.data.photo}`);
          }
        }
      } catch (error) {
        console.error("Fetch Error:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchAchievement();
  }, [id]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm(prev => ({ ...prev, [name]: value }));
  };

  const handlePhotoChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setForm(prev => ({ ...prev, photo: file }));
      setPreview(URL.createObjectURL(file));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);

    const formData = new FormData();
    formData.append("title", form.title);
    formData.append("category", form.category);
    formData.append("description", form.description);

    if (form.photo) {
      formData.append("photo", form.photo);
    }

    try {
      const res = await fetch(
        `http://localhost:8000/api/v1/achievements/update/${id}`,
        {
          method: "PATCH",
          credentials: "include",
          body: formData
        }
      );

      const data = await res.json();

      if (data?.success) {
        navigate("/my-achievements");
      } else {
        alert(data.message || "Failed to update achievement");
      }
    } catch (error) {
      console.error("Update Error:", error);
      alert("Something went wrong");
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F4F7F9]">
        <div className="w-8 h-8 border-4 border-slate-200 border-t-[#1e3a8a] rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F4F7F9] text-slate-900 font-sans pb-20">
      
      {/* FORMAL HEADER */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-30 shadow-sm">
        <div className="max-w-[1440px] mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button 
              onClick={() => navigate(-1)}
              className="p-1.5 hover:bg-slate-100 rounded text-slate-500 transition-colors"
            >
              <ArrowLeft size={18} />
            </button>
            <div className="h-6 w-px bg-slate-200"></div>
            <h2 className="font-semibold text-lg text-slate-950 tracking-tight flex items-center gap-2">
              <Trophy size={18} className="text-slate-400 hidden sm:block" />
              Update Achievement
            </h2>
          </div>
        </div>
      </header>

      {/* MAIN CONTENT */}
      <main className="max-w-3xl mx-auto px-6 py-10">
        
        <form onSubmit={handleSubmit} className="bg-white border border-slate-200 rounded-sm shadow-sm overflow-hidden">
          
          <div className="p-6 md:p-8 space-y-8">
            
            {/* Section 1: Core Details */}
            <div>
              <h3 className="text-[11px] font-black text-slate-400 uppercase tracking-[0.15em] border-b border-slate-100 pb-2 mb-5">
                Achievement Details
              </h3>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="flex flex-col gap-2 md:col-span-2">
                  <label className="text-[10px] font-black text-slate-700 uppercase tracking-widest">
                    Achievement Title <span className="text-red-500">*</span>
                  </label>
                  <input
                    name="title"
                    value={form.title}
                    onChange={handleChange}
                    required
                    placeholder="e.g., Best Startup Award 2025"
                    className="w-full bg-slate-50 border border-slate-300 rounded-sm px-3 py-2.5 text-sm font-semibold text-slate-900 transition-colors focus:outline-none focus:ring-1 focus:ring-[#1e3a8a] focus:border-[#1e3a8a] focus:bg-white"
                  />
                </div>

                <div className="flex flex-col gap-2 md:col-span-2">
                  <label className="text-[10px] font-black text-slate-700 uppercase tracking-widest">
                    Category <span className="text-red-500">*</span>
                  </label>
                  <select
                    name="category"
                    value={form.category}
                    onChange={handleChange}
                    required
                    className="w-full bg-slate-50 border border-slate-300 rounded-sm px-3 py-2.5 text-sm font-semibold text-slate-900 transition-colors focus:outline-none focus:ring-1 focus:ring-[#1e3a8a] focus:border-[#1e3a8a] focus:bg-white"
                  >
                    <option value="" disabled>Select Category</option>
                    <option value="Entrepreneurship">Entrepreneurship</option>
                    <option value="Academic">Academic</option>
                    <option value="Corporate">Corporate</option>
                    <option value="Social Work">Social Work</option>
                    <option value="Sports">Sports</option>
                  </select>
                </div>

                <div className="flex flex-col gap-2 md:col-span-2">
                  <label className="text-[10px] font-black text-slate-700 uppercase tracking-widest">
                    Description <span className="text-red-500">*</span>
                  </label>
                  <textarea
                    name="description"
                    value={form.description}
                    onChange={handleChange}
                    rows="5"
                    required
                    placeholder="Provide details about the milestone..."
                    className="w-full bg-slate-50 border border-slate-300 rounded-sm px-3 py-3 text-sm font-medium text-slate-900 transition-colors focus:outline-none focus:ring-1 focus:ring-[#1e3a8a] focus:border-[#1e3a8a] focus:bg-white resize-y"
                  />
                </div>
              </div>
            </div>

            {/* Section 2: Media */}
            <div>
              <h3 className="text-[11px] font-black text-slate-400 uppercase tracking-[0.15em] border-b border-slate-100 pb-2 mb-5 flex items-center gap-2">
                <ImageIcon size={14} /> Supporting Media
              </h3>
              
              <div className="flex flex-col gap-4">
                <div className="flex items-center gap-6">
                  <div className="relative overflow-hidden inline-block">
                    <button type="button" className="flex items-center gap-2 bg-slate-100 border border-slate-300 text-slate-700 px-4 py-2 rounded-sm text-[10px] font-black uppercase tracking-widest hover:bg-slate-200 transition-colors">
                      <UploadCloud size={14} /> Choose File
                    </button>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handlePhotoChange}
                      className="absolute left-0 top-0 opacity-0 cursor-pointer h-full w-full"
                    />
                  </div>
                  <span className="text-xs text-slate-500 font-medium">
                    {form.photo ? form.photo.name : "No new file selected (JPG, PNG)"}
                  </span>
                </div>

                {/* Structured Preview Box with Hover Button */}
                {preview && (
                  <div className="mt-2 w-full md:w-64 h-40 border border-slate-200 bg-slate-50 rounded-sm overflow-hidden flex items-center justify-center p-1 relative group">
                    <img
                      src={preview}
                      alt="preview"
                      className="w-full h-full object-cover rounded-sm"
                    />
                    {/* Hover Overlay with Button */}
                    <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center">
                       <button 
                         type="button"
                         onClick={() => setShowImageModal(preview)}
                         className="bg-white/90 text-slate-900 px-4 py-2 rounded-sm text-[10px] font-black uppercase tracking-widest flex items-center gap-2 hover:bg-white transition-colors"
                       >
                         <Maximize2 size={14} /> View Photo
                       </button>
                    </div>
                  </div>
                )}
              </div>
            </div>

          </div>

          {/* Footer Actions */}
          <div className="bg-slate-50 px-6 md:px-8 py-4 border-t border-slate-200 flex items-center justify-end gap-4">
            <button
              type="button"
              onClick={() => navigate("/my-achievements")}
              className="flex items-center gap-2 bg-white border border-slate-300 text-slate-700 px-5 py-2.5 rounded-sm text-[11px] font-black uppercase tracking-widest hover:bg-slate-100 transition-colors shadow-sm"
            >
              <X size={14} /> Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className={`flex items-center gap-2 bg-[#1e3a8a] text-white px-6 py-2.5 rounded-sm text-[11px] font-black uppercase tracking-widest transition-colors shadow-sm ${submitting ? 'opacity-70 cursor-not-allowed' : 'hover:bg-blue-900'}`}
            >
              <Save size={14} /> {submitting ? "Processing..." : "Save Changes"}
            </button>
          </div>

        </form>

      </main>

      {/* --- IMAGE VIEW MODAL --- */}
      <AnimatePresence>
        {showImageModal && (
          <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="absolute inset-0 bg-slate-900/90 backdrop-blur-sm" onClick={() => setShowImageModal(null)} />
            <motion.div initial={{ scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.95, opacity: 0 }} className="relative z-10 max-w-4xl w-full flex flex-col items-center">
              <button onClick={() => setShowImageModal(null)} className="absolute -top-10 right-0 text-white hover:text-red-400 transition-colors"><X size={24} /></button>
              <img src={showImageModal} alt="Full View" className="max-h-[80vh] w-auto object-contain border border-slate-700 shadow-2xl rounded-sm bg-black" />
            </motion.div>
          </div>
        )}
      </AnimatePresence>
      
    </div>
  );
};

export default EditAchievement;